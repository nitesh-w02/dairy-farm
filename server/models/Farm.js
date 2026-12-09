import mongoose from "mongoose";

const farmSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    farmType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmType",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    address: { type: String, default: "" },
    state: { type: String, default: "" },
    district: { type: String, default: "" },
    city: { type: String, default: "" },
    pinCode: { type: String, default: "" },
    contact: { type: String, default: "" },
    email: { type: String, default: "" },
    landArea: { type: Number, min: 0, default: 0 },
    ownershipType: { type: String, default: "" },
    establishedAt: Date,
    capacity: { type: Number, min: 0, default: 0 },
    stockCount: { type: Number, min: 0, default: 0 },
    operationalFields: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "pending",
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmApplication",
    },
  },
  { timestamps: true },
);
farmSchema.index({ tenant: 1, name: 1 }, { unique: true });
farmSchema.index({ application: 1 }, { unique: true, sparse: true });

export default mongoose.model("Farm", farmSchema);
