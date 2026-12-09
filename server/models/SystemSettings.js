import mongoose from "mongoose";

const systemSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    platformName: { type: String, default: "DairyDay" },
    supportEmail: { type: String, default: "" },
    supportPhone: { type: String, default: "" },
    defaultCurrency: { type: String, default: "INR" },
    registrationsEnabled: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("SystemSettings", systemSettingsSchema);
