"use client";

import { useState } from "react";
import { TextOverlay, TextAnimation } from "@/types/editor";
import { Button, Input } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Type,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
} from "lucide-react";

interface TextEditorProps {
  text: TextOverlay | null;
  onUpdate: (text: TextOverlay) => void;
  onClose: () => void;
}

const FONT_FAMILIES = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Georgia",
  "Courier New",
  "Verdana",
  "Comic Sans MS",
  "Impact",
  "Brush Script MT",
];

const TEXT_ANIMATIONS: { type: TextAnimation["type"]; label: string }[] = [
  { type: "none", label: "None" },
  { type: "fade-in", label: "Fade In" },
  { type: "slide-in", label: "Slide In" },
  { type: "bounce", label: "Bounce" },
  { type: "typewriter", label: "Typewriter" },
  { type: "zoom", label: "Zoom" },
];

const PRESET_COLORS = [
  "#FFFFFF", "#000000", "#FF0000", "#00FF00", "#0000FF",
  "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080",
];

export function TextEditor({ text, onUpdate, onClose }: TextEditorProps) {
  if (!text) return null;

  const [localText, setLocalText] = useState(text);

  const handleChange = (updates: Partial<TextOverlay>) => {
    const updated = { ...localText, ...updates };
    setLocalText(updated);
    onUpdate(updated);
  };

  return (
    <div className="bg-background border rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Type className="h-5 w-5" />
          Text Editor
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Done
        </Button>
      </div>

      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="text">Text</TabsTrigger>
          <TabsTrigger value="style">Style</TabsTrigger>
          <TabsTrigger value="animation">Animation</TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Text Content</label>
            <Input
              value={localText.text}
              onChange={(e) => handleChange({ text: e.target.value })}
              placeholder="Enter text..."
              className="w-full"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Font Family</label>
            <select
              value={localText.fontFamily}
              onChange={(e) => handleChange({ fontFamily: e.target.value })}
              className="w-full px-3 py-2 rounded-md border bg-background"
            >
              {FONT_FAMILIES.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Font Size: {localText.fontSize}px
            </label>
            <input
              type="range"
              min="12"
              max="120"
              value={localText.fontSize}
              onChange={(e) => handleChange({ fontSize: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant={localText.alignment === "left" ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ alignment: "left" })}
            >
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button
              variant={localText.alignment === "center" ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ alignment: "center" })}
            >
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button
              variant={localText.alignment === "right" ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ alignment: "right" })}
            >
              <AlignRight className="h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="style" className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Text Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => handleChange({ color })}
                  className="w-8 h-8 rounded border-2"
                  style={{
                    backgroundColor: color,
                    borderColor: localText.color === color ? "#000" : "transparent",
                  }}
                />
              ))}
              <input
                type="color"
                value={localText.color}
                onChange={(e) => handleChange({ color: e.target.value })}
                className="w-8 h-8 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant={localText.bold ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ bold: !localText.bold })}
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant={localText.italic ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ italic: !localText.italic })}
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Button
              variant={localText.underline ? "default" : "outline"}
              size="icon"
              onClick={() => handleChange({ underline: !localText.underline })}
            >
              <Underline className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="outline"
              checked={localText.outline}
              onChange={(e) => handleChange({ outline: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="outline" className="text-sm font-medium">
              Text Outline
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="shadow"
              checked={localText.shadow}
              onChange={(e) => handleChange({ shadow: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="shadow" className="text-sm font-medium">
              Drop Shadow
            </label>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Opacity: {Math.round(localText.opacity * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={localText.opacity}
              onChange={(e) => handleChange({ opacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Rotation: {localText.rotation}°
            </label>
            <input
              type="range"
              min="0"
              max="360"
              value={localText.rotation}
              onChange={(e) => handleChange({ rotation: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </TabsContent>

        <TabsContent value="animation" className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Animation Style
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TEXT_ANIMATIONS.map((anim) => (
                <Button
                  key={anim.type}
                  variant={
                    localText.animation?.type === anim.type ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() =>
                    handleChange({
                      animation: { type: anim.type, duration: 0.5 },
                    })
                  }
                >
                  {anim.label}
                </Button>
              ))}
            </div>
          </div>

          {localText.animation && localText.animation.type !== "none" && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                Duration: {localText.animation.duration.toFixed(1)}s
              </label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={localText.animation.duration}
                onChange={(e) =>
                  handleChange({
                    animation: {
                      ...localText.animation!,
                      duration: Number(e.target.value),
                    },
                  })
                }
                className="w-full"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Start Time: {localText.startTime.toFixed(2)}s
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={localText.startTime}
                onChange={(e) => handleChange({ startTime: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-md border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                End Time: {localText.endTime.toFixed(2)}s
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={localText.endTime}
                onChange={(e) => handleChange({ endTime: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-md border bg-background"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
