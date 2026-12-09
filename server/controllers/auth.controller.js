import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import generateOTP from "../lib/otp.js";
import { sendOtpEmail } from "../config/email.js";
import SystemSettings from "../models/SystemSettings.js";

const createToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
};

export const registerUser = async (req, res) => {
  try {
    const systemSettings = await SystemSettings.findOne({ key: "default" })
      .select("registrationsEnabled")
      .lean();
    if (systemSettings?.registrationsEnabled === false)
      return res
        .status(403)
        .json({ message: "New registrations are currently paused" });
    const {
      firstName,
      lastName,
      email,
      mobileNumber,
      password,
      termsAccepted,
    } = req.body;
    if (
      !String(firstName || "").trim() ||
      !String(lastName || "").trim() ||
      !/^\S+@\S+\.\S+$/.test(String(email || "")) ||
      !String(mobileNumber || "").trim() ||
      String(password || "").length < 8 ||
      termsAccepted !== true
    ) {
      return res
        .status(400)
        .json({
          message:
            "Enter your name, a valid email, mobile number, password of at least 8 characters, and accept the terms",
        });
    }

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const otp = generateOTP();

    const user = await User.create({
      firstName,
      lastName,
      email,
      mobileNumber: String(mobileNumber).trim(),
      password: hashed,
      termsAcceptedAt: new Date(),
      // Public registration must never grant elevated privileges.
      role: "staff",
      otp,
      otpExpiry: Date.now() + 10 * 60 * 1000,
      otpLastSentAt: new Date(),
    });

    await sendOtpEmail(email, otp);

    res.json({ message: "OTP sent to email for verification" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  if (user.otp !== otp || user.otpExpiry < Date.now())
    return res.status(400).json({ message: "Invalid or expired OTP" });

  user.isVerified = true;
  user.isOtpVerified = true;
  if (
    process.env.ADMIN_EMAIL &&
    user.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()
  ) {
    user.role = "admin";
  }
  user.otp = undefined;
  user.otpExpiry = undefined;
  user.otpResendCount = 0;
  user.otpLastSentAt = undefined;
  if (user.role !== "admin") user.onboardingStatus = "farm_type_selection";

  await user.save();

  res.json({
    message: "Email verified successfully",
    token: createToken(user),
    onboardingStatus: user.onboardingStatus,
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  if (!user.isVerified)
    return res.status(400).json({ message: "Email not verified" });
  if (user.accountDisabled)
    return res
      .status(403)
      .json({ message: "This account has been disabled. Contact support." });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid credentials" });

  const token = createToken(user);

  res.json({
    message: "Login success",
    token,
    user: {
      id: user._id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      role: user.role,
      applicationStatus: user.applicationStatus,
      onboardingStatus: user.onboardingStatus,
    },
  });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  const otp = generateOTP();
  user.otp = otp;
  user.otpExpiry = Date.now() + 10 * 60 * 1000;
  await user.save();

  await sendOtpEmail(email, otp);

  res.json({ message: "OTP sent to email" });
};

export const resetPassword = async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword)
    return res.status(400).json({ message: "Passwords do not match" });

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  if (!user.isOtpVerified)
    return res.status(403).json({ message: "OTP not verified" });

  user.password = await bcrypt.hash(newPassword, 10);
  user.isOtpVerified = false; // reset flag
  await user.save();

  res.json({ message: "Password reset successfully" });
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // Already verified
    if (user.isVerified)
      return res.status(400).json({ message: "Email already verified" });

    // Max resend limit
    if (user.otpResendCount >= MAX_OTP_RESEND)
      return res
        .status(429)
        .json({ message: "OTP resend limit reached. Try later." });

    // Cooldown check
    if (
      user.otpLastSentAt &&
      Date.now() - user.otpLastSentAt.getTime() < OTP_RESEND_COOLDOWN
    ) {
      const wait = Math.ceil(
        (OTP_RESEND_COOLDOWN - (Date.now() - user.otpLastSentAt.getTime())) /
          1000,
      );
      return res
        .status(429)
        .json({ message: `Wait ${wait}s before resending OTP` });
    }

    const otp = generateOTP();

    user.otp = otp;
    user.otpExpiry = Date.now() + OTP_EXPIRY;
    user.otpResendCount += 1;
    user.otpLastSentAt = new Date();
    await user.save();

    await sendOtpEmail(email, otp);

    res.json({ message: "OTP resent successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
