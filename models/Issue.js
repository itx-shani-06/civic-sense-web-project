const mongoose = require("mongoose");

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, required: true },
    byName: { type: String, default: "" },
    byRole: { type: String, enum: ["citizen", "authority", "official"], required: true },
  },
  { timestamps: { createdAt: "at", updatedAt: false } }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["road", "lights", "garbage", "water", "encroach", "property"],
      required: true,
    },
    description: { type: String, default: "" },
    location: { type: String, required: true },
    x: { type: Number, default: 50 },
    y: { type: Number, default: 50 },
    status: {
      type: String,
      enum: ["Pending", "Under Review", "Assigned", "In Progress", "Resolved"],
      default: "Pending",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    // Citizen ObjectId — refers to the `citizens` collection.
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Citizen", required: true },
    reportedByName: { type: String, default: "" },
    // Official ObjectId — refers to the `officials` collection.
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Official", default: null },
    upvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: mongoose.Schema.Types.ObjectId }],
    comments: { type: Number, default: 0 },
    remarks: [remarkSchema],
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

issueSchema.index({ status: 1, createdAt: -1 });
issueSchema.index({ assignedTo: 1, status: 1 });
issueSchema.index({ reportedBy: 1, createdAt: -1 });

issueSchema.methods.toClient = function () {
  const o = this.toObject();
  return {
    id: o._id.toString(),
    title: o.title,
    category: o.category,
    description: o.description,
    location: o.location,
    x: o.x,
    y: o.y,
    status: o.status,
    priority: o.priority,
    reportedBy: o.reportedBy ? o.reportedBy.toString() : null,
    reportedByName: o.reportedByName,
    assignedTo: o.assignedTo ? o.assignedTo.toString() : null,
    upvotes: o.upvotes,
    upvotedBy: (o.upvotedBy || []).map((u) => u.toString()),
    comments: o.comments,
    remarks: (o.remarks || []).map((r) => ({
      text: r.text,
      by: r.by ? r.by.toString() : null,
      byName: r.byName,
      byRole: r.byRole,
      at: r.at,
    })),
    date: o.date,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
};

module.exports = mongoose.model("Issue", issueSchema);
