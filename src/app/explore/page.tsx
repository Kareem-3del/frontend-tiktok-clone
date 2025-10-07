"use client";

import { useState, useRef, useEffect } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import {
  VideoGrid,
  HashtagList,
  CategoryFilter,
  VideoGridSkeleton,
} from "@/components/explore";
import { exploreService } from "@/lib/api/services";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, TrendingUp } from "lucide-react";

export default function ExplorePage() {
  const [activeTab, setActiveTab] = useState("videos");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Fetch trending videos
  const {
    data: videosData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingVideos,
    isError: isErrorVideos,
  } = useInfiniteQuery({
    queryKey: ["explore", "videos", selectedCategory],
    queryFn: ({ pageParam = 1 }) =>
      selectedCategory
        ? exploreService.getVideosByCategory(selectedCategory, pageParam, 20)
        : exploreService.getTrendingVideos(pageParam, 20),
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
  });

  // Fetch trending hashtags
  const {
    data: hashtagsData,
    isLoading: isLoadingHashtags,
    isError: isErrorHashtags,
  } = useQuery({
    queryKey: ["explore", "hashtags"],
    queryFn: () => exploreService.getTrendingHashtags(20),
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ["explore", "categories"],
    queryFn: () => exploreService.getCategories(),
  });

  // Infinite scroll observer
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allVideos = videosData?.pages.flatMap((page) => page.data) ?? [];
  const categories = categoriesData ?? [];
  const hashtags = hashtagsData ?? [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-6 w-6 icon-tiktok-pink" />
            <h1 className="text-3xl font-bold tiktok-gradient-text">Explore</h1>
          </div>
          <p className="text-muted-foreground">
            Discover trending videos, hashtags, and creators
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start mb-6">
            <TabsTrigger value="videos" className="flex-1 md:flex-none">
              Trending Videos
            </TabsTrigger>
            <TabsTrigger value="hashtags" className="flex-1 md:flex-none">
              Trending Hashtags
            </TabsTrigger>
          </TabsList>

          {/* Videos Tab */}
          <TabsContent value="videos" className="space-y-6">
            {/* Category Filter */}
            {categories.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-3">Categories</h2>
                <CategoryFilter
                  categories={categories}
                  activeCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                />
              </div>
            )}

            {/* Video Grid */}
            {isLoadingVideos ? (
              <VideoGridSkeleton count={20} />
            ) : isErrorVideos ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <p className="text-lg font-medium">Failed to load videos</p>
                <p className="text-sm">Please try again later</p>
              </div>
            ) : allVideos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <p className="text-lg font-medium">No videos found</p>
                <p className="text-sm">
                  {selectedCategory
                    ? "Try selecting a different category"
                    : "Check back later for trending content"}
                </p>
              </div>
            ) : (
              <>
                <VideoGrid videos={allVideos} />

                {/* Load More */}
                {hasNextPage && (
                  <div
                    ref={loadMoreRef}
                    className="flex items-center justify-center py-8"
                  >
                    {isFetchingNextPage && (
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    )}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Hashtags Tab */}
          <TabsContent value="hashtags" className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4">
                Trending Hashtags Today
              </h2>
              {isLoadingHashtags ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="p-4 rounded-xl border bg-card">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted" />
                        <div className="flex-1 space-y-2">
                          <div className="h-5 bg-muted rounded w-3/4" />
                          <div className="h-4 bg-muted rounded w-1/2" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : isErrorHashtags ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <p className="text-lg font-medium">Failed to load hashtags</p>
                  <p className="text-sm">Please try again later</p>
                </div>
              ) : (
                <HashtagList hashtags={hashtags} />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
