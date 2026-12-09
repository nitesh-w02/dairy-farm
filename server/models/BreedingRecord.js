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
    animalTag: { type: String, required: true },
    eventType: {
      type: String,
      enum: [
        "heat",
        "mating",
        "insemination",
        "pregnancy_check",
        "birth",
        "kidding",
        "lambing",
        "other",
      ],
      required: true,
    },
    eventDate: { type: Date, required: true, index: true },
    outcome: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("BreedingRecord", schema);
