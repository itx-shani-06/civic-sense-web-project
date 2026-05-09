const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const officialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    department: { type: String, default: "General" },
    phone: { type: String, default: "" },
  },
  { timestamps: true, collection: "officials" }
);

officialSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

officialSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

officialSchema.methods.toPublic = function () {
  const o = this.toObject();
  delete o.password;
  return {
    id: o._id.toString(),
    role: "official",
    name: o.name,
    email: o.email,
    department: o.department,
    phone: o.phone,
    createdAt: o.createdAt,
  };
};

module.exports = mongoose.model("Official", officialSchema);
