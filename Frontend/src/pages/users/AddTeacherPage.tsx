import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Formik, Form, ErrorMessage as FormikErrorMessage } from "formik";
import * as Yup from "yup";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { useLanguage } from "../../context/LanguageContext";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { teacherApi } from "../../services/api/teacherApi";
import { Spinner } from "../../components/ui/Spinner";
import type { DocumentObject, SalaryStructure } from "../../types";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";

const AddTeacherPageBase: React.FC<WithPageLoaderInjectedProps> = ({ PageSkeletonInline }) => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditMode);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [initialValues, setInitialValues] = useState({
    name: "",
    email: "",
    designation: "",
    phone: "",
    gender: "Male",
    joiningDate: new Date().toISOString().split("T")[0],
    department: "Teaching",
    address: "",
    // Salary Structure
    basicSalary: 25000,
    taPercent: 10,
    daPercent: 15,
    performanceAllowancePercent: 5,
    admissionCommission: 0,
    ppfPercent: 12,
    taxDeduction: 500,
    incrementPercent: 10,
  });

  const [photo, setPhoto] = useState<string>("");
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [infiniteDocuments, setInfiniteDocuments] = useState<DocumentObject[]>([{ name: "", file: "" }]);
  const [infinitePreviews, setInfinitePreviews] = useState<string[]>([""]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const validationSchema = Yup.object({
    name: Yup.string().required(t("Name is required")),
    email: Yup.string().email(t("Invalid email format")).required(t("Email is required")),
    designation: Yup.string().required(t("Designation is required")),
    basicSalary: Yup.number().min(0, t("Basic salary cannot be negative")).required(t("Basic salary is required")),
    taPercent: Yup.number().min(0).max(100),
    daPercent: Yup.number().min(0).max(100),
    performanceAllowancePercent: Yup.number().min(0).max(100),
    ppfPercent: Yup.number().min(0).max(100),
    incrementPercent: Yup.number().min(0).max(100),
  });

  useEffect(() => {
    if (isEditMode && id) {
      const fetchTeacher = async () => {
        try {
          const teacher = await teacherApi.getById(id);
          const salary = (teacher as any).salaryStructure || {};
          setInitialValues({
            name: teacher.name || "",
            email: teacher.email || "",
            designation: teacher.designation || "",
            phone: (teacher as any).phone || "",
            gender: (teacher as any).gender || "Male",
            joiningDate: (teacher as any).joiningDate || new Date().toISOString().split("T")[0],
            department: (teacher as any).department || "Teaching",
            address: (teacher as any).address || "",
            basicSalary: salary.basicSalary ?? 25000,
            taPercent: salary.taPercent ?? 10,
            daPercent: salary.daPercent ?? 15,
            performanceAllowancePercent: salary.performanceAllowancePercent ?? 5,
            admissionCommission: salary.admissionCommission ?? 0,
            ppfPercent: salary.ppfPercent ?? 12,
            taxDeduction: salary.taxDeduction ?? 500,
            incrementPercent: salary.incrementPercent ?? 10,
          });

          if (teacher.photo) {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
            setPhotoPreview(teacher.photo.startsWith("/") ? `${backendUrl}${teacher.photo}` : teacher.photo);
          }
          if (teacher.infiniteDocuments) {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
            setInfiniteDocuments([...teacher.infiniteDocuments, { name: "", file: "" }]);
            setInfinitePreviews([
              ...teacher.infiniteDocuments.map((doc) =>
                doc.file.startsWith("/") ? `${backendUrl}${doc.file}` : doc.file
              ),
              "",
            ]);
          }
        } catch (err: any) {
          showToast(err.message || "Failed to fetch staff data", "error");
        } finally {
          setLoading(false);
        }
      };
      fetchTeacher();
    }
  }, [isEditMode, id]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void,
    previewSetter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setter(base64String);
        previewSetter(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInfiniteFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const newDocs = [...infiniteDocuments];
        newDocs[index] = {
          name: newDocs[index].name || file.name.split(".")[0],
          file: base64String,
        };

        const newPreviews = [...infinitePreviews];
        newPreviews[index] = base64String;

        if (index === infiniteDocuments.length - 1) {
          newDocs.push({ name: "", file: "" });
          newPreviews.push("");
        }

        setInfiniteDocuments(newDocs);
        setInfinitePreviews(newPreviews);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentNameChange = (index: number, nameValue: string) => {
    const newDocs = [...infiniteDocuments];
    newDocs[index].name = nameValue;
    setInfiniteDocuments(newDocs);
  };

  const removeDocField = (index: number) => {
    const newDocs = [...infiniteDocuments];
    newDocs.splice(index, 1);
    setInfiniteDocuments(newDocs);

    const newPreviews = [...infinitePreviews];
    newPreviews.splice(index, 1);
    setInfinitePreviews(newPreviews);
  };

  const handleSubmit = async (values: typeof initialValues, { setSubmitting }: any) => {
    try {
      const basic = Math.max(0, Number(values.basicSalary) || 0);
      const taPercent = Math.max(0, Number(values.taPercent) || 0);
      const daPercent = Math.max(0, Number(values.daPercent) || 0);
      const perfPercent = Math.max(0, Number(values.performanceAllowancePercent) || 0);
      const commission = Math.max(0, Number(values.admissionCommission) || 0);
      const ppfPercent = Math.max(0, Number(values.ppfPercent) || 0);
      const tax = Math.max(0, Number(values.taxDeduction) || 0);
      const incrPercent = Math.max(0, Number(values.incrementPercent) || 0);

      const taAmount = Math.round((basic * taPercent) / 100);
      const daAmount = Math.round((basic * daPercent) / 100);
      const performanceAllowanceAmount = Math.round((basic * perfPercent) / 100);
      const totalEarnings = basic + taAmount + daAmount + performanceAllowanceAmount + commission;

      const ppfAmount = Math.round((basic * ppfPercent) / 100);
      const totalDeductions = ppfAmount + tax;
      const netSalary = Math.max(0, totalEarnings - totalDeductions);
      const projectedIncrement = Math.round((basic * incrPercent) / 100);

      const salaryStructure: SalaryStructure = {
        basicSalary: basic,
        taPercent,
        taAmount,
        daPercent,
        daAmount,
        performanceAllowancePercent: perfPercent,
        performanceAllowanceAmount,
        admissionCommission: commission,
        totalEarnings,
        ppfPercent,
        ppfAmount,
        taxDeduction: tax,
        totalDeductions,
        netSalary,
        incrementPercent: incrPercent,
        projectedIncrement,
      };

      const payload: any = {
        name: values.name,
        email: values.email,
        designation: values.designation,
        phone: values.phone,
        gender: values.gender,
        joiningDate: values.joiningDate,
        department: values.department,
        address: values.address,
        salaryStructure,
        infiniteDocuments: infiniteDocuments.filter((doc) => doc.file !== ""),
      };
      if (photo) payload.photo = photo;

      if (isEditMode && id) {
        await teacherApi.update(id, payload);
        showToast(t("Staff updated successfully with new Salary Structure!"), "success");
      } else {
        await teacherApi.create(payload);
        showToast(t("Staff registered successfully with Salary Structure!"), "success");
      }
      setTimeout(() => navigate("/dashboard/teacher"), 1200);
    } catch (err: any) {
      showToast(err.message || "Failed to save staff profile", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-[20px] bg-bodyBg">
          {PageSkeletonInline ? <PageSkeletonInline /> : null}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="bg-white rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] overflow-hidden">
        <PageHeaderBar
          titleKey={isEditMode ? "Edit Staff / Teacher" : "Add Staff / Teacher"}
          iconName="fa-user-plus"
          breadcrumbLabel="Staff Joining & Salary"
        />

        <div className="p-4 sm:p-6">
          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values, handleChange, handleBlur }) => {
              // Live calculation of salary breakdown
              const basic = Math.max(0, Number(values.basicSalary) || 0);
              const taPct = Math.max(0, Number(values.taPercent) || 0);
              const daPct = Math.max(0, Number(values.daPercent) || 0);
              const perfPct = Math.max(0, Number(values.performanceAllowancePercent) || 0);
              const comm = Math.max(0, Number(values.admissionCommission) || 0);
              const ppfPct = Math.max(0, Number(values.ppfPercent) || 0);
              const tax = Math.max(0, Number(values.taxDeduction) || 0);
              const incrPct = Math.max(0, Number(values.incrementPercent) || 0);

              const liveTa = Math.round((basic * taPct) / 100);
              const liveDa = Math.round((basic * daPct) / 100);
              const livePerf = Math.round((basic * perfPct) / 100);
              const liveEarnings = basic + liveTa + liveDa + livePerf + comm;

              const livePpf = Math.round((basic * ppfPct) / 100);
              const liveDeductions = livePpf + tax;
              const liveNet = Math.max(0, liveEarnings - liveDeductions);
              const liveIncr = Math.round((basic * incrPct) / 100);

              return (
                <Form className="space-y-6">
                  {/* Top Section: Photo and Personal Information */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                    {/* Photo Area */}
                    <div className="lg:col-span-1 border border-[#e7eaec] rounded-lg p-5 bg-[#fdfdfd] flex flex-col items-center">
                      <h3 className="w-full text-teal font-bold text-[14px] uppercase tracking-wider mb-4 border-b border-[#e7eaec] pb-2 flex items-center gap-1.5">
                        <Icon name="fa-camera" /> {t("Photo")}
                      </h3>
                      <div className="relative group w-32 h-32 rounded-lg border-2 border-dashed border-[#dfe6e9] flex items-center justify-center overflow-hidden bg-white shadow-sm transition-all hover:border-teal">
                        {photoPreview ? (
                          <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Icon name="fa-user" className="w-10 h-10 text-gray-300" />
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                          <label className="cursor-pointer text-white text-[12px] font-bold bg-teal px-3 py-1.5 rounded-full shadow-lg hover:scale-105 transition-transform">
                            {photoPreview ? t("Change") : t("Upload")}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileChange(e, setPhoto, setPhotoPreview)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                      <span className="text-[11px] text-gray-400 mt-2 text-center">
                        {t("Allowed JPG, PNG. Max 2MB")}
                      </span>
                    </div>

                    {/* Basic Info Fields */}
                    <div className="lg:col-span-3 border border-[#e7eaec] rounded-lg p-5 bg-[#fdfdfd]">
                      <h3 className="text-teal font-bold text-[14px] uppercase tracking-wider mb-4 border-b border-[#e7eaec] pb-2 flex items-center gap-1.5">
                        <Icon name="fa-user" /> {t("Staff Joining Details")}
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Full Name")} <span className="text-red-500">*</span>
                          </label>
                          <Input
                            name="name"
                            value={values.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. Rahul Sharma")}
                            required
                          />
                          <FormikErrorMessage name="name" component="div" className="text-red-500 text-xs mt-1" />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Official Email")} <span className="text-red-500">*</span>
                          </label>
                          <Input
                            name="email"
                            type="email"
                            value={values.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. rahul@school.com")}
                            required
                          />
                          <FormikErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Designation / Post")} <span className="text-red-500">*</span>
                          </label>
                          <Input
                            name="designation"
                            value={values.designation}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. Senior Math Teacher / Accountant")}
                            required
                          />
                          <FormikErrorMessage name="designation" component="div" className="text-red-500 text-xs mt-1" />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Contact Phone")}
                          </label>
                          <Input
                            name="phone"
                            value={values.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. +91 98765 43210")}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Gender")}
                          </label>
                          <Select
                            name="gender"
                            value={values.gender}
                            onChange={handleChange}
                            options={[
                              { value: "Male", label: t("Male") },
                              { value: "Female", label: t("Female") },
                              { value: "Other", label: t("Other") },
                            ]}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Joining Date")}
                          </label>
                          <Input
                            name="joiningDate"
                            type="date"
                            value={values.joiningDate}
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Department")}
                          </label>
                          <Input
                            name="department"
                            value={values.department}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. Mathematics, Administration, Accounts")}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                            {t("Residential Address")}
                          </label>
                          <Input
                            name="address"
                            value={values.address}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t("e.g. House No, Street, City, State")}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ========================================================================= */}
                  {/* STAFF SALARY STRUCTURE CONFIGURATION (JOINING FORM SALARY MODULE)         */}
                  {/* ========================================================================= */}
                  <div className="border border-[#e7eaec] rounded-[4px] p-5 bg-[#fdfdfd] shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-4 border-b border-[#e7eaec] gap-2">
                      <div>
                        <h3 className="text-gray-900 font-extrabold text-[15px] uppercase tracking-wider flex items-center gap-2 m-0">
                          <Icon name="fa-money" className="text-gray-600 text-base" />
                          <span>{t("Staff Salary Structure & Compensation")}</span>
                        </h3>
                        <p className="text-xs text-gray-500 m-0 mt-0.5">
                          {t("Configured during staff joining. Percentages and allowances are set by Admin and used for automated monthly payroll slips.")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-[#f3f4f6] text-[#333] border border-[#e7eaec] text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-2xs">
                          {t("Auto-Calculated")}
                        </span>
                      </div>
                    </div>

                    {/* Salary Formula & Breakdown Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
                      {/* 1. Basic Pay */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                          {t("Basic Salary")} (₹) <span className="text-red-500">*</span>
                        </label>
                        <Input
                          name="basicSalary"
                          type="number"
                          min="0"
                          step="100"
                          value={values.basicSalary}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="font-bold text-gray-900"
                          required
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Base monthly pay component")}
                        </span>
                      </div>

                      {/* 2. TA % */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("TA (% of Basic)")}
                          </label>
                          <span className="text-xs font-bold text-[#111]">₹{liveTa.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="taPercent"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={values.taPercent}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Transport Allowance")} = {taPct}%
                        </span>
                      </div>

                      {/* 3. DA % */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("DA (% of Basic)")}
                          </label>
                          <span className="text-xs font-bold text-[#111]">₹{liveDa.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="daPercent"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={values.daPercent}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Dearness Allowance")} = {daPct}%
                        </span>
                      </div>

                      {/* 4. Performance Allowance % */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("Performance %")}
                          </label>
                          <span className="text-xs font-bold text-[#111]">₹{livePerf.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="performanceAllowancePercent"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={values.performanceAllowancePercent}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Performance Allowance")} = {perfPct}%
                        </span>
                      </div>

                      {/* 5. Admission Commission */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                          {t("Admission Commission")} (₹)
                        </label>
                        <Input
                          name="admissionCommission"
                          type="number"
                          min="0"
                          step="100"
                          value={values.admissionCommission}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Admission incentive per cycle")}
                        </span>
                      </div>

                      {/* 6. PPF Deductions % */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("PPF (% of Basic)")}
                          </label>
                          <span className="text-xs font-bold text-[#111]">-₹{livePpf.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="ppfPercent"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={values.ppfPercent}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Provident Fund Deduction")} = {ppfPct}%
                        </span>
                      </div>

                      {/* 7. Tax Deductions (TDS / Fixed) */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("Tax Deductions")} (₹)
                          </label>
                          <span className="text-xs font-bold text-[#111]">-₹{tax.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="taxDeduction"
                          type="number"
                          min="0"
                          step="50"
                          value={values.taxDeduction}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("TDS / Professional Tax")}
                        </span>
                      </div>

                      {/* 8. Increment % */}
                      <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-800 uppercase">
                            {t("Increment (% of Basic)")}
                          </label>
                          <span className="text-xs font-bold text-[#111]">₹{liveIncr.toLocaleString("en-IN")}</span>
                        </div>
                        <Input
                          name="incrementPercent"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={values.incrementPercent}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {t("Projected Increment value")} = {incrPct}%
                        </span>
                      </div>
                    </div>

                    {/* LIVE SUMMARY RESULT CARD (Matching Inilab ERP Light Theme) */}
                    <div className="bg-[#f8f9fa] border border-[#e7eaec] rounded-[4px] p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-center">
                      <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
                        <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                          {t("Basic Pay")}
                        </span>
                        <span className="text-xl font-bold text-[#111]">₹{basic.toLocaleString("en-IN")}</span>
                      </div>

                      <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
                        <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                          + {t("Total Allowances")}
                        </span>
                        <span className="text-xl font-bold text-[#111]">
                          ₹{(liveTa + liveDa + livePerf + comm).toLocaleString("en-IN")}
                        </span>
                        <div className="text-[10px] text-[#676a6c] font-medium mt-0.5">
                          TA: ₹{liveTa} | DA: ₹{liveDa} | Perf: ₹{livePerf}
                        </div>
                      </div>

                      <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
                        <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                          - {t("Total Deductions")}
                        </span>
                        <span className="text-xl font-bold text-[#111]">
                          ₹{liveDeductions.toLocaleString("en-IN")}
                        </span>
                        <div className="text-[10px] text-[#676a6c] font-medium mt-0.5">
                          PPF: ₹{livePpf} | Tax: ₹{tax}
                        </div>
                      </div>

                      <div className="bg-white border border-[#e7eaec] p-3 rounded-[4px] text-center shadow-2xs">
                        <span className="text-[10px] text-[#676a6c] uppercase font-bold tracking-wider block">
                          {t("Net Take-Home Salary")}
                        </span>
                        <span className="text-2xl font-black text-[#111] block">
                          ₹{liveNet.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-[#676a6c] font-medium block">/ {t("Month")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Documents Section */}
                  <div className="border border-[#e7eaec] rounded-lg p-5 bg-[#fdfdfd]">
                    <h3 className="text-teal font-bold text-[14px] uppercase tracking-wider mb-4 border-b border-[#e7eaec] pb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Icon name="fa-folder-open" /> {t("Documents & Certificates")}
                      </span>
                      <span className="text-xs text-gray-400 font-normal">
                        {t("Aadhaar, Degree, Resume, etc.")}
                      </span>
                    </h3>

                    <div className="space-y-3">
                      {infiniteDocuments.map((doc, index) => (
                        <div
                          key={index}
                          className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-white border border-[#dfe6e9] rounded-lg shadow-2xs"
                        >
                          <div className="w-full sm:w-1/3">
                            <Input
                              placeholder={t("Document Name (e.g. B.Ed Degree)")}
                              value={doc.name}
                              onChange={(e) => handleDocumentNameChange(index, e.target.value)}
                            />
                          </div>

                          <div className="w-full sm:w-2/3 flex items-center gap-3">
                            <label className="cursor-pointer border border-[#dfe6e9] bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs px-3 py-2 rounded-md font-semibold flex items-center gap-2">
                              <Icon name="fa-upload" />
                              <span>{doc.file ? t("Replace File") : t("Select File")}</span>
                              <input
                                type="file"
                                onChange={(e) => handleInfiniteFileChange(e, index)}
                                className="hidden"
                              />
                            </label>

                            {infinitePreviews[index] && (
                              <span className="text-xs text-teal font-medium truncate max-w-xs flex items-center gap-1">
                                <Icon name="fa-check-circle" /> {t("File Selected")}
                              </span>
                            )}

                            {infiniteDocuments.length > 1 && index < infiniteDocuments.length - 1 && (
                              <button
                                type="button"
                                onClick={() => removeDocField(index)}
                                className="ml-auto text-rose-500 hover:text-rose-700 p-1"
                                title={t("Remove")}
                              >
                                <Icon name="fa-trash" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submit / Action Bar */}
                  <div className="flex flex-col sm:flex-row justify-end items-center gap-3 pt-4 border-t border-[#e7eaec]">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => navigate("/dashboard/teacher")}
                      className="w-full sm:w-auto"
                    >
                      {t("Cancel")}
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto bg-[#1ab394] hover:bg-[#18a689] text-white shadow-sm font-bold flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Spinner size="sm" />
                          <span>{t("Saving...")}</span>
                        </>
                      ) : (
                        <>
                          <Icon name="fa-save" />
                          <span>{isEditMode ? t("Update Staff Profile") : t("Save Staff Profile")}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              );
            }}
          </Formik>
        </div>
      </div>

      {toast && (
        <div
          className={`fixed top-4 right-4 z-[9999] p-4 rounded-lg shadow-md text-white font-bold transition-all duration-300 flex items-center gap-2 animate-fadeIn ${
            toast.type === "success" ? "bg-teal bg-[#1abc9c] shadow-[#1abc9c]/20" : "bg-red-500 shadow-red-500/20"
          }`}
        >
          <Icon name={toast.type === "success" ? "fa-check-circle" : "fa-exclamation-circle"} className="text-[16px]" />
          <span>{toast.message}</span>
        </div>
      )}
    </DashboardLayout>
  );
};

export const AddTeacherPage = withPageLoader(AddTeacherPageBase, {
  skeleton: "form",
  titleKey: "Teacher / Staff Form",
  iconName: "fa-user",
  displayName: "AddTeacherPage",
});
