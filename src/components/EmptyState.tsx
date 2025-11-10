"use client";

import { Search, Filter, Briefcase } from "lucide-react";

interface EmptyStateProps {
  type?: "no-jobs" | "no-results" | "no-bookmarks";
  onClearFilters?: () => void;
}

export function EmptyState({ type = "no-results", onClearFilters }: EmptyStateProps) {
  const configs = {
    "no-jobs": {
      icon: Briefcase,
      title: "No jobs available",
      message: "Check back later for new opportunities",
      showAction: false,
    },
    "no-results": {
      icon: Search,
      title: "No jobs found",
      message: "Try adjusting your filters or search terms",
      showAction: true,
      actionLabel: "Clear Filters",
    },
    "no-bookmarks": {
      icon: Briefcase,
      title: "No bookmarks yet",
      message: "Start bookmarking jobs to save them here",
      showAction: false,
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className="text-center py-12 sm:py-16">
      <div className="p-4 rounded-full bg-farcaster-purple/10 border border-farcaster-purple/20 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
        <Icon className="w-10 h-10 text-farcaster-purple-light" />
      </div>
      <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">{config.title}</h3>
      <p className="text-gray-400 text-sm sm:text-base mb-6 max-w-md mx-auto">
        {config.message}
      </p>
      {config.showAction && onClearFilters && (
        <button
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-farcaster-purple text-white hover:bg-farcaster-purple-dark transition-colors touch-manipulation"
        >
          <Filter className="w-5 h-5" />
          Clear All Filters
        </button>
      )}
    </div>
  );
}

