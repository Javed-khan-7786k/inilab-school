import apiClient from "./apiClient";
import type { IncomeItem, IncomesResponse, IncomeHead } from "../../types";

export const incomeApi = {
  // --- Incomes ---
  async getAll(params?: {
    incomeHeadId?: string;
    paymentMethod?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<IncomesResponse> {
    const response = await apiClient.get("/incomes", { params });
    return response.data.data;
  },

  async getById(id: string): Promise<IncomeItem> {
    const response = await apiClient.get(`/incomes/${id}`);
    return response.data.data;
  },

  async create(data: Omit<IncomeItem, "id" | "receiptNo"> & { receiptNo?: string }): Promise<IncomeItem> {
    const response = await apiClient.post("/incomes", data);
    return response.data.data;
  },

  async update(id: string, data: Partial<IncomeItem>): Promise<IncomeItem> {
    const response = await apiClient.put(`/incomes/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/incomes/${id}`);
    return response.data.data;
  },

  // --- Income Heads ---
  async getHeads(params?: {
    category?: string;
    status?: string;
    search?: string;
  }): Promise<{ heads: IncomeHead[]; total: number }> {
    const response = await apiClient.get("/income-heads", { params });
    return response.data.data;
  },

  async getHeadById(id: string): Promise<IncomeHead> {
    const response = await apiClient.get(`/income-heads/${id}`);
    return response.data.data;
  },

  async createHead(data: Partial<IncomeHead>): Promise<IncomeHead> {
    const response = await apiClient.post("/income-heads", data);
    return response.data.data;
  },

  async updateHead(id: string, data: Partial<IncomeHead>): Promise<IncomeHead> {
    const response = await apiClient.put(`/income-heads/${id}`, data);
    return response.data.data;
  },

  async deleteHead(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/income-heads/${id}`);
    return response.data.data;
  },
};

export default incomeApi;
