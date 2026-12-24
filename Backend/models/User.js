const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxLength: 100, required: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      required: true,
    },
    password: { type: String, minLength: 8, select: false, required: true },
    role: {
      type: String,
      enum: ["admin", "customer"],
      required: true,
    },
    photoUrl: String,
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    verifyToken: { type: String, select: false },
    verifyExpires: { type: Date, select: false },
    attempts: { type: Number, select: false, default: 0 },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);
