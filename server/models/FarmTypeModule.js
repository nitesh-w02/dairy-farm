import mongoose from "mongoose";

const farmTypeModuleSchema = new mongoose.Schema(
  {
    farmType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmType",
      required: true,
      index: true,
    },
    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
      index: true,
    },
    enabled: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    dashboardWidgets: [
      {
        key: String,
        enabled: { type: Boolean, default: true },
        displayOrder: Number,
      },
    ],
  },
  { timestamps: true },
);
farmTypeModuleSchema.index({ farmType: 1, module: 1 }, { unique: true });

export default mongoose.model("FarmTypeModule", farmTypeModuleSchema);
