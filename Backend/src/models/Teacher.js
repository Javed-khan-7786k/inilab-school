import mongoose from "mongoose";

const salaryStructureSchema = new mongoose.Schema(
  {
    basicSalary: { type: Number, default: 0 },
    taPercent: { type: Number, default: 0 },
    taAmount: { type: Number, default: 0 },
    daPercent: { type: Number, default: 0 },
    daAmount: { type: Number, default: 0 },
    performanceAllowancePercent: { type: Number, default: 0 },
    performanceAllowanceAmount: { type: Number, default: 0 },
    admissionCommission: { type: Number, default: 0 },
    ppfPercent: { type: Number, default: 0 },
    ppfAmount: { type: Number, default: 0 },
    taxDeduction: { type: Number, default: 0 },
    incrementPercent: { type: Number, default: 0 },
    projectedIncrement: { type: Number, default: 0 },
    netSalary: { type: Number, default: 0 },
  },
  { _id: false }
);

const teacherSchema = new mongoose.Schema(
  {
    photo: { type: String, default: "https://demo.eduking.xyz/uploads/images/default.png" },
    name: { type: String, required: [true, "Teacher name is required"], trim: true },
    email: { type: String, trim: true, lowercase: true },
    designation: { type: String, required: [true, "Designation is required"], trim: true },
    phone: { type: String, trim: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    dob: { type: String, trim: true },
    joiningDate: { type: String, trim: true },
    religion: { type: String, trim: true },
    address: { type: String, trim: true },
    department: { type: String, trim: true },
    salaryStructure: {
      type: salaryStructureSchema,
      default: () => ({
        basicSalary: 0,
        taPercent: 0,
        taAmount: 0,
        daPercent: 0,
        daAmount: 0,
        performanceAllowancePercent: 0,
        performanceAllowanceAmount: 0,
        admissionCommission: 0,
        ppfPercent: 0,
        ppfAmount: 0,
        taxDeduction: 0,
        incrementPercent: 0,
        projectedIncrement: 0,
        netSalary: 0,
      }),
    },
    infiniteDocuments: [{ name: { type: String }, file: { type: String } }],
  },
  { timestamps: true }
);

teacherSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

teacherSchema.set("toJSON", {
  virtuals: true,
  transform: function (doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
  },
});

teacherSchema.index({ name: 1 });

const Teacher = mongoose.model("Teacher", teacherSchema);
export default Teacher;
