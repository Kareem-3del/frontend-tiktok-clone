"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage, Button } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { userService, videoService } from "@/lib/api/services";
import { useAuthStore } from "@/store/authStore";
import { Loader2, MapPin, Link as LinkIcon, Calendar } from "lucide-react";
import { VideoCard } from "@/components/video";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const { username } = use(params);
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [isFollowing, setIsFollowing] = useState(false);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["user", username],
    queryFn: () => userService.getUserByUsername(username),
  });

  const { data: videosData, isLoading: videosLoading } = useQuery({
    queryKey: ["user-videos", user?.id],
    queryFn: () => (user ? videoService.getUserVideos(user.id) : null),
    enabled: !!user,
  });

  const followMutation = useMutation({
    mutationFn: (userId: string) =>
      isFollowing ? userService.unfollowUser(userId) : userService.followUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", username] });
      setIsFollowing(!isFollowing);
    },
  });

  if (userLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-screen">
          <p className="text-muted-foreground">User not found</p>
        </div>
      </AppLayout>
    );
  }

  const isOwnProfile = currentUser?.id === user.id;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex flex-col md:flex-row gap-6 items-start mb-8">
          <Avatar className="h-24 w-24">
            <AvatarImage src={user.profilePictureUrl} />
            <AvatarFallback className="text-3xl">
              {user.username?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-2xl font-bold">{user.displayName || user.username}</h1>
              {user.isVerified && (
                <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                  Verified
                </span>
              )}
            </div>
            <p className="text-muted-foreground mb-4">@{user.username}</p>

            {!isOwnProfile && (
              <Button
                onClick={() => followMutation.mutate(user.id)}
                disabled={followMutation.isPending}
                variant={isFollowing ? "outline" : "default"}
              >
                {followMutation.isPending
                  ? "Loading..."
                  : isFollowing
                  ? "Unfollow"
                  : "Follow"}
              </Button>
            )}

            {user.bio && <p className="mt-4 text-sm">{user.bio}</p>}

            <div className="flex gap-6 mt-4 text-sm">
              <div>
                <span className="font-semibold">{user.followingCount}</span>
                <span className="text-muted-foreground ml-1">Following</span>
              </div>
              <div>
                <span className="font-semibold">{user.followersCount}</span>
                <span className="text-muted-foreground ml-1">Followers</span>
              </div>
              <div>
                <span className="font-semibold">{user.totalLikes}</span>
                <span className="text-muted-foreground ml-1">Likes</span>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="videos" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="videos" className="flex-1">
              Videos
            </TabsTrigger>
            <TabsTrigger value="liked" className="flex-1">
              Liked
            </TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="mt-6">
            {videosLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : videosData && videosData.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videosData.data.map((video) => (
                  <div key={video.id} className="aspect-[9/16] bg-black rounded-lg overflow-hidden">
                    <VideoCard video={video} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No videos yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="liked" className="mt-6">
            <div className="text-center py-12">
              <p className="text-muted-foreground">Liked videos coming soon</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
