import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true, trim: true },
  customer: { type: String, required: true, trim: true },
  date: { type: Date, required: true, default: Date.now },
  quantityLitres: { type: Number, min: 0, required: true },
  amount: { type: Number, min: 0, required: true },
  status: { type: String, enum: ["Paid", "Pending", "Overdue"], default: "Pending" },
}, { timestamps: true });

export default mongoose.model("Invoice", invoiceSchema);
