"use client";

import { useRef, useEffect, useState } from "react";
import { VideoEditorProject, TextOverlay, Sticker, FilterEffect } from "@/types/editor";
import { VideoEditorEngine } from "@/lib/utils/videoEditor";

interface VideoPreviewProps {
  project: VideoEditorProject;
  currentTime: number;
  isPlaying: boolean;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
}

export function VideoPreview({
  project,
  currentTime,
  isPlaying,
  onTimeUpdate,
  onDurationChange,
}: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<VideoEditorEngine | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (videoRef.current && canvasRef.current) {
      engineRef.current = new VideoEditorEngine(videoRef.current, canvasRef.current);
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  const renderFrame = () => {
    if (!videoRef.current || !engineRef.current) return;

    const time = videoRef.current.currentTime;
    engineRef.current.renderFrame(
      time,
      project.textOverlays,
      project.stickers,
      project.filters
    );

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(renderFrame);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      renderFrame();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, project.textOverlays, project.stickers, project.filters]);

  const handleLoadedMetadata = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      canvasRef.current.width = video.videoWidth;
      canvasRef.current.height = video.videoHeight;
      onDurationChange(video.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
    }
  };

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      <video
        ref={videoRef}
        src={project.videoUrl}
        className="hidden"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        playsInline
      />
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full object-contain"
      />
    </div>
  );
}
