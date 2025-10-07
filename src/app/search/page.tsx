"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { videoService, userService } from "@/lib/api/services";
import { VideoCard } from "@/components/video";
import { Avatar, AvatarFallback, AvatarImage, Button } from "@/components/ui";
import { Loader2 } from "lucide-react";
import Link from "next/link";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [activeTab, setActiveTab] = useState("videos");

  const { data: videosData, isLoading: videosLoading } = useQuery({
    queryKey: ["search-videos", query],
    queryFn: () => videoService.searchVideos(query),
    enabled: !!query && activeTab === "videos",
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["search-users", query],
    queryFn: () => userService.searchUsers(query),
    enabled: !!query && activeTab === "users",
  });

  if (!query) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Enter a search query to find videos and users</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Search results for "{query}"</h1>

      <Tabs defaultValue="videos" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="videos" className="mt-6">
          {videosLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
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
              <p className="text-muted-foreground">No videos found</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          {usersLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : usersData && usersData.data.length > 0 ? (
            <div className="space-y-4">
              {usersData.data.map((user) => (
                <Link
                  key={user.id}
                  href={`/profile/${user.username}`}
                  className="flex items-center justify-between p-4 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={user.profilePictureUrl} />
                      <AvatarFallback>
                        {user.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{user.displayName || user.username}</p>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                      {user.bio && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {user.bio}
                        </p>
                      )}
                      <div className="flex gap-4 mt-2 text-sm">
                        <span>
                          <span className="font-semibold">{user.followersCount}</span>{" "}
                          <span className="text-muted-foreground">Followers</span>
                        </span>
                        <span>
                          <span className="font-semibold">{user.totalLikes}</span>{" "}
                          <span className="text-muted-foreground">Likes</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline">View Profile</Button>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No users found</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppLayout>
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-screen">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        }
      >
        <SearchContent />
      </Suspense>
    </AppLayout>
  );
}
