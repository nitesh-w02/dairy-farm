import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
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
    employeeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    joinDate: { type: Date, required: true, default: Date.now },
    salary: { type: Number, min: 0, required: true },
    attendancePresent: { type: Number, min: 0, default: 0 },
    attendanceTotal: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ["Active", "On Leave"], default: "Active" },
  },
  { timestamps: true },
);

employeeSchema.index({ tenant: 1, farm: 1, employeeId: 1 }, { unique: true });

export default mongoose.model("Employee", employeeSchema);
