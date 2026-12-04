// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },

  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },

  role: { type: String, default: "staff", lowercase: true, trim: true },

  isVerified: { type: Boolean, default: false },

  otp: String,
  otpExpiry: Date,
  isOtpVerified: { type: Boolean, default: false },
  otpResendCount: { type: Number, default: 0 },
  otpLastSentAt: Date,
});

export default mongoose.model("User", userSchema);
