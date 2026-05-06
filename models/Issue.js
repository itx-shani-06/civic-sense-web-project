const mongoose = require("mongoose");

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
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    upvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: { type: Number, default: 0 },
    remarks: [
      {
        text: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

issueSchema.methods.toClient = function () {
  const o = this.toObject();
  o.id = o._id.toString();
  o.reportedBy = o.reportedBy ? o.reportedBy.toString() : null;
  o.assignedTo = o.assignedTo ? o.assignedTo.toString() : null;
  delete o._id;
  delete o.__v;
  return o;
};

module.exports = mongoose.model("Issue", issueSchema);
