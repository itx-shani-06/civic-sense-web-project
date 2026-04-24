const express = require('express');
const {
  createReport,
  getReports,
  getReportById,
  toggleUpvote,
  updateStatus,
  deleteReport,
  topReports,
} = require('../controllers/reportController');
const { protect, admin } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.route('/')
  .get(getReports)
  .post(protect, upload.single('image'), createReport);

router.get('/leaderboard/top', topReports);

router.route('/:id')
  .get(getReportById)
  .delete(protect, deleteReport);

router.patch('/:id/upvote', protect, toggleUpvote);
router.patch('/:id/status', protect, admin, updateStatus);

module.exports = router;
