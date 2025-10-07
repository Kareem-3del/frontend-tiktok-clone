export interface VideoEditorProject {
  id: string;
  videoFile: File;
  videoUrl: string;
  duration: number;
  thumbnail?: string;
  clips: VideoClip[];
  textOverlays: TextOverlay[];
  stickers: Sticker[];
  audioTracks: AudioTrack[];
  filters: FilterEffect[];
  transitions: Transition[];
  settings: EditorSettings;
}

export interface VideoClip {
  id: string;
  startTime: number;
  endTime: number;
  trimStart: number;
  trimEnd: number;
  speed: number; // 0.5 = slow motion, 2 = fast forward
  volume: number;
  muted: boolean;
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  backgroundColor?: string;
  rotation: number;
  opacity: number;
  startTime: number;
  endTime: number;
  animation?: TextAnimation;
  alignment: "left" | "center" | "right";
  bold: boolean;
  italic: boolean;
  underline: boolean;
  outline: boolean;
  outlineColor?: string;
  shadow: boolean;
}

export interface TextAnimation {
  type: "fade-in" | "slide-in" | "bounce" | "typewriter" | "zoom" | "none";
  duration: number;
}

export interface Sticker {
  id: string;
  stickerUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  startTime: number;
  endTime: number;
  animation?: StickerAnimation;
}

export interface StickerAnimation {
  type: "bounce" | "spin" | "pulse" | "float" | "none";
  duration: number;
}

export interface AudioTrack {
  id: string;
  audioUrl: string;
  name: string;
  startTime: number;
  endTime: number;
  volume: number;
  fadeIn: boolean;
  fadeOut: boolean;
}

export interface FilterEffect {
  id: string;
  type: FilterType;
  intensity: number;
  startTime: number;
  endTime: number;
}

export type FilterType =
  | "none"
  | "vintage"
  | "vibrant"
  | "warm"
  | "cool"
  | "blackwhite"
  | "sepia"
  | "blur"
  | "sharpen"
  | "brightness"
  | "contrast"
  | "saturation";

export interface Transition {
  id: string;
  type: TransitionType;
  duration: number;
  position: number; // Time position in video
}

export type TransitionType =
  | "none"
  | "fade"
  | "slide-left"
  | "slide-right"
  | "slide-up"
  | "slide-down"
  | "zoom"
  | "dissolve"
  | "wipe";

export interface EditorSettings {
  resolution: "1080p" | "720p" | "480p";
  aspectRatio: "9:16" | "16:9" | "1:1" | "4:5";
  fps: 30 | 60;
  quality: "high" | "medium" | "low";
}

export interface StickerCategory {
  id: string;
  name: string;
  stickers: StickerItem[];
}

export interface StickerItem {
  id: string;
  url: string;
  thumbnail: string;
  category: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  duration: number;
  url: string;
  thumbnail?: string;
  genre: string;
  trending: boolean;
}
