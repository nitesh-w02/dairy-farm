import mongoose from "mongoose";
const schema = new mongoose.Schema({ tenant: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", required: true, index: true }, farm: { type: mongoose.Schema.Types.ObjectId, ref: "Farm", required: true, index: true }, recordedAt: { type: Date, required: true, index: true }, feedType: { type: String, required: true }, quantityKg: { type: Number, min: 0, required: true }, animalGroup: { type: String, default: "" }, notes: { type: String, default: "" } }, { timestamps: true });
export default mongoose.model("FeedRecord", schema);
