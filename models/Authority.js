const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const authoritySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    department: { type: String, default: "Municipal Corporation" },
  },
  { timestamps: true, collection: "authorities" }
);

authoritySchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

authoritySchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

authoritySchema.methods.toPublic = function () {
  const o = this.toObject();
  delete o.password;
  return {
    id: o._id.toString(),
    role: "authority",
    name: o.name,
    email: o.email,
    department: o.department,
    createdAt: o.createdAt,
  };
};

module.exports = mongoose.model("Authority", authoritySchema);
