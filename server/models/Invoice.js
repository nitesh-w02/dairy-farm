import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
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
    invoiceNumber: { type: String, required: true, trim: true },
    customer: { type: String, required: true, trim: true },
    date: { type: Date, required: true, default: Date.now },
    quantityLitres: { type: Number, min: 0, required: true },
    amount: { type: Number, min: 0, required: true },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Overdue"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

invoiceSchema.index({ tenant: 1, farm: 1, invoiceNumber: 1 }, { unique: true });

export default mongoose.model("Invoice", invoiceSchema);
