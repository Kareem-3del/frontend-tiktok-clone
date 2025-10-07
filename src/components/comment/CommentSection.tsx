"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { commentService } from "@/lib/api/services";
import { Comment as CommentType } from "@/types";
import { Button, Input, Avatar, AvatarFallback, AvatarImage } from "@/components/ui";
import { Heart, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";

interface CommentSectionProps {
  videoId: string;
}

export function CommentSection({ videoId }: CommentSectionProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["comments", videoId],
    queryFn: () => commentService.getVideoComments(videoId),
  });

  const createCommentMutation = useMutation({
    mutationFn: (content: string) =>
      commentService.createComment(videoId, {
        content,
        parentCommentId: replyingTo || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
      setNewComment("");
      setReplyingTo(null);
      toast({ title: "Comment posted!" });
    },
    onError: () => {
      toast({
        title: "Failed to post comment",
        variant: "destructive",
      });
    },
  });

  const likeCommentMutation = useMutation({
    mutationFn: (commentId: string) =>
      commentService.likeComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => commentService.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
      toast({ title: "Comment deleted" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    createCommentMutation.mutate(newComment);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const comments = data?.data || [];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">
        {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
      </h3>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.profilePictureUrl} />
          <AvatarFallback>
            {user?.username?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 flex gap-2">
          <Input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={
              replyingTo ? "Write a reply..." : "Add a comment..."
            }
            disabled={createCommentMutation.isPending}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!newComment.trim() || createCommentMutation.isPending}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>

      {replyingTo && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Replying to comment</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReplyingTo(null)}
          >
            Cancel
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            onLike={() => likeCommentMutation.mutate(comment.id)}
            onReply={() => setReplyingTo(comment.id)}
            onDelete={() => deleteCommentMutation.mutate(comment.id)}
            currentUserId={user?.id}
          />
        ))}
      </div>
    </div>
  );
}

interface CommentItemProps {
  comment: CommentType;
  onLike: () => void;
  onReply: () => void;
  onDelete: () => void;
  currentUserId?: string;
}

function CommentItem({
  comment,
  onLike,
  onReply,
  onDelete,
  currentUserId,
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(false);
  const [liked, setLiked] = useState(comment.isLiked || false);

  const handleLike = () => {
    setLiked(!liked);
    onLike();
  };

  const isOwner = currentUserId === comment.userId;

  return (
    <div className="space-y-2">
      <div className="flex gap-3">
        <Link href={`/profile/${comment.user?.username}`}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment.user?.profilePictureUrl} />
            <AvatarFallback>
              {comment.user?.username?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/profile/${comment.user?.username}`}
              className="font-semibold text-sm hover:underline"
            >
              {comment.user?.displayName || comment.user?.username}
            </Link>
            <span className="text-xs text-muted-foreground">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-sm mt-1">{comment.content}</p>
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={handleLike}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Heart
                className={cn(
                  "w-4 h-4",
                  liked && "fill-red-500 text-red-500"
                )}
              />
              <span>{comment.likesCount + (liked && !comment.isLiked ? 1 : 0)}</span>
            </button>
            <button
              onClick={onReply}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Reply
            </button>
            {isOwner && (
              <button
                onClick={onDelete}
                className="text-xs text-red-500 hover:text-red-600"
              >
                Delete
              </button>
            )}
          </div>

          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2">
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-xs text-primary hover:underline"
              >
                {showReplies ? "Hide" : "View"} {comment.replies.length}{" "}
                {comment.replies.length === 1 ? "reply" : "replies"}
              </button>
              {showReplies && (
                <div className="mt-3 space-y-3 pl-4 border-l-2">
                  {comment.replies.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      onLike={() => {}}
                      onReply={() => {}}
                      onDelete={() => {}}
                      currentUserId={currentUserId}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
