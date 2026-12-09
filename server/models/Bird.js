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
    tag: { type: String, required: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "PoultryBatch" },
    breed: { type: String, default: "" },
    sex: { type: String, enum: ["female", "male", "mixed"], default: "mixed" },
    ageDays: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["active", "sold", "deceased"],
      default: "active",
    },
  },
  { timestamps: true },
);
schema.index({ tenant: 1, farm: 1, tag: 1 }, { unique: true });
export default mongoose.model("Bird", schema);
