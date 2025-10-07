"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { VideoEditorProject, TextOverlay, Sticker, FilterEffect, AudioTrack, VideoClip } from "@/types/editor";
import { VideoPreview } from "@/components/editor/VideoPreview";
import { Timeline } from "@/components/editor/Timeline";
import { TextEditor } from "@/components/editor/TextEditor";
import { StickerPanel } from "@/components/editor/StickerPanel";
import { FilterPanel } from "@/components/editor/FilterPanel";
import { MusicPanel } from "@/components/editor/MusicPanel";
import { SpeedControl } from "@/components/editor/SpeedControl";
import { Button } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Type,
  Sticker as StickerIcon,
  Sparkles,
  Music2,
  Gauge,
  Download,
  X,
  Undo,
  Redo,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

export default function EditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [project, setProject] = useState<VideoEditorProject | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedText, setSelectedText] = useState<TextOverlay | null>(null);
  const [activeTab, setActiveTab] = useState("text");

  // Initialize project from uploaded video
  useEffect(() => {
    const videoUrl = searchParams.get("video");
    if (videoUrl) {
      // In real app, this would come from the upload page
      const newProject: VideoEditorProject = {
        id: crypto.randomUUID(),
        videoFile: new File([], "video.mp4"),
        videoUrl: decodeURIComponent(videoUrl),
        duration: 0,
        clips: [
          {
            id: crypto.randomUUID(),
            startTime: 0,
            endTime: 0,
            trimStart: 0,
            trimEnd: 0,
            speed: 1,
            volume: 1,
            muted: false,
          },
        ],
        textOverlays: [],
        stickers: [],
        audioTracks: [],
        filters: [],
        transitions: [],
        settings: {
          resolution: "1080p",
          aspectRatio: "9:16",
          fps: 30,
          quality: "high",
        },
      };
      setProject(newProject);
    }
  }, [searchParams]);

  const handleAddText = () => {
    if (!project) return;

    const newText: TextOverlay = {
      id: crypto.randomUUID(),
      text: "New Text",
      x: 100,
      y: 100,
      width: 200,
      height: 60,
      fontSize: 32,
      fontFamily: "Arial",
      color: "#FFFFFF",
      rotation: 0,
      opacity: 1,
      startTime: currentTime,
      endTime: currentTime + 5,
      animation: { type: "fade-in", duration: 0.5 },
      alignment: "center",
      bold: false,
      italic: false,
      underline: false,
      outline: true,
      outlineColor: "#000000",
      shadow: true,
    };

    setProject({
      ...project,
      textOverlays: [...project.textOverlays, newText],
    });
    setSelectedText(newText);
    toast({ title: "Text added", description: "Click on text to edit" });
  };

  const handleUpdateText = (updatedText: TextOverlay) => {
    if (!project) return;

    setProject({
      ...project,
      textOverlays: project.textOverlays.map((t) =>
        t.id === updatedText.id ? updatedText : t
      ),
    });
    setSelectedText(updatedText);
  };

  const handleAddSticker = (stickerData: Omit<Sticker, "id" | "startTime" | "endTime">) => {
    if (!project) return;

    const newSticker: Sticker = {
      ...stickerData,
      id: crypto.randomUUID(),
      startTime: currentTime,
      endTime: currentTime + 3,
    };

    setProject({
      ...project,
      stickers: [...project.stickers, newSticker],
    });
    toast({ title: "Sticker added" });
  };

  const handleApplyFilter = (filter: FilterEffect) => {
    if (!project) return;

    const updatedFilter = {
      ...filter,
      startTime: 0,
      endTime: duration,
    };

    setProject({
      ...project,
      filters: [updatedFilter],
    });
    toast({ title: "Filter applied" });
  };

  const handleRemoveFilter = () => {
    if (!project) return;

    setProject({
      ...project,
      filters: [],
    });
    toast({ title: "Filter removed" });
  };

  const handleAddMusic = (track: Omit<AudioTrack, "id">) => {
    if (!project) return;

    const newTrack: AudioTrack = {
      ...track,
      id: crypto.randomUUID(),
    };

    setProject({
      ...project,
      audioTracks: [...project.audioTracks, newTrack],
    });
    toast({ title: "Music added" });
  };

  const handleSpeedChange = (speed: number) => {
    if (!project) return;

    setProject({
      ...project,
      clips: project.clips.map((clip) => ({ ...clip, speed })),
    });
    toast({ title: `Speed changed to ${speed}x` });
  };

  const handleSplit = (time: number) => {
    if (!project) return;

    const clipToSplit = project.clips.find(
      (c) => time >= c.startTime && time <= c.endTime
    );

    if (!clipToSplit) return;

    const newClips = project.clips.filter((c) => c.id !== clipToSplit.id);
    const clip1: VideoClip = {
      ...clipToSplit,
      id: crypto.randomUUID(),
      endTime: time,
    };
    const clip2: VideoClip = {
      ...clipToSplit,
      id: crypto.randomUUID(),
      startTime: time,
    };

    setProject({
      ...project,
      clips: [...newClips, clip1, clip2].sort((a, b) => a.startTime - b.startTime),
    });
    toast({ title: "Clip split" });
  };

  const handleExport = async () => {
    if (!project) return;

    toast({
      title: "Exporting video...",
      description: "This may take a few moments",
    });

    // In real app, this would trigger server-side rendering
    setTimeout(() => {
      toast({
        title: "Export complete!",
        description: "Your video is ready to share",
      });
    }, 3000);
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">No video loaded</p>
          <Button onClick={() => router.push("/upload")}>Upload Video</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <X className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Video Editor</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Undo className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Redo className="h-5 w-5" />
          </Button>
          <Button onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Preview Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 bg-black relative">
            <VideoPreview
              project={project}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onTimeUpdate={setCurrentTime}
              onDurationChange={setDuration}
            />
          </div>

          {/* Timeline */}
          <Timeline
            duration={duration}
            currentTime={currentTime}
            clips={project.clips}
            textOverlays={project.textOverlays}
            stickers={project.stickers}
            audioTracks={project.audioTracks}
            isPlaying={isPlaying}
            onSeek={setCurrentTime}
            onPlayPause={() => setIsPlaying(!isPlaying)}
            onSplit={handleSplit}
          />
        </div>

        {/* Tools Panel */}
        <div className="w-96 border-l overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-5 shrink-0">
              <TabsTrigger value="text" className="flex flex-col gap-1">
                <Type className="h-5 w-5" />
                <span className="text-xs">Text</span>
              </TabsTrigger>
              <TabsTrigger value="stickers" className="flex flex-col gap-1">
                <StickerIcon className="h-5 w-5" />
                <span className="text-xs">Stickers</span>
              </TabsTrigger>
              <TabsTrigger value="filters" className="flex flex-col gap-1">
                <Sparkles className="h-5 w-5" />
                <span className="text-xs">Filters</span>
              </TabsTrigger>
              <TabsTrigger value="music" className="flex flex-col gap-1">
                <Music2 className="h-5 w-5" />
                <span className="text-xs">Music</span>
              </TabsTrigger>
              <TabsTrigger value="speed" className="flex flex-col gap-1">
                <Gauge className="h-5 w-5" />
                <span className="text-xs">Speed</span>
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto">
              <TabsContent value="text" className="p-4 space-y-4">
                <Button onClick={handleAddText} className="w-full">
                  <Type className="h-4 w-4 mr-2" />
                  Add Text
                </Button>

                {selectedText && (
                  <TextEditor
                    text={selectedText}
                    onUpdate={handleUpdateText}
                    onClose={() => setSelectedText(null)}
                  />
                )}

                {project.textOverlays.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Text Layers</h4>
                    {project.textOverlays.map((text) => (
                      <button
                        key={text.id}
                        onClick={() => setSelectedText(text)}
                        className={`w-full p-3 rounded-lg border text-left transition-colors ${
                          selectedText?.id === text.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:bg-secondary"
                        }`}
                      >
                        <p className="font-medium truncate">{text.text}</p>
                        <p className="text-xs text-muted-foreground">
                          {text.startTime.toFixed(1)}s - {text.endTime.toFixed(1)}s
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="stickers" className="h-full">
                <StickerPanel onAddSticker={handleAddSticker} />
              </TabsContent>

              <TabsContent value="filters" className="p-4">
                <FilterPanel
                  currentFilter={project.filters[0]}
                  onApplyFilter={handleApplyFilter}
                  onRemoveFilter={handleRemoveFilter}
                />
              </TabsContent>

              <TabsContent value="music" className="h-full">
                <MusicPanel onAddMusic={handleAddMusic} />
              </TabsContent>

              <TabsContent value="speed" className="p-4">
                <SpeedControl
                  currentSpeed={project.clips[0]?.speed || 1}
                  onSpeedChange={handleSpeedChange}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
