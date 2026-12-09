import mongoose from "mongoose";

const farmTypeSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    detailsFields: [
      {
        key: { type: String, required: true },
        label: { type: String, required: true },
        type: {
          type: String,
          enum: ["text", "number", "date", "select", "boolean"],
          default: "text",
        },
        required: { type: Boolean, default: false },
        options: { type: [String], default: [] },
      },
    ],
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("FarmType", farmTypeSchema);
