"use client";

import { useState } from "react";
import { Sticker, StickerCategory } from "@/types/editor";
import { Button } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Smile, Heart, Star, Sparkles, Flame, Music2, Search } from "lucide-react";

interface StickerPanelProps {
  onAddSticker: (sticker: Omit<Sticker, "id" | "startTime" | "endTime">) => void;
}

const STICKER_CATEGORIES: StickerCategory[] = [
  {
    id: "emoji",
    name: "Emoji",
    stickers: [
      { id: "1", url: "😀", thumbnail: "😀", category: "emoji" },
      { id: "2", url: "😂", thumbnail: "😂", category: "emoji" },
      { id: "3", url: "😍", thumbnail: "😍", category: "emoji" },
      { id: "4", url: "🔥", thumbnail: "🔥", category: "emoji" },
      { id: "5", url: "💯", thumbnail: "💯", category: "emoji" },
      { id: "6", url: "❤️", thumbnail: "❤️", category: "emoji" },
      { id: "7", url: "✨", thumbnail: "✨", category: "emoji" },
      { id: "8", url: "🎵", thumbnail: "🎵", category: "emoji" },
      { id: "9", url: "👍", thumbnail: "👍", category: "emoji" },
      { id: "10", url: "🎉", thumbnail: "🎉", category: "emoji" },
      { id: "11", url: "💪", thumbnail: "💪", category: "emoji" },
      { id: "12", url: "🙏", thumbnail: "🙏", category: "emoji" },
    ],
  },
  {
    id: "hearts",
    name: "Hearts",
    stickers: [
      { id: "h1", url: "❤️", thumbnail: "❤️", category: "hearts" },
      { id: "h2", url: "💙", thumbnail: "💙", category: "hearts" },
      { id: "h3", url: "💚", thumbnail: "💚", category: "hearts" },
      { id: "h4", url: "💛", thumbnail: "💛", category: "hearts" },
      { id: "h5", url: "🧡", thumbnail: "🧡", category: "hearts" },
      { id: "h6", url: "💜", thumbnail: "💜", category: "hearts" },
      { id: "h7", url: "💗", thumbnail: "💗", category: "hearts" },
      { id: "h8", url: "💖", thumbnail: "💖", category: "hearts" },
    ],
  },
  {
    id: "sparkles",
    name: "Sparkles",
    stickers: [
      { id: "s1", url: "✨", thumbnail: "✨", category: "sparkles" },
      { id: "s2", url: "⭐", thumbnail: "⭐", category: "sparkles" },
      { id: "s3", url: "🌟", thumbnail: "🌟", category: "sparkles" },
      { id: "s4", url: "💫", thumbnail: "💫", category: "sparkles" },
      { id: "s5", url: "🌠", thumbnail: "🌠", category: "sparkles" },
      { id: "s6", url: "⚡", thumbnail: "⚡", category: "sparkles" },
    ],
  },
  {
    id: "music",
    name: "Music",
    stickers: [
      { id: "m1", url: "🎵", thumbnail: "🎵", category: "music" },
      { id: "m2", url: "🎶", thumbnail: "🎶", category: "music" },
      { id: "m3", url: "🎤", thumbnail: "🎤", category: "music" },
      { id: "m4", url: "🎧", thumbnail: "🎧", category: "music" },
      { id: "m5", url: "🎸", thumbnail: "🎸", category: "music" },
      { id: "m6", url: "🎹", thumbnail: "🎹", category: "music" },
    ],
  },
];

const ANIMATIONS = [
  { type: "none" as const, label: "None" },
  { type: "bounce" as const, label: "Bounce" },
  { type: "spin" as const, label: "Spin" },
  { type: "pulse" as const, label: "Pulse" },
  { type: "float" as const, label: "Float" },
];

export function StickerPanel({ onAddSticker }: StickerPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAnimation, setSelectedAnimation] = useState<typeof ANIMATIONS[number]["type"]>("bounce");

  const handleStickerClick = (stickerUrl: string) => {
    onAddSticker({
      stickerUrl,
      x: 50,
      y: 50,
      width: 100,
      height: 100,
      rotation: 0,
      opacity: 1,
      animation: selectedAnimation !== "none" ? {
        type: selectedAnimation,
        duration: 1,
      } : undefined,
    });
  };

  const filteredCategories = STICKER_CATEGORIES.map((category) => ({
    ...category,
    stickers: category.stickers.filter((sticker) =>
      sticker.url.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((category) => category.stickers.length > 0);

  return (
    <div className="bg-background border rounded-lg p-4 space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Stickers</h3>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search stickers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-md border bg-background"
        />
      </div>

      {/* Animation Selection */}
      <div>
        <label className="text-sm font-medium mb-2 block">Animation</label>
        <div className="flex gap-2 flex-wrap">
          {ANIMATIONS.map((anim) => (
            <Button
              key={anim.type}
              variant={selectedAnimation === anim.type ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedAnimation(anim.type)}
            >
              {anim.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <Tabs defaultValue={filteredCategories[0]?.id || "emoji"} className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start overflow-x-auto">
          {filteredCategories.map((category) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {filteredCategories.map((category) => (
          <TabsContent
            key={category.id}
            value={category.id}
            className="flex-1 overflow-y-auto"
          >
            <div className="grid grid-cols-4 gap-2">
              {category.stickers.map((sticker) => (
                <button
                  key={sticker.id}
                  onClick={() => handleStickerClick(sticker.url)}
                  className="aspect-square flex items-center justify-center text-4xl hover:bg-secondary rounded-lg transition-colors"
                >
                  {sticker.thumbnail}
                </button>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
