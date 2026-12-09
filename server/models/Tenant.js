import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "admin", "member"],
          default: "owner",
        },
      },
    ],
    selectedFarmType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmType",
      required: true,
    },
    farms: [{ type: mongoose.Schema.Types.ObjectId, ref: "Farm" }],
    status: {
      type: String,
      enum: ["onboarding", "active", "suspended"],
      default: "onboarding",
      index: true,
    },
  },
  { timestamps: true },
);

tenantSchema.index({ owner: 1, selectedFarmType: 1, name: 1 });

export default mongoose.model("Tenant", tenantSchema);
