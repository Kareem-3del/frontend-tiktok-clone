"use client";

import Link from "next/link";
import { TrendingHashtag } from "@/lib/api/services/explore";
import { Hash, TrendingUp } from "lucide-react";

interface HashtagListProps {
  hashtags: TrendingHashtag[];
}

export function HashtagList({ hashtags }: HashtagListProps) {
  if (hashtags.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <p>No trending hashtags</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {hashtags.map((hashtag, index) => (
        <Link
          key={hashtag.id}
          href={`/search?q=${encodeURIComponent(hashtag.name)}`}
          className="group relative p-4 rounded-xl tiktok-card shadow-tiktok hover:shadow-tiktok-lg transition-all duration-300 hover:scale-[1.02]"
        >
          <div className="flex items-start gap-3">
            {/* Rank Badge */}
            <div className="flex-shrink-0 w-10 h-10 rounded-full tiktok-gradient flex items-center justify-center tiktok-glow-subtle">
              <span className="text-sm font-bold text-white">#{index + 1}</span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Hash className="h-4 w-4 icon-tiktok-pink" />
                <h3 className="font-semibold text-lg truncate group-hover:tiktok-gradient-text transition-all">
                  {hashtag.name}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{formatCount(hashtag.usageCount)} posts</span>
                {hashtag.videosCount !== undefined && (
                  <span>{formatCount(hashtag.videosCount)} videos</span>
                )}
              </div>

              {index < 3 && (
                <div className="flex items-center gap-1 mt-2 text-xs icon-tiktok-pink font-medium">
                  <TrendingUp className="h-3 w-3" />
                  <span>Trending</span>
                </div>
              )}
            </div>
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
