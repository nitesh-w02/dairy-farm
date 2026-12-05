import mongoose from "mongoose";

const farmApplicationSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    farmName: { type: String, trim: true, default: "" },
    farmType: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    animalCount: { type: Number, min: 0, default: 0 },
    registrationNumber: { type: String, trim: true, default: "" },
    kycDocuments: [
      {
        type: { type: String, enum: ["owner_identity", "farm_address", "business_registration", "bank_proof", "owner_photo", "other"], required: true },
        fileName: { type: String, required: true },
        mimeType: { type: String, required: true },
        data: { type: String, required: true },
      },
    ],
    documents: [
      {
        name: { type: String, required: true },
        url: { type: String, default: "" },
        fileName: { type: String, default: "" },
        mimeType: { type: String, default: "" },
        data: { type: String, default: "" },
      },
    ],
    kycStatus: { type: String, enum: ["not_submitted", "pending", "approved", "rejected"], default: "not_submitted" },
    status: {
      type: String,
      enum: ["not_submitted", "pending", "approved", "rejected"],
      default: "not_submitted",
    },
    reviewNote: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
  },
  { timestamps: true },
);

export default mongoose.model("FarmApplication", farmApplicationSchema);
