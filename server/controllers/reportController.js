const asyncHandler = require('express-async-handler');
const Report = require('../models/Report');
const { cloudinary } = require('../config/cloudinary');

// POST /api/reports (protected, multipart/form-data)
const createReport = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;
  let { longitude, latitude } = req.body;

  longitude = parseFloat(longitude);
  latitude = parseFloat(latitude);

  if (!title || !description || !category || Number.isNaN(longitude) || Number.isNaN(latitude)) {
    res.status(400);
    throw new Error('title, description, category, longitude and latitude are required');
  }

  const media = req.file
    ? { imageUrl: req.file.path, publicId: req.file.filename }
    : undefined;

  const report = await Report.create({
    title,
    description,
    category,
    location: { type: 'Point', coordinates: [longitude, latitude] },
    media,
    user: req.user._id,
  });

  res.status(201).json(report);
});

// GET /api/reports?status=&category=&sort=upvotes&near=lng,lat&maxDistance=5000
const getReports = asyncHandler(async (req, res) => {
  const { status, category, sort, near, maxDistance } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;

  if (near) {
    const [lng, lat] = near.split(',').map(Number);
    if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: Number(maxDistance) || 5000,
        },
      };
    }
  }

  let query = Report.find(filter).populate('user', 'name email');

  if (sort === 'upvotes') {
    // Sort by array length using aggregation pipeline alternative
    const pipeline = [
      { $match: filter },
      { $addFields: { upvoteCount: { $size: '$upvotes' } } },
      { $sort: { upvoteCount: -1, createdAt: -1 } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          'user.password': 0,
        },
      },
    ];
    const reports = await Report.aggregate(pipeline);
    return res.json(reports);
  }

  const reports = await query.sort('-createdAt');
  res.json(reports);
});

// GET /api/reports/:id
const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id).populate('user', 'name email');
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }
  res.json(report);
});

// PATCH /api/reports/:id/upvote (protected) - toggle
const toggleUpvote = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  const userId = req.user._id.toString();
  const idx = report.upvotes.findIndex((u) => u.toString() === userId);

  if (idx >= 0) {
    report.upvotes.splice(idx, 1);
  } else {
    report.upvotes.push(req.user._id);
  }

  await report.save();
  res.json({
    _id: report._id,
    upvotes: report.upvotes,
    upvoteCount: report.upvotes.length,
    hasUpvoted: idx < 0,
  });
});

// PATCH /api/reports/:id/status (admin)
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }
  report.status = status;
  await report.save();
  res.json(report);
});

// DELETE /api/reports/:id (owner or admin)
const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }
  const isOwner = report.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this report');
  }

  if (report.media?.publicId) {
    try {
      await cloudinary.uploader.destroy(report.media.publicId);
    } catch (_) {
      // non-fatal
    }
  }
  await report.deleteOne();
  res.json({ message: 'Report removed' });
});

// GET /api/reports/leaderboard/top
const topReports = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 5, 20);
  const reports = await Report.aggregate([
    { $addFields: { upvoteCount: { $size: '$upvotes' } } },
    { $sort: { upvoteCount: -1, createdAt: -1 } },
    { $limit: limit },
  ]);
  res.json(reports);
});

module.exports = {
  createReport,
  getReports,
  getReportById,
  toggleUpvote,
  updateStatus,
  deleteReport,
  topReports,
};
