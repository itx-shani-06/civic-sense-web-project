const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const citizenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    ward: { type: String, default: "Ward 1" },
  },
  { timestamps: true, collection: "citizens" }
);

citizenSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

citizenSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

citizenSchema.methods.toPublic = function () {
  const o = this.toObject();
  delete o.password;
  return {
    id: o._id.toString(),
    role: "citizen",
    name: o.name,
    email: o.email,
    ward: o.ward,
    createdAt: o.createdAt,
  };
};

module.exports = mongoose.model("Citizen", citizenSchema);
