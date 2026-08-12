import api from "./api";
import type { UserInput, Run, Prospect, ColdEmail, ApiResponse, RunStats } from "../types";

export const inputService = {
  create: async (input: Omit<UserInput, "id" | "createdAt" | "updatedAt">): Promise<ApiResponse<UserInput>> => {
    const response = await api.post("/inputs", input);
    return response.data;
  },

  list: async (): Promise<ApiResponse<UserInput[]>> => {
    const response = await api.get("/inputs");
    return response.data;
  },

  get: async (id: string): Promise<ApiResponse<UserInput>> => {
    const response = await api.get(`/inputs/${id}`);
    return response.data;
  },

  update: async (id: string, input: Partial<UserInput>): Promise<ApiResponse> => {
    const response = await api.put(`/inputs/${id}`, input);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/inputs/${id}`);
    return response.data;
  },
};

export const runService = {
  create: async (inputId: string): Promise<ApiResponse<Run>> => {
    const response = await api.post("/runs", { inputId });
    return response.data;
  },

  list: async (): Promise<ApiResponse<any[]>> => {
    const response = await api.get("/runs");
    return response.data;
  },

  get: async (id: string): Promise<ApiResponse<any>> => {
    const response = await api.get(`/runs/${id}`);
    return response.data;
  },

  getProspects: async (runId: string): Promise<ApiResponse<Prospect[]>> => {
    const response = await api.get(`/runs/${runId}/prospects`);
    return response.data;
  },

  updateStatus: async (id: string, status: string, stats?: RunStats): Promise<ApiResponse> => {
    const response = await api.patch(`/runs/${id}/status`, { status, stats });
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/runs/${id}`);
    return response.data;
  },
};

export const prospectService = {
  list: async (params?: any): Promise<ApiResponse<Prospect[]>> => {
    const response = await api.get("/prospects", { params });
    return response.data;
  },

  get: async (id: string): Promise<ApiResponse<Prospect>> => {
    const response = await api.get(`/prospects/${id}`);
    return response.data;
  },

  update: async (id: string, prospect: Partial<Prospect>): Promise<ApiResponse> => {
    const response = await api.patch(`/prospects/${id}`, prospect);
    return response.data;
  },
};

export const emailService = {
  generate: async (params: {
    prospectId: string;
    runId: string;
    productName: string;
    productDescription?: string;
    tone?: string;
  }): Promise<ApiResponse<ColdEmail>> => {
    const response = await api.post("/emails/generate", params);
    return response.data;
  },

  getByProspect: async (prospectId: string): Promise<ApiResponse<ColdEmail[]>> => {
    const response = await api.get(`/emails/${prospectId}`);
    return response.data;
  },

  send: async (emailId: string): Promise<ApiResponse> => {
    const response = await api.post("/emails/send", { id: emailId });
    return response.data;
  },
};

export const searchService = {
  startSearch: async (runId: string, inputId: string): Promise<ApiResponse<{ jobId: string; runId: string }>> => {
    const response = await api.post("/search", { runId, inputId });
    return response.data;
  },

  getJobStatus: async (jobId: string): Promise<ApiResponse<any>> => {
    const response = await api.get(`/search/status/${jobId}`);
    return response.data;
  },
};