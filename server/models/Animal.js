import mongoose from "mongoose";

const animalSchema = new mongoose.Schema({
  tag: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true },
  breed: { type: String, required: true, trim: true },
  ageYears: { type: Number, min: 0, default: 0 },
  gender: { type: String, enum: ["Female", "Male"], default: "Female" },
  status: { type: String, enum: ["Healthy", "Pregnant", "Sick"], default: "Healthy" },
  milkPerDay: { type: Number, min: 0, default: 0 },
  weightKg: { type: Number, min: 0, default: 0 },
  lastVaccine: { type: Date },
}, { timestamps: true });

export default mongoose.model("Animal", animalSchema);
