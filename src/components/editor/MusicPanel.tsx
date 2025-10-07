"use client";

import { useState } from "react";
import { MusicTrack, AudioTrack } from "@/types/editor";
import { Button, Input } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music2, Search, TrendingUp, Play, Plus, Volume2 } from "lucide-react";

interface MusicPanelProps {
  onAddMusic: (track: Omit<AudioTrack, "id">) => void;
}

const TRENDING_MUSIC: MusicTrack[] = [
  {
    id: "1",
    title: "Summer Vibes",
    artist: "DJ Sunny",
    duration: 180,
    url: "/music/summer-vibes.mp3",
    genre: "Electronic",
    trending: true,
  },
  {
    id: "2",
    title: "Lo-Fi Chill",
    artist: "Beat Maker",
    duration: 240,
    url: "/music/lofi-chill.mp3",
    genre: "Lo-Fi",
    trending: true,
  },
  {
    id: "3",
    title: "Epic Motivation",
    artist: "Rise Up",
    duration: 200,
    url: "/music/epic-motivation.mp3",
    genre: "Cinematic",
    trending: true,
  },
  {
    id: "4",
    title: "Happy Pop",
    artist: "PopStar",
    duration: 160,
    url: "/music/happy-pop.mp3",
    genre: "Pop",
    trending: true,
  },
  {
    id: "5",
    title: "Calm Piano",
    artist: "Pianist",
    duration: 220,
    url: "/music/calm-piano.mp3",
    genre: "Classical",
    trending: false,
  },
];

const GENRES = ["All", "Electronic", "Lo-Fi", "Pop", "Hip-Hop", "Rock", "Classical", "Cinematic"];

export function MusicPanel({ onAddMusic }: MusicPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [volume, setVolume] = useState(0.7);

  const filteredMusic = TRENDING_MUSIC.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === "All" || track.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const handleAddTrack = (track: MusicTrack) => {
    onAddMusic({
      audioUrl: track.url,
      name: `${track.title} - ${track.artist}`,
      startTime: 0,
      endTime: track.duration,
      volume,
      fadeIn: true,
      fadeOut: true,
    });
  };

  return (
    <div className="bg-background border rounded-lg p-4 space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Music2 className="h-5 w-5" />
          Music & Audio
        </h3>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search music..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Volume Control */}
      <div>
        <label className="text-sm font-medium mb-2 flex items-center gap-2">
          <Volume2 className="h-4 w-4" />
          Default Volume: {Math.round(volume * 100)}%
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="trending" className="flex-1 flex flex-col">
        <TabsList>
          <TabsTrigger value="trending">
            <TrendingUp className="h-4 w-4 mr-2" />
            Trending
          </TabsTrigger>
          <TabsTrigger value="browse">Browse</TabsTrigger>
        </TabsList>

        <TabsContent value="trending" className="flex-1 overflow-y-auto space-y-2">
          {filteredMusic
            .filter((track) => track.trending)
            .map((track) => (
              <MusicTrackItem
                key={track.id}
                track={track}
                onAdd={() => handleAddTrack(track)}
              />
            ))}
        </TabsContent>

        <TabsContent value="browse" className="flex-1 overflow-y-auto">
          {/* Genre Filter */}
          <div className="mb-4">
            <div className="flex gap-2 flex-wrap">
              {GENRES.map((genre) => (
                <Button
                  key={genre}
                  variant={selectedGenre === genre ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </Button>
              ))}
            </div>
          </div>

          {/* Music List */}
          <div className="space-y-2">
            {filteredMusic.map((track) => (
              <MusicTrackItem
                key={track.id}
                track={track}
                onAdd={() => handleAddTrack(track)}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface MusicTrackItemProps {
  track: MusicTrack;
  onAdd: () => void;
}

function MusicTrackItem({ track, onAdd }: MusicTrackItemProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-secondary transition-colors">
      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center">
        <Music2 className="h-6 w-6 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{track.title}</p>
        <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-muted-foreground">{track.genre}</span>
          <span className="text-xs text-muted-foreground">
            {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, "0")}
          </span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          <Play className="h-4 w-4" />
        </Button>
        <Button size="icon" onClick={onAdd}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
