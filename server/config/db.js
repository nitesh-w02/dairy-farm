import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const ensureSuperadmin = async () => {
  const email = String(process.env.SUPERADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password) {
    console.warn(
      "Superadmin bootstrap skipped: set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD",
    );
    return;
  }
  if (password.length < 12)
    throw new Error("SUPERADMIN_PASSWORD must be at least 12 characters");

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin" || !existing.isVerified) {
      existing.role = "admin";
      existing.isVerified = true;
      existing.applicationStatus = "approved";
      await existing.save();
    }
    return;
  }
  await User.create({
    firstName: "Super",
    lastName: "Admin",
    email,
    password: await bcrypt.hash(password, 12),
    role: "admin",
    isVerified: true,
    applicationStatus: "approved",
  });
  console.log(`Default superadmin account created for ${email}`);
};

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
    await ensureSuperadmin();
  } catch (err) {
    console.log("DB Error:", err.message);
    process.exit(1);
  }
};
