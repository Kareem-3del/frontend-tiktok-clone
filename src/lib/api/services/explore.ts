import { apiClient } from "../client";
import { Video, Hashtag, PaginatedResponse } from "@/types";

export interface TrendingHashtag extends Hashtag {
  videosCount?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  videosCount: number;
}

export const exploreService = {
  async getTrendingVideos(page = 1, limit = 20): Promise<PaginatedResponse<Video>> {
    const offset = (page - 1) * limit;
    const response = await apiClient.get<Video[]>(
      `/videos/trending?limit=${limit}&offset=${offset}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },

  async getTrendingHashtags(limit = 20): Promise<TrendingHashtag[]> {
    // TODO: Backend endpoint not implemented yet
    const response = await apiClient.get<TrendingHashtag[]>(
      `/hashtags/trending?limit=${limit}`
    );
    return response.data;
  },

  async getCategories(): Promise<Category[]> {
    // TODO: Backend endpoint not implemented yet
    const response = await apiClient.get<Category[]>("/categories");
    return response.data;
  },

  async getVideosByCategory(
    categorySlug: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Video>> {
    // TODO: Backend endpoint not implemented yet
    const response = await apiClient.get<PaginatedResponse<Video>>(
      `/videos/category/${categorySlug}?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  async getVideosByHashtag(
    hashtag: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Video>> {
    // TODO: Backend endpoint not implemented yet
    const response = await apiClient.get<PaginatedResponse<Video>>(
      `/videos/hashtag/${encodeURIComponent(hashtag)}?page=${page}&limit=${limit}`
    );
    return response.data;
  },
};
