import apiClient from "./apiClient";
import type { Vendor } from "../../types";

export const vendorApi = {
  async getAll(params?: {
    category?: string;
    status?: string;
    search?: string;
  }): Promise<{ vendors: Vendor[]; total: number }> {
    const response = await apiClient.get("/vendors", { params });
    return response.data.data;
  },

  async getById(id: string): Promise<Vendor> {
    const response = await apiClient.get(`/vendors/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Vendor>): Promise<Vendor> {
    const response = await apiClient.post("/vendors", data);
    return response.data.data;
  },

  async update(id: string, data: Partial<Vendor>): Promise<Vendor> {
    const response = await apiClient.put(`/vendors/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<{ id: string; message: string }> {
    const response = await apiClient.delete(`/vendors/${id}`);
    return response.data.data;
  },
};

export default vendorApi;
