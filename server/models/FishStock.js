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
    pond: { type: String, required: true },
    species: { type: String, required: true },
    stockedAt: { type: Date, required: true },
    quantity: { type: Number, min: 0, required: true },
    averageWeightGrams: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ["active", "harvested"], default: "active" },
  },
  { timestamps: true },
);
export default mongoose.model("FishStock", schema);
