const mongoose = require('mongoose');

const REPORT_CATEGORIES = ['Road', 'Waste', 'Electricity', 'Water'];
const REPORT_STATUSES = ['Pending', 'Verified', 'In-Progress', 'Resolved'];

const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length === 2,
        message: 'coordinates must be [longitude, latitude]',
      },
    },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: REPORT_CATEGORIES, required: true },
    location: { type: pointSchema, required: true },
    media: {
      imageUrl: { type: String },
      publicId: { type: String },
    },
    status: { type: String, enum: REPORT_STATUSES, default: 'Pending' },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

reportSchema.index({ location: '2dsphere' });

reportSchema.virtual('upvoteCount').get(function () {
  return this.upvotes.length;
});

reportSchema.set('toJSON', { virtuals: true });
reportSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Report', reportSchema);
module.exports.REPORT_CATEGORIES = REPORT_CATEGORIES;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
