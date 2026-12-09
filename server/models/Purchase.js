import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
      index: true,
    },
    supplier: { type: String, required: true },
    reference: { type: String, default: "" },
    date: { type: Date, required: true, default: Date.now },
    total: { type: Number, min: 0, required: true },
    status: {
      type: String,
      enum: ["received", "pending", "cancelled"],
      default: "received",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("Purchase", schema);
