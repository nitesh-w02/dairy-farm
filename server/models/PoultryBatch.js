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
    name: { type: String, required: true },
    poultryType: {
      type: String,
      enum: ["Broiler", "Layer", "Breeder", "Other"],
      required: true,
    },
    startedAt: { type: Date, default: Date.now },
    birdCapacity: { type: Number, min: 0, default: 0 },
    startingBirdCount: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ["active", "completed"], default: "active" },
  },
  { timestamps: true },
);
export default mongoose.model("PoultryBatch", schema);
