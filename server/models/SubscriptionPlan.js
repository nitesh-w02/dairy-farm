import mongoose from "mongoose";

const subscriptionPlanSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  priceMonthly: { type: Number, min: 0, required: true },
  currency: { type: String, default: "USD" },
  features: { type: [String], default: [] },
  animalLimit: { type: Number, default: null },
  userLimit: { type: Number, default: null },
  recommended: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("SubscriptionPlan", subscriptionPlanSchema);
