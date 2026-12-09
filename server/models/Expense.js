import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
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
    category: { type: String, required: true, trim: true },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, min: 0, required: true },
    incurredBy: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export default mongoose.model("Expense", expenseSchema);
