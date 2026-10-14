import apiClient from "./apiClient";
import type { ExpenseItem, ExpensesResponse } from "../../types";

export const expenseApi = {
  // Get all expenses with filtering
  async getAll(params?: {
    ledgerId?: string;
    vendorId?: string;
    approvalStatus?: string;
    source?: string;
    paymentMethod?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<ExpensesResponse> {
    const response = await apiClient.get("/expenses", { params });
    return response.data.data;
  },

  // Get single expense
  async getById(id: string): Promise<ExpenseItem> {
    const response = await apiClient.get(`/expenses/${id}`);
    return response.data.data;
  },

  // Create new expense voucher
  async create(data: Omit<ExpenseItem, "id" | "voucherNo"> & { voucherNo?: string }): Promise<ExpenseItem> {
    const response = await apiClient.post("/expenses", data);
    return response.data.data;
  },

  // Update expense voucher
  async update(id: string, data: Partial<ExpenseItem>): Promise<ExpenseItem> {
    const response = await apiClient.put(`/expenses/${id}`, data);
    return response.data.data;
  },

  // Approve expense voucher
  async approve(id: string, remarks?: string): Promise<ExpenseItem> {
    const response = await apiClient.patch(`/expenses/${id}/approve`, { remarks });
    return response.data.data;
  },

  // Reject expense voucher
  async reject(id: string, remarks?: string): Promise<ExpenseItem> {
    const response = await apiClient.patch(`/expenses/${id}/reject`, { remarks });
    return response.data.data;
  },

  // Mark expense as paid
  async markPaid(id: string, paymentDetails?: any): Promise<ExpenseItem> {
    const response = await apiClient.patch(`/expenses/${id}/pay`, paymentDetails || {});
    return response.data.data;
  },

  // Delete expense voucher
  async delete(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/expenses/${id}`);
    return response.data.data;
  },
};

export default expenseApi;
