import { apiClient } from "../client";
import { Comment, PaginatedResponse } from "@/types";

interface CreateCommentDto {
  content: string;
  parentCommentId?: string;
}

export const commentService = {
  async getVideoComments(videoId: string, page = 1, limit = 20): Promise<PaginatedResponse<Comment>> {
    const offset = (page - 1) * limit;
    const response = await apiClient.get<Comment[]>(
      `/comments/video/${videoId}?limit=${limit}&offset=${offset}`
    );
    return {
      data: response.data,
      total: response.data.length,
      page,
      limit,
    };
  },

  async createComment(videoId: string, data: CreateCommentDto): Promise<Comment> {
    const response = await apiClient.post<Comment>(`/engagement/videos/${videoId}/comments`, data);
    return response.data;
  },

  async deleteComment(commentId: string): Promise<void> {
    await apiClient.delete(`/comments/${commentId}`);
  },

  async likeComment(commentId: string): Promise<void> {
    await apiClient.post(`/comments/${commentId}/like`);
  },

  async unlikeComment(commentId: string): Promise<void> {
    await apiClient.delete(`/comments/${commentId}/like`);
  },
};
