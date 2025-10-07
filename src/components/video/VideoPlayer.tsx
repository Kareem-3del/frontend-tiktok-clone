"use client";

import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Pause, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  muted?: boolean;
  loop?: boolean;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number) => void;
  className?: string;
  isActive?: boolean;
}

export interface VideoPlayerRef {
  play: () => Promise<void>;
  pause: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
}

export const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(
  ({
    src,
    poster,
    muted = false,
    loop = true,
    onEnded,
    onTimeUpdate,
    className,
    isActive = false,
  }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(muted);
    const [progress, setProgress] = useState(0);
    const [buffered, setBuffered] = useState(0);
    const [showPauseIcon, setShowPauseIcon] = useState(false);
    const [isControlsVisible, setIsControlsVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [canPlay, setCanPlay] = useState(false);
    const [showUnmuteDialog, setShowUnmuteDialog] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const hideControlsTimeoutRef = useRef<NodeJS.Timeout>();
    const preloadStartedRef = useRef(false);

    // Format time as MM:SS
    const formatTime = (seconds: number): string => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Expose video controls to parent
    useImperativeHandle(ref, () => ({
      play: async () => {
        if (videoRef.current) {
          try {
            await videoRef.current.play();
          } catch (error) {
            console.error('Error playing video:', error);
          }
        }
      },
      pause: () => {
        if (videoRef.current) {
          videoRef.current.pause();
        }
      },
      getCurrentTime: () => videoRef.current?.currentTime ?? 0,
      getDuration: () => videoRef.current?.duration ?? 0,
    }));

    // Auto-play when active
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      if (isActive) {
        video.play().catch(console.error);
      } else {
        video.pause();
      }
    }, [isActive]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      const handleLoadStart = () => setIsLoading(true);
      const handleLoadedData = () => {
        setIsLoading(false);
        setCanPlay(true);
        if (video.duration) {
          setDuration(video.duration);
        }
      };

      const handleWaiting = () => setIsLoading(true);
      const handleCanPlay = () => {
        setIsLoading(false);
        setCanPlay(true);
      };

      const handleTimeUpdate = () => {
        if (video.duration) {
          setProgress((video.currentTime / video.duration) * 100);
          setCurrentTime(video.currentTime);
          if (!duration) {
            setDuration(video.duration);
          }
        }
        if (onTimeUpdate) {
          onTimeUpdate(video.currentTime);
        }
      };

      const handleProgress = () => {
        if (video.buffered.length > 0 && video.duration) {
          const bufferedEnd = video.buffered.end(video.buffered.length - 1);
          const bufferedPercent = (bufferedEnd / video.duration) * 100;
          setBuffered(bufferedPercent);

          if (bufferedPercent > 0 && isLoading) {
            setLoadingProgress(bufferedPercent);
          }
        }
      };

      const handleEnded = () => {
        if (onEnded) {
          onEnded();
        }
      };

      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);
      video.addEventListener("loadstart", handleLoadStart);
      video.addEventListener("loadeddata", handleLoadedData);
      video.addEventListener("waiting", handleWaiting);
      video.addEventListener("canplay", handleCanPlay);
      video.addEventListener("timeupdate", handleTimeUpdate);
      video.addEventListener("progress", handleProgress);
      video.addEventListener("ended", handleEnded);

      return () => {
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
        video.removeEventListener("loadstart", handleLoadStart);
        video.removeEventListener("loadeddata", handleLoadedData);
        video.removeEventListener("waiting", handleWaiting);
        video.removeEventListener("canplay", handleCanPlay);
        video.removeEventListener("timeupdate", handleTimeUpdate);
        video.removeEventListener("progress", handleProgress);
        video.removeEventListener("ended", handleEnded);
      };
    }, [onEnded, onTimeUpdate]);

    const togglePlay = () => {
      const video = videoRef.current;
      if (!video) return;

      if (isPlaying) {
        video.pause();
        setShowPauseIcon(true);
        setTimeout(() => setShowPauseIcon(false), 500);
      } else {
        video.play().catch(console.error);
      }

      showControlsTemporarily();
    };

    const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation();
      const video = videoRef.current;
      if (!video) return;

      // If trying to unmute, show permission dialog first
      if (isMuted) {
        setShowUnmuteDialog(true);
      } else {
        // Muting doesn't need permission
        video.muted = true;
        setIsMuted(true);
      }
      showControlsTemporarily();
    };

    const handleUnmuteConfirm = () => {
      const video = videoRef.current;
      if (!video) return;

      video.muted = false;
      setIsMuted(false);
      setShowUnmuteDialog(false);
      showControlsTemporarily();
    };

    const handleUnmuteCancel = () => {
      setShowUnmuteDialog(false);
      showControlsTemporarily();
    };

    const showControlsTemporarily = () => {
      setIsControlsVisible(true);

      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }

      hideControlsTimeoutRef.current = setTimeout(() => {
        setIsControlsVisible(false);
      }, 2000);
    };

    const handleVideoClick = () => {
      togglePlay();
    };

    const handleVideoTouch = () => {
      if (isControlsVisible) {
        togglePlay();
      } else {
        showControlsTemporarily();
      }
    };

    return (
      <div className={cn("relative w-full h-full bg-black", className)}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={isMuted}
          loop={loop}
          playsInline
          preload="metadata"
          controls
          controlsList="nodownload"
          disablePictureInPicture={false}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            isLoading && !canPlay ? "opacity-0" : "opacity-100"
          )}
          onClick={handleVideoClick}
          onTouchEnd={handleVideoTouch}
        />

        {/* Audio Permission Dialog */}
        {showUnmuteDialog && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
            <div className="bg-white rounded-2xl p-6 mx-4 max-w-sm shadow-2xl transform animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full">
                <Volume2 className="w-8 h-8 text-white" />
              </div>

              <h3 className="text-xl font-bold text-center mb-2 text-gray-900">
                Enable Sound?
              </h3>

              <p className="text-center text-gray-600 mb-6">
                Allow audio to play with videos for the best experience
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleUnmuteCancel}
                  className="flex-1 px-4 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all duration-200 active:scale-95"
                >
                  Not Now
                </button>
                <button
                  onClick={handleUnmuteConfirm}
                  className="flex-1 px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 transition-all duration-200 active:scale-95 shadow-lg"
                >
                  Enable Sound
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading Spinner with Progress */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 z-20">
            <div className="relative mb-4">
              <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            </div>
            {loadingProgress > 0 && loadingProgress < 100 && (
              <div className="w-48 bg-white/20 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-white h-full transition-all duration-300 rounded-full"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Pause Icon Animation (TikTok-style) */}
        {showPauseIcon && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="bg-black/40 rounded-full p-6 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
              <Pause className="w-16 h-16 text-white fill-white" />
            </div>
          </div>
        )}

        {/* Progress Bar - Always Visible */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-10">
          {/* Buffered Progress */}
          <div
            className="absolute h-full bg-white/30 transition-all duration-300"
            style={{ width: `${buffered}%` }}
          />
          {/* Playback Progress */}
          <div
            className="absolute h-full bg-white transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Video Duration Display */}
        {duration > 0 && (
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 backdrop-blur-sm rounded text-white text-xs font-medium z-10">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
        )}

        {/* Controls Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/30 transition-opacity duration-300 pointer-events-none",
            isControlsVisible ? "opacity-100" : "opacity-0"
          )}
        >
          {/* Volume Control */}
          <button
            onClick={toggleMute}
            className="absolute top-4 right-4 p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all duration-200 pointer-events-auto transform hover:scale-110 active:scale-95"
          >
            {isMuted ? (
              <VolumeX className="w-6 h-6 text-white" />
            ) : (
              <Volume2 className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Pause Button (Only shown when playing) */}
          {isPlaying && (
            <button
              onClick={togglePlay}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all duration-200 pointer-events-auto transform hover:scale-110 active:scale-95"
            >
              <Pause className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

VideoPlayer.displayName = "VideoPlayer";
