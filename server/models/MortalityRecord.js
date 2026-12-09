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
    recordedAt: { type: Date, required: true, index: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "PoultryBatch" },
    species: { type: String, default: "" },
    count: { type: Number, min: 1, required: true },
    cause: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("MortalityRecord", schema);
