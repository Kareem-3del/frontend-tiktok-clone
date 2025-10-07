"use client";

import { useState } from "react";
import Link from "next/link";
import { Video } from "@/types";
import { Play, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoGridProps {
  videos: Video[];
  onVideoClick?: (video: Video) => void;
}

export function VideoGrid({ videos, onVideoClick }: VideoGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <p>No videos found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4">
      {videos.map((video) => (
        <Link
          key={video.id}
          href={`/video/${video.id}`}
          className="group relative aspect-[9/16] bg-muted rounded-xl overflow-hidden cursor-pointer tiktok-card shadow-tiktok"
          onMouseEnter={() => setHoveredId(video.id)}
          onMouseLeave={() => setHoveredId(null)}
          onClick={(e) => {
            if (onVideoClick) {
              e.preventDefault();
              onVideoClick(video);
            }
          }}
        >
          {/* Thumbnail */}
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title || video.description || "Video"}
              className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-300"
            />
          ) : (
            <div className="w-full h-full tiktok-gradient opacity-30" />
          )}

          {/* Hover Overlay */}
          <div
            className={cn(
              "absolute inset-0 bg-black/50 flex items-center justify-center transition-all duration-300",
              hoveredId === video.id ? "opacity-100" : "opacity-0"
            )}
          >
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
              <Play className="h-12 w-12 text-white drop-shadow-lg" fill="white" />
            </div>
          </div>

          {/* Video Stats */}
          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center gap-2 text-white text-xs">
              <div className="flex items-center gap-1">
                <Play className="h-3 w-3" fill="white" />
                <span className="font-semibold">
                  {formatCount(video.viewsCount)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Heart className="h-3 w-3" fill="white" />
                <span className="font-semibold">
                  {formatCount(video.likesCount)}
                </span>
              </div>
            </div>
            {video.description && (
              <p className="text-white text-xs mt-1 line-clamp-2">
                {video.description}
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}

function formatCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}
