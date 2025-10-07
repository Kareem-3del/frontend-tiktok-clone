"use client";

import { useState } from "react";
import { FilterEffect, FilterType } from "@/types/editor";
import { Button } from "@/components/ui";
import { Sparkles } from "lucide-react";

interface FilterPanelProps {
  currentFilter?: FilterEffect;
  onApplyFilter: (filter: FilterEffect) => void;
  onRemoveFilter: () => void;
}

const FILTERS: { type: FilterType; label: string; description: string }[] = [
  { type: "none", label: "None", description: "No filter" },
  { type: "vintage", label: "Vintage", description: "Classic film look" },
  { type: "vibrant", label: "Vibrant", description: "Boost colors" },
  { type: "warm", label: "Warm", description: "Warm tones" },
  { type: "cool", label: "Cool", description: "Cool tones" },
  { type: "blackwhite", label: "B&W", description: "Black and white" },
  { type: "sepia", label: "Sepia", description: "Old photo look" },
  { type: "blur", label: "Blur", description: "Soft blur" },
  { type: "sharpen", label: "Sharpen", description: "Enhance details" },
  { type: "brightness", label: "Brightness", description: "Adjust brightness" },
  { type: "contrast", label: "Contrast", description: "Adjust contrast" },
  { type: "saturation", label: "Saturation", description: "Adjust saturation" },
];

export function FilterPanel({
  currentFilter,
  onApplyFilter,
  onRemoveFilter,
}: FilterPanelProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>(
    currentFilter?.type || "none"
  );
  const [intensity, setIntensity] = useState(currentFilter?.intensity || 1);

  const handleApply = () => {
    if (selectedFilter === "none") {
      onRemoveFilter();
      return;
    }

    onApplyFilter({
      id: crypto.randomUUID(),
      type: selectedFilter,
      intensity,
      startTime: 0,
      endTime: 999, // Will be set to actual duration
    });
  };

  return (
    <div className="bg-background border rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Filters & Effects
        </h3>
      </div>

      {/* Filter Grid */}
      <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto">
        {FILTERS.map((filter) => (
          <button
            key={filter.type}
            onClick={() => setSelectedFilter(filter.type)}
            className={`p-3 rounded-lg border-2 transition-all hover:scale-105 ${
              selectedFilter === filter.type
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50"
            }`}
          >
            <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded mb-2" />
            <p className="text-sm font-medium">{filter.label}</p>
            <p className="text-xs text-muted-foreground">{filter.description}</p>
          </button>
        ))}
      </div>

      {/* Intensity Slider */}
      {selectedFilter !== "none" && (
        <div>
          <label className="text-sm font-medium mb-2 block">
            Intensity: {Math.round(intensity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full"
          />
        </div>
      )}

      {/* Apply Button */}
      <div className="flex gap-2">
        <Button onClick={handleApply} className="flex-1">
          Apply Filter
        </Button>
        {currentFilter && (
          <Button variant="outline" onClick={onRemoveFilter}>
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
