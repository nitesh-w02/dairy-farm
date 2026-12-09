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
    count: { type: Number, min: 0, required: true },
    broken: { type: Number, min: 0, default: 0 },
    grade: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("EggProduction", schema);
