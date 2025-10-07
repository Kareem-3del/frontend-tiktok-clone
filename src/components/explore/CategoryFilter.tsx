"use client";

import { Category } from "@/lib/api/services/explore";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Music,
  Laugh,
  Dumbbell,
  GraduationCap,
  Utensils,
  Gamepad2,
  Palette,
  Heart,
  Briefcase,
} from "lucide-react";

interface CategoryFilterProps {
  categories: Category[];
  activeCategory: string | null;
  onCategoryChange: (categorySlug: string | null) => void;
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  all: Sparkles,
  music: Music,
  comedy: Laugh,
  sports: Dumbbell,
  education: GraduationCap,
  food: Utensils,
  gaming: Gamepad2,
  art: Palette,
  lifestyle: Heart,
  business: Briefcase,
};

export function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const allCategory = {
    id: "all",
    name: "All",
    slug: "all",
    videosCount: 0,
  };

  const allCategories = [allCategory, ...categories];

  return (
    <div className="relative">
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {allCategories.map((category) => {
          const Icon = categoryIcons[category.slug] || Sparkles;
          const isActive = activeCategory === null
            ? category.slug === "all"
            : activeCategory === category.slug;

          return (
            <button
              key={category.id}
              onClick={() =>
                onCategoryChange(category.slug === "all" ? null : category.slug)
              }
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all transform hover:scale-105",
                "font-medium text-sm shadow-tiktok",
                isActive
                  ? "tiktok-button tiktok-glow"
                  : "bg-background hover:bg-accent border border-border"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive && "drop-shadow-sm")} />
              <span>{category.name}</span>
              {category.videosCount > 0 && (
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-semibold",
                    isActive ? "bg-white/20" : "bg-muted"
                  )}
                >
                  {formatCount(category.videosCount)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function formatCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}
