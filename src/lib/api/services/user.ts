import { apiClient } from "../client";
import { User, PaginatedResponse } from "@/types";

export const userService = {
  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/${id}`);
    return response.data;
  },

  async getUserByUsername(username: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/username/${username}`);
    return response.data;
  },

  async followUser(userId: string): Promise<void> {
    await apiClient.post(`/social/users/${userId}/follow`);
  },

  async unfollowUser(userId: string): Promise<void> {
    await apiClient.delete(`/social/users/${userId}/follow`);
  },

  async getFollowers(userId: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> {
    const offset = (page - 1) * limit;
    const response = await apiClient.get<User[]>(
      `/users/${userId}/followers?limit=${limit}&offset=${offset}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },

  async getFollowing(userId: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> {
    const offset = (page - 1) * limit;
    const response = await apiClient.get<User[]>(
      `/users/${userId}/following?limit=${limit}&offset=${offset}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },

  async searchUsers(query: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<User[]>(
      `/users/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },
};
