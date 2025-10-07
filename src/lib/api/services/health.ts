import { apiClient } from "../client";

export interface HealthStatus {
  status: "ok" | "error";
  timestamp: string;
  database?: {
    status: "connected" | "disconnected";
  };
  redis?: {
    status: "connected" | "disconnected";
  };
}

export const healthService = {
  async checkHealth(): Promise<HealthStatus> {
    const response = await apiClient.get<HealthStatus>("/health");
    return response.data;
  },

  async checkReadiness(): Promise<HealthStatus> {
    const response = await apiClient.get<HealthStatus>("/health/ready");
    return response.data;
  },

  async checkLiveness(): Promise<HealthStatus> {
    const response = await apiClient.get<HealthStatus>("/health/live");
    return response.data;
  },
};
