import { apiClient } from "../client";

export interface VideoAnalytics {
  videoId: string;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  averageWatchTime?: number;
  completionRate?: number;
  engagementRate?: number;
}

export const analyticsService = {
  async trackView(videoId: string): Promise<void> {
    await apiClient.post(`/analytics/view/${videoId}`);
  },

  async getVideoAnalytics(videoId: string): Promise<VideoAnalytics> {
    const response = await apiClient.get<VideoAnalytics>(`/analytics/video/${videoId}`);
    return response.data;
  },
};
