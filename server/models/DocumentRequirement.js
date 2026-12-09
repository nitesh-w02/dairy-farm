import mongoose from "mongoose";

const requirementSchema = new mongoose.Schema(
  {
    scope: { type: String, enum: ["kyc", "farm"], required: true, index: true },
    farmType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmType",
      default: null,
      index: true,
    },
    key: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    required: { type: Boolean, default: false },
    allowedMimeTypes: {
      type: [String],
      default: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
    },
    maxFileSizeBytes: { type: Number, min: 1, max: 16777216, default: 2097152 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
requirementSchema.index({ scope: 1, farmType: 1, key: 1 }, { unique: true });

export default mongoose.model("DocumentRequirement", requirementSchema);
