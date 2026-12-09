import mongoose from "mongoose";

const farmSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default" },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      index: true,
    },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: "Farm", index: true },
    farmName: { type: String, default: "Green Valley Dairy Farm" },
    ownerName: { type: String, default: "" },
    location: { type: String, default: "" },
    contact: { type: String, default: "" },
    notificationPreferences: {
      vaccinationReminders: { type: Boolean, default: true },
      lowMilkAlerts: { type: Boolean, default: true },
      paymentReminders: { type: Boolean, default: true },
      lowFeedAlerts: { type: Boolean, default: true },
      dailySummary: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

farmSettingsSchema.index(
  { tenant: 1, farm: 1 },
  { unique: true, sparse: true },
);

export default mongoose.model("FarmSettings", farmSettingsSchema);
