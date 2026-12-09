import mongoose from "mongoose";

const moduleSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: "LayoutDashboard" },
    route: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Farm operations" },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      default: null,
    },
    permission: { type: String, required: true },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    dashboardWidgets: [
      {
        key: { type: String, required: true },
        title: { type: String, required: true },
        metricKey: { type: String, required: true },
        icon: { type: String, default: "Activity" },
        displayOrder: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Module", moduleSchema);
