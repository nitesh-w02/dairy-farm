// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },

  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },

  role: { type: String, default: "staff", lowercase: true, trim: true },
  applicationStatus: { type: String, enum: ["not_submitted", "pending", "approved", "rejected"], default: "not_submitted" },
  kycStatus: { type: String, enum: ["not_submitted", "pending", "approved", "rejected"], default: "not_submitted" },
  teamAccount: { type: Boolean, default: false },
  accountDisabled: { type: Boolean, default: false },

  isVerified: { type: Boolean, default: false },

  otp: String,
  otpExpiry: Date,
  isOtpVerified: { type: Boolean, default: false },
  otpResendCount: { type: Number, default: 0 },
  otpLastSentAt: Date,
});

export default mongoose.model("User", userSchema);
