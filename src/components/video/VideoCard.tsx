"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Share2, Music, Plus, Check } from "lucide-react";
import { Video } from "@/types";
import { VideoPlayer } from "./VideoPlayer";
import { ShareDialog } from "./ShareDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui";
import { Button } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CommentSection } from "@/components/comment";
import { cn } from "@/lib/utils";
import { useDoubleTap, useHaptic } from "@/hooks";
import { videoService, userService } from "@/lib/api/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface VideoCardProps {
  video: Video;
  isActive?: boolean;
  priority?: boolean;
}

export function VideoCard({
  video,
  isActive = false,
  priority = false,
}: VideoCardProps) {
  const [liked, setLiked] = useState(video.isLiked || false);
  const [likesCount, setLikesCount] = useState(video.likesCount);
  const [following, setFollowing] = useState(video.user?.isFollowing || false);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);

  const queryClient = useQueryClient();
  const { triggerHaptic } = useHaptic();

  const likeMutation = useMutation({
    mutationFn: (videoId: string) =>
      liked ? videoService.unlikeVideo(videoId) : videoService.likeVideo(videoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });

  const followMutation = useMutation({
    mutationFn: (userId: string) =>
      following ? userService.unfollowUser(userId) : userService.followUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });

  const handleLike = () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikesCount((prev) => newLiked ? prev + 1 : prev - 1);
    likeMutation.mutate(video.id);

    if (newLiked) {
      triggerHeartAnimation();
      triggerHaptic('success');
    } else {
      triggerHaptic('light');
    }
  };

  const handleFollow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!video.user?.id) return;

    setFollowing(!following);
    followMutation.mutate(video.user.id);
    triggerHaptic('success');
  };

  const triggerHeartAnimation = () => {
    setShowHeartAnimation(true);
    setTimeout(() => setShowHeartAnimation(false), 1000);
  };

  const handleDoubleTap = useDoubleTap(() => {
    if (!liked) {
      handleLike();
    } else {
      triggerHeartAnimation();
    }
  });

  return (
    <>
      <div className="relative w-full h-full max-w-md mx-auto bg-black gpu-accelerated">
        <div className="h-full relative">
          {/* Video Player */}
          <VideoPlayer
            src={videoService.getStreamUrl(video.id)}
            poster={video.thumbnailUrl}
            isActive={isActive}
            muted={false}
            loop
            className="h-full"
          />

          {/* Double-tap overlay for likes */}
          <div
            className="absolute inset-0 z-5"
            onClick={handleDoubleTap}
            style={{ pointerEvents: 'auto' }}
          />

          {/* Preload next video for smooth transitions */}
          {priority && !isActive && (
            <link
              rel="prefetch"
              href={videoService.getStreamUrl(video.id)}
              as="video"
            />
          )}

          {/* Double-tap heart animation */}
          {showHeartAnimation && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
              <Heart className="h-32 w-32 text-white fill-red-500 animate-ping" />
            </div>
          )}

          {/* Video Info Overlay */}
          <div className="absolute bottom-0 left-0 right-16 p-4 bg-gradient-to-t from-black/80 via-black/50 to-transparent pointer-events-none z-10">
            <div className="flex items-center space-x-3 mb-3">
              <Link
                href={`/profile/${video.user?.username}`}
                className="flex items-center space-x-2 pointer-events-auto"
              >
                <Avatar className="h-10 w-10 border-2 border-white">
                  <AvatarImage src={video.user?.profilePictureUrl} />
                  <AvatarFallback>
                    {video.user?.username?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-white">
                    {video.user?.displayName || video.user?.username}
                  </p>
                  <p className="text-sm text-white/80">@{video.user?.username}</p>
                </div>
              </Link>

              {!following && (
                <Button
                  size="sm"
                  onClick={handleFollow}
                  className="pointer-events-auto bg-primary hover:bg-primary/90 text-white font-semibold px-4 py-1 rounded-md transition-all"
                >
                  Follow
                </Button>
              )}
            </div>

            {video.description && (
              <p className="text-white text-sm mb-2 line-clamp-2">
                {video.description}
              </p>
            )}

            {video.hashtags && video.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {video.hashtags.slice(0, 3).map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/search?q=${encodeURIComponent(tag.name)}`}
                    className="text-white/90 text-sm hover:underline pointer-events-auto"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex items-center text-white/80 text-sm">
              <Music className="w-4 h-4 mr-1" />
              <span className="truncate">
                {video.title || "Original Sound"}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="absolute right-2 bottom-20 flex flex-col space-y-4 pointer-events-auto">
            {/* Like Button */}
            <div className="flex flex-col items-center">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 h-12 w-12"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLike();
                }}
              >
                <Heart
                  className={cn(
                    "h-7 w-7 transition-all",
                    liked ? "fill-red-500 text-red-500 scale-110" : "text-white"
                  )}
                />
              </Button>
              <span className="text-white text-xs font-semibold mt-1">
                {likesCount}
              </span>
            </div>

            {/* Comment Button */}
            <Dialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen}>
              <DialogTrigger asChild>
                <div className="flex flex-col items-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 h-12 w-12"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MessageCircle className="h-7 w-7 text-white" />
                  </Button>
                  <span className="text-white text-xs font-semibold mt-1">
                    {video.commentsCount}
                  </span>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Comments</DialogTitle>
                </DialogHeader>
                <CommentSection videoId={video.id} />
              </DialogContent>
            </Dialog>

            {/* Share Button */}
            <div className="flex flex-col items-center">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 h-12 w-12"
                onClick={(e) => {
                  e.stopPropagation();
                  setShareDialogOpen(true);
                }}
              >
                <Share2 className="h-7 w-7 text-white" />
              </Button>
              <span className="text-white text-xs font-semibold mt-1">
                {video.sharesCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Share Dialog */}
      <ShareDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        videoId={video.id}
        username={video.user?.username}
      />
    </>
  );
}
