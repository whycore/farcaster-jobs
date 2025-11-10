"use client";

import { X } from "lucide-react";

interface FilterChipsProps {
  filters: {
    remote?: boolean;
    country?: string;
    tag?: string;
    search?: string;
  };
  onRemove: (key: string) => void;
  onClearAll: () => void;
}

export function FilterChips({ filters, onRemove, onClearAll }: FilterChipsProps) {
  const activeFilters = [
    filters.search && { key: "search", label: `Search: "${filters.search}"`, value: filters.search },
    filters.remote !== undefined && {
      key: "remote",
      label: filters.remote ? "Remote" : "On-site",
      value: String(filters.remote),
    },
    filters.country && { key: "country", label: filters.country, value: filters.country },
    filters.tag && { key: "tag", label: filters.tag, value: filters.tag },
  ].filter(Boolean) as Array<{ key: string; label: string; value: string }>;

  if (activeFilters.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 px-3 sm:px-4 py-2 border-b border-farcaster-medium-gray">
      {activeFilters.map((filter) => (
        <button
          key={filter.key}
          onClick={() => onRemove(filter.key)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-farcaster-purple/20 border border-farcaster-purple/40 text-farcaster-purple-light text-xs font-medium hover:bg-farcaster-purple/30 active:bg-farcaster-purple/40 transition-all touch-manipulation"
        >
          <span>{filter.label}</span>
          <X className="w-3 h-3" />
        </button>
      ))}
      {activeFilters.length > 1 && (
        <button
          onClick={onClearAll}
          className="text-xs text-gray-400 hover:text-farcaster-purple-light transition-colors touch-manipulation px-2"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

