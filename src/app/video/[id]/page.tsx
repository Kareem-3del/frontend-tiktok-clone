"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { VideoLayout } from "@/components/layout";
import { VideoCard } from "@/components/video";
import { videoService } from "@/lib/api/services";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui";
import Link from "next/link";

export default function VideoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const {
    data: video,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["video", id],
    queryFn: () => videoService.getVideoById(id),
  });

  if (isLoading) {
    return (
      <VideoLayout showBackButton={false}>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      </VideoLayout>
    );
  }

  if (isError || !video) {
    return (
      <VideoLayout>
        <div className="flex flex-col items-center justify-center h-screen gap-4 px-4">
          <AlertCircle className="w-16 h-16 text-destructive" />
          <h1 className="text-2xl font-bold text-white text-center">
            Video Not Found
          </h1>
          <p className="text-white/60 text-center">
            The video you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </VideoLayout>
    );
  }

  return (
    <VideoLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full h-screen md:h-auto md:max-h-[90vh] md:aspect-[9/16] md:max-w-md">
          <VideoCard video={video} autoPlay />
        </div>
      </div>
    </VideoLayout>
  );
}
