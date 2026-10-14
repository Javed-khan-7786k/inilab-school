import apiClient from "./apiClient";
import type { StaffSalaryItem, PayrollPaymentItem, SalaryStructure } from "../../types";

export const payrollApi = {
  // Get staff list with salary structures and monthly payslip status
  async getStaffSalaryList(params?: {
    month?: string;
    year?: string;
    role?: string;
    search?: string;
  }): Promise<{ month: string; year: string; totalStaff: number; staff: StaffSalaryItem[] }> {
    const response = await apiClient.get("/payroll/staff-salary", { params });
    return response.data.data;
  },

  // Update a staff's salary structure
  async updateStaffSalaryStructure(
    staffId: string,
    staffType: "teacher" | "user",
    salaryStructure: Partial<SalaryStructure>
  ): Promise<{ staff: any; salaryStructure: SalaryStructure }> {
    const response = await apiClient.put(`/payroll/salary-structure/${staffId}`, {
      staffType,
      salaryStructure,
    });
    return response.data.data;
  },

  // Generate payslip for single staff
  async generatePayslip(data: {
    staffId: string;
    staffType?: string;
    month: string;
    year: string;
    salaryStructure?: Partial<SalaryStructure>;
    forceRegenerate?: boolean;
  }): Promise<PayrollPaymentItem> {
    const response = await apiClient.post("/payroll/generate", data);
    return response.data.data;
  },

  // Batch generate payslips for all staff for month
  async batchGeneratePayslips(data: {
    month: string;
    year: string;
    staffIds?: string[];
  }): Promise<{ message: string; count: number; payslips: PayrollPaymentItem[] }> {
    const response = await apiClient.post("/payroll/batch-generate", data);
    return response.data.data;
  },

  // Get all payroll payments / payslips
  async getAllPayments(params?: {
    month?: string;
    year?: string;
    paymentStatus?: string;
    role?: string;
    search?: string;
  }): Promise<{
    payments: PayrollPaymentItem[];
    summary: { totalCount: number; totalNetDisbursed: number; totalPending: number };
  }> {
    const response = await apiClient.get("/payroll/payments", { params });
    return response.data.data;
  },

  // Get single payslip by ID
  async getPayslipById(id: string): Promise<PayrollPaymentItem> {
    const response = await apiClient.get(`/payroll/payments/${id}`);
    return response.data.data;
  },

  // Pay salary (marks paid & automatically generates expense voucher!)
  async paySalary(
    id: string,
    paymentData: {
      paymentDate?: string;
      paymentMethod?: string;
      transactionReference?: string;
      paymentRemarks?: string;
    }
  ): Promise<{ payment: PayrollPaymentItem; expenseVoucher: any }> {
    const response = await apiClient.post(`/payroll/payments/${id}/pay`, paymentData);
    return response.data.data;
  },

  // Delete payslip
  async deletePayment(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/payroll/payments/${id}`);
    return response.data.data;
  },
};

export default payrollApi;
