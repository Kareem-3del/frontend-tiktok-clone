"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { VideoCard } from "@/components/video";
import { videoService } from "@/lib/api/services";
import { Loader2, RefreshCw } from "lucide-react";
import { useSwipeGesture } from "@/hooks";
import { Video } from "@/types";

interface VideoFeedProps {
  feedType: "for-you" | "following";
}

export function VideoFeed({ feedType }: VideoFeedProps) {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isPullToRefresh, setIsPullToRefresh] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);

  // Video buffer configuration from environment variables
  const BUFFER_PREVIOUS = parseInt(process.env.NEXT_PUBLIC_VIDEO_BUFFER_PREVIOUS || '2');
  const BUFFER_NEXT = parseInt(process.env.NEXT_PUBLIC_VIDEO_BUFFER_NEXT || '3');
  const PRELOAD_RANGE = 2;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["videos", feedType],
    queryFn: ({ pageParam }) =>
      feedType === "for-you"
        ? videoService.getForYouFeed(pageParam, 10)
        : videoService.getFollowingFeed(pageParam, 10),
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.nextCursor : undefined;
    },
    initialPageParam: undefined as string | undefined,
  });

  const handleRefresh = useCallback(async () => {
    setIsPullToRefresh(true);
    await refetch();
    setTimeout(() => {
      setIsPullToRefresh(false);
      setPullDistance(0);
    }, 500);
  }, [refetch]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const allVideos = data?.pages.flatMap((page) => page.data) ?? [];

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeVideoIndex < allVideos.length - 1) {
          const nextVideo = videoRefs.current.get(activeVideoIndex + 1);
          if (nextVideo) {
            nextVideo.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeVideoIndex > 0) {
          const prevVideo = videoRefs.current.get(activeVideoIndex - 1);
          if (prevVideo) {
            prevVideo.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        // Space bar handled by video player
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideoIndex, data]);

  // Swipe gestures for navigation
  const swipeHandlers = useSwipeGesture({
    onSwipeDown: () => {
      // Pull to refresh when at top
      const container = containerRef.current;
      if (container && container.scrollTop === 0) {
        handleRefresh();
      }
    },
  });

  // Infinite scroll observer for loading more videos
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Track active video using Intersection Observer (TikTok/Shorts style)
  useEffect(() => {
    const videoElements = Array.from(videoRefs.current.values());
    if (videoElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the video with highest intersection ratio
        let maxRatio = 0;
        let maxIndex = activeVideoIndex;

        entries.forEach((entry) => {
          const index = parseInt(entry.target.getAttribute('data-video-index') || '0');

          if (entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            maxIndex = index;
          }
        });

        // Only update if we have a clear winner (more than 50% visible)
        if (maxRatio > 0.5 && maxIndex !== activeVideoIndex) {
          setActiveVideoIndex(maxIndex);
        }
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1.0],
        root: containerRef.current,
        rootMargin: '0px',
      }
    );

    // Observe all video elements
    videoElements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, [videoRefs.current.size, activeVideoIndex]);

  // Set ref for each video element
  const setVideoRef = useCallback((index: number, element: HTMLDivElement | null) => {
    if (element) {
      videoRefs.current.set(index, element);
    } else {
      videoRefs.current.delete(index);
    }
  }, []);

  const allVideos = data?.pages.flatMap((page) => page.data) ?? [];

  // Check if a video should be rendered (within buffer range)
  const shouldRenderVideo = (index: number): boolean => {
    const distanceFromActive = index - activeVideoIndex;
    return distanceFromActive >= -BUFFER_PREVIOUS && distanceFromActive <= BUFFER_NEXT;
  };

  // Check if a video should be preloaded
  const shouldPreloadVideo = (index: number): boolean => {
    const distanceFromActive = index - activeVideoIndex;
    return Math.abs(distanceFromActive) <= PRELOAD_RANGE && index !== activeVideoIndex;
  };

  // Preload upcoming videos
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const videosToPreload = allVideos
      .slice(
        Math.max(0, activeVideoIndex - PRELOAD_RANGE),
        Math.min(allVideos.length, activeVideoIndex + PRELOAD_RANGE + 1)
      )
      .filter((_, idx) => {
        const actualIndex = activeVideoIndex - PRELOAD_RANGE + idx;
        return actualIndex !== activeVideoIndex && actualIndex >= 0 && actualIndex < allVideos.length;
      });

    videosToPreload.forEach((video) => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'video';
      link.href = videoService.getStreamUrl(video.id);
      link.type = 'video/mp4';

      const existingLink = document.querySelector(`link[href="${link.href}"]`);
      if (!existingLink) {
        document.head.appendChild(link);
      }
    });
  }, [activeVideoIndex, allVideos]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
        <p className="text-lg mb-4">Failed to load videos</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary rounded-lg hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (allVideos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
        <p className="text-lg font-medium mb-2">No videos found</p>
        <p className="text-sm text-white/60">
          {feedType === "following"
            ? "Follow some users to see their videos here"
            : "Check back later for new content"}
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Pull to Refresh Indicator */}
      {isPullToRefresh && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-black/80 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-white animate-spin" />
          <span className="text-white text-sm">Refreshing...</span>
        </div>
      )}

      <div
        ref={containerRef}
        className="snap-y snap-mandatory h-screen overflow-y-scroll scrollbar-hide video-container"
        {...swipeHandlers}
      >
        {allVideos.map((video, index) => {
          // Preload videos near the active one (current, next, previous)
          const isPriority = Math.abs(index - activeVideoIndex) <= 1;
          const isActive = index === activeVideoIndex;
          const shouldRender = shouldRenderVideo(index);

          return (
            <div
              key={video.id}
              ref={(el) => setVideoRef(index, el)}
              data-video-index={index}
              className="snap-start h-screen flex items-center justify-center bg-black"
            >
              {shouldRender ? (
                <VideoCard
                  video={video}
                  isActive={isActive}
                  priority={isPriority}
                />
              ) : (
                // Placeholder for unloaded videos to maintain scroll position
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/10 animate-pulse" />
                </div>
              )}
            </div>
          );
        })}

        {hasNextPage && (
          <div
            ref={loadMoreRef}
            className="h-20 flex items-center justify-center bg-black"
          >
            {isFetchingNextPage && (
              <Loader2 className="w-6 h-6 animate-spin text-white" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
