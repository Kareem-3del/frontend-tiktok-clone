"use client";

import { useRef, useEffect } from "react";
import { VideoClip, TextOverlay, Sticker, AudioTrack } from "@/types/editor";
import { Scissors, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface TimelineProps {
  duration: number;
  currentTime: number;
  clips: VideoClip[];
  textOverlays: TextOverlay[];
  stickers: Sticker[];
  audioTracks: AudioTrack[];
  isPlaying: boolean;
  onSeek: (time: number) => void;
  onPlayPause: () => void;
  onSplit: (time: number) => void;
}

export function Timeline({
  duration,
  currentTime,
  clips,
  textOverlays,
  stickers,
  audioTracks,
  isPlaying,
  onSeek,
  onPlayPause,
  onSplit,
}: TimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const time = percentage * duration;
    onSeek(time);
  };

  const playheadPosition = (currentTime / duration) * 100;

  return (
    <div className="bg-background border-t p-4 space-y-4">
      {/* Controls */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onPlayPause}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSplit(currentTime)}
        >
          <Scissors className="h-4 w-4 mr-2" />
          Split
        </Button>
        <div className="text-sm font-mono">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        {/* Time markers */}
        <div className="relative h-6 border-b">
          {Array.from({ length: Math.ceil(duration) + 1 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-xs text-muted-foreground"
              style={{ left: `${(i / duration) * 100}%` }}
            >
              {formatTime(i)}
            </div>
          ))}
        </div>

        {/* Video track */}
        <div
          ref={timelineRef}
          className="relative h-16 bg-secondary rounded cursor-pointer"
          onClick={handleTimelineClick}
        >
          {clips.map((clip) => (
            <div
              key={clip.id}
              className="absolute h-full bg-primary/20 border-2 border-primary rounded"
              style={{
                left: `${(clip.startTime / duration) * 100}%`,
                width: `${((clip.endTime - clip.startTime) / duration) * 100}%`,
              }}
            >
              <div className="h-full flex items-center justify-center text-xs font-medium">
                Video {clip.speed !== 1 && `(${clip.speed}x)`}
              </div>
            </div>
          ))}

          {/* Playhead */}
          <div
            ref={playheadRef}
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
            style={{ left: `${playheadPosition}%` }}
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
          </div>
        </div>

        {/* Text track */}
        {textOverlays.length > 0 && (
          <div className="relative h-12 bg-secondary/50 rounded">
            {textOverlays.map((text) => (
              <div
                key={text.id}
                className="absolute h-full bg-blue-500/30 border border-blue-500 rounded px-2 flex items-center"
                style={{
                  left: `${(text.startTime / duration) * 100}%`,
                  width: `${((text.endTime - text.startTime) / duration) * 100}%`,
                }}
              >
                <span className="text-xs truncate">{text.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Sticker track */}
        {stickers.length > 0 && (
          <div className="relative h-12 bg-secondary/50 rounded">
            {stickers.map((sticker) => (
              <div
                key={sticker.id}
                className="absolute h-full bg-purple-500/30 border border-purple-500 rounded px-2 flex items-center"
                style={{
                  left: `${(sticker.startTime / duration) * 100}%`,
                  width: `${((sticker.endTime - sticker.startTime) / duration) * 100}%`,
                }}
              >
                <span className="text-xs">Sticker</span>
              </div>
            ))}
          </div>
        )}

        {/* Audio track */}
        {audioTracks.length > 0 && (
          <div className="relative h-12 bg-secondary/50 rounded">
            {audioTracks.map((audio) => (
              <div
                key={audio.id}
                className="absolute h-full bg-green-500/30 border border-green-500 rounded px-2 flex items-center"
                style={{
                  left: `${(audio.startTime / duration) * 100}%`,
                  width: `${((audio.endTime - audio.startTime) / duration) * 100}%`,
                }}
              >
                <span className="text-xs truncate">{audio.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${mins}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
}
