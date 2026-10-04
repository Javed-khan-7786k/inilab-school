import apiClient from "./apiClient";
import type {
  ExpenseLedger,
  ExpenseLedgersResponse,
  CreateLedgerInput,
  LedgerStatement,
} from "../../types";

export const expenseLedgerApi = {
  // Get all ledgers with stats and summary
  async getAll(params?: { category?: string; status?: string; search?: string }): Promise<ExpenseLedgersResponse> {
    const response = await apiClient.get("/expense-ledgers", { params });
    return response.data.data;
  },

  // Get single ledger details
  async getById(id: string): Promise<ExpenseLedger> {
    const response = await apiClient.get(`/expense-ledgers/${id}`);
    return response.data.data;
  },

  // Create single ledger
  async create(data: CreateLedgerInput): Promise<ExpenseLedger> {
    const response = await apiClient.post("/expense-ledgers", data);
    return response.data.data;
  },

  // Create multiple ledgers (Bulk)
  async createBulk(ledgers: CreateLedgerInput[]): Promise<{ count: number; ledgers: ExpenseLedger[] }> {
    const response = await apiClient.post("/expense-ledgers/bulk", { ledgers });
    return response.data.data;
  },

  // Update existing ledger
  async update(id: string, data: Partial<CreateLedgerInput>): Promise<ExpenseLedger> {
    const response = await apiClient.put(`/expense-ledgers/${id}`, data);
    return response.data.data;
  },

  // Delete ledger
  async delete(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/expense-ledgers/${id}`);
    return response.data.data;
  },

  // Get ledger passbook statement with transactions
  async getStatement(id: string, params?: { startDate?: string; endDate?: string }): Promise<LedgerStatement> {
    const response = await apiClient.get(`/expense-ledgers/${id}/statement`, { params });
    return response.data.data;
  },
};
