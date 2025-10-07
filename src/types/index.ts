export interface User {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  bio?: string;
  profilePictureUrl?: string;
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
  totalLikes: number;
  createdAt: string;
  updatedAt: string;
}

export interface Video {
  id: string;
  userId: string;
  title?: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number;
  fileSize: number;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  user?: User;
  hashtags?: Hashtag[];
  isLiked?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  videoId: string;
  parentCommentId?: string;
  content: string;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
  user?: User;
  replies?: Comment[];
  isLiked?: boolean;
}

export interface Hashtag {
  id: string;
  name: string;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Re-export editor types
export * from "./editor";
