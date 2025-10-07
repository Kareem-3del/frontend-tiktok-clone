"use client";

import { useState } from "react";
import { VideoClip } from "@/types/editor";
import { Button } from "@/components/ui";
import { Gauge, Zap, Turtle } from "lucide-react";

interface SpeedControlProps {
  currentSpeed: number;
  onSpeedChange: (speed: number) => void;
}

const SPEED_PRESETS = [
  { value: 0.25, label: "0.25x", icon: Turtle, description: "Super Slow" },
  { value: 0.5, label: "0.5x", icon: Turtle, description: "Slow Motion" },
  { value: 0.75, label: "0.75x", icon: Turtle, description: "Slow" },
  { value: 1, label: "1x", icon: Gauge, description: "Normal" },
  { value: 1.5, label: "1.5x", icon: Zap, description: "Fast" },
  { value: 2, label: "2x", icon: Zap, description: "Fast Forward" },
  { value: 3, label: "3x", icon: Zap, description: "Very Fast" },
];

export function SpeedControl({ currentSpeed, onSpeedChange }: SpeedControlProps) {
  const [customSpeed, setCustomSpeed] = useState(currentSpeed);

  const handlePresetClick = (speed: number) => {
    setCustomSpeed(speed);
    onSpeedChange(speed);
  };

  const handleCustomSpeedChange = (value: number) => {
    setCustomSpeed(value);
  };

  const handleApplyCustomSpeed = () => {
    onSpeedChange(customSpeed);
  };

  return (
    <div className="bg-background border rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Gauge className="h-5 w-5" />
          Speed Control
        </h3>
      </div>

      {/* Presets */}
      <div>
        <label className="text-sm font-medium mb-2 block">Quick Presets</label>
        <div className="grid grid-cols-4 gap-2">
          {SPEED_PRESETS.map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.value}
                onClick={() => handlePresetClick(preset.value)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  currentSpeed === preset.value
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Icon className="h-5 w-5 mx-auto mb-1" />
                <p className="text-sm font-medium">{preset.label}</p>
                <p className="text-xs text-muted-foreground">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Speed */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Custom Speed: {customSpeed.toFixed(2)}x
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="0.1"
            max="4"
            step="0.05"
            value={customSpeed}
            onChange={(e) => handleCustomSpeedChange(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0.1"
              max="4"
              step="0.05"
              value={customSpeed}
              onChange={(e) => handleCustomSpeedChange(Number(e.target.value))}
              className="flex-1 px-3 py-2 rounded-md border bg-background"
            />
            <Button onClick={handleApplyCustomSpeed}>Apply</Button>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 bg-muted rounded-lg">
        <p className="text-sm text-muted-foreground">
          <strong>Tip:</strong> Speed less than 1x creates slow motion effect. Speed
          greater than 1x creates time-lapse effect.
        </p>
      </div>
    </div>
  );
}
