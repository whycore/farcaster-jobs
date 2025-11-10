"use client";

import { ArrowUpDown, Calendar, DollarSign, TrendingUp } from "lucide-react";

export type SortOption = "newest" | "oldest" | "salary-high" | "salary-low";

interface SortOptionsProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function SortOptions({ currentSort, onSortChange }: SortOptionsProps) {
  const options: Array<{ value: SortOption; label: string; icon: typeof Calendar }> = [
    { value: "newest", label: "Newest", icon: Calendar },
    { value: "oldest", label: "Oldest", icon: Calendar },
    { value: "salary-high", label: "Salary: High", icon: DollarSign },
    { value: "salary-low", label: "Salary: Low", icon: DollarSign },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <div className="flex items-center gap-1.5 text-xs text-gray-400 flex-shrink-0">
        <ArrowUpDown className="w-4 h-4" />
        <span className="hidden sm:inline">Sort:</span>
      </div>
      {options.map((option) => {
        const Icon = option.icon;
        const isActive = currentSort === option.value;
        return (
          <button
            key={option.value}
            onClick={() => onSortChange(option.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all touch-manipulation whitespace-nowrap flex items-center gap-1.5 ${
              isActive
                ? "bg-farcaster-purple text-white"
                : "bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

