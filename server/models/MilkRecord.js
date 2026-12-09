import mongoose from "mongoose";

const milkRecordSchema = new mongoose.Schema(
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
    session: { type: String, enum: ["Morning", "Evening"], required: true },
    collectionDate: { type: Date, required: true, index: true },
    collector: { type: String, required: true, trim: true },
    quantity: { type: Number, min: 0, required: true },
    fat: { type: Number, min: 0, max: 100, default: 0 },
    snf: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("MilkRecord", milkRecordSchema);
