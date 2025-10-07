import { apiClient } from "../client";
import { Video, PaginatedResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

export interface CursorPaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export const videoService = {
  getStreamUrl(videoId: string): string {
    return `${API_URL}/videos/stream/${videoId}`;
  },

  getPreviewUrl(videoId: string): string {
    return `${API_URL}/videos/preview/${videoId}`;
  },
  async getForYouFeed(cursor?: string, limit = 10): Promise<CursorPaginatedResponse<Video>> {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (cursor) {
      params.append('cursor', cursor);
    }

    const response = await apiClient.get<CursorPaginatedResponse<Video>>(
      `/videos/feed/foryou?${params.toString()}`
    );
    return response.data;
  },

  async getFollowingFeed(cursor?: string, limit = 10): Promise<CursorPaginatedResponse<Video>> {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (cursor) {
      params.append('cursor', cursor);
    }

    const response = await apiClient.get<CursorPaginatedResponse<Video>>(
      `/videos/feed/following?${params.toString()}`
    );
    return response.data;
  },

  async getVideoById(id: string): Promise<Video> {
    const response = await apiClient.get<Video>(`/videos/${id}`);
    return response.data;
  },

  async getUserVideos(userId: string, page = 1, limit = 10): Promise<PaginatedResponse<Video>> {
    const response = await apiClient.get<Video[]>(
      `/videos/user/${userId}?limit=${limit}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },

  async uploadVideo(formData: FormData): Promise<Video> {
    const response = await apiClient.post<Video>("/videos/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async deleteVideo(id: string): Promise<void> {
    await apiClient.delete(`/videos/${id}`);
  },

  async likeVideo(id: string): Promise<void> {
    await apiClient.post(`/engagement/videos/${id}/like`);
  },

  async unlikeVideo(id: string): Promise<void> {
    await apiClient.delete(`/engagement/videos/${id}/like`);
  },

  async searchVideos(query: string, page = 1, limit = 10, hashtags?: string[], sortBy?: 'recent' | 'popular' | 'relevant'): Promise<PaginatedResponse<Video>> {
    const offset = (page - 1) * limit;
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (hashtags?.length) params.append('hashtags', hashtags.join(','));
    if (sortBy) params.append('sortBy', sortBy);
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    const response = await apiClient.get<Video[]>(`/videos/search?${params.toString()}`);
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },
};
