import mongoose from "mongoose";

const farmSubscriptionSchema = new mongoose.Schema({
  key: { type: String, default: "default", unique: true },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: "SubscriptionPlan", required: true },
  pendingPlan: { type: mongoose.Schema.Types.ObjectId, ref: "SubscriptionPlan" },
  changeRequestedAt: { type: Date },
  status: { type: String, enum: ["pending_payment", "trialing", "active", "past_due", "canceled"], default: "pending_payment" },
  selectedAt: { type: Date, default: Date.now },
  periodEndsAt: { type: Date },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model("FarmSubscription", farmSubscriptionSchema);
