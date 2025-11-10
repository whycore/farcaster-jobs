"use client";

import { Search, Filter } from "lucide-react";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onOpenFilters: () => void;
  activeFiltersCount: number;
}

export function FilterBar({
  search,
  onSearchChange,
  onOpenFilters,
  activeFiltersCount,
}: FilterBarProps) {
  return (
    <div className="w-full border-b border-farcaster-medium-gray -mt-px">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search jobs, companies, tags..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-4 py-3 sm:py-2.5 bg-farcaster-dark-gray/80 backdrop-blur-sm border border-farcaster-medium-gray rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-farcaster-purple focus:ring-2 focus:ring-farcaster-purple/30 text-base sm:text-sm touch-manipulation transition-all shadow-sm"
            />
          </div>
          
          <button
            onClick={onOpenFilters}
            className={`relative px-4 py-3 sm:py-2.5 rounded-xl font-medium transition-all text-sm sm:text-base touch-manipulation min-h-[44px] sm:min-h-0 flex items-center gap-2 ${
              activeFiltersCount > 0
                ? "bg-farcaster-purple text-white shadow-lg shadow-farcaster-purple/30"
                : "bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 active:border-farcaster-purple"
            }`}
          >
            <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Filters</span>
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-farcaster-purple-light text-white text-xs font-bold flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

