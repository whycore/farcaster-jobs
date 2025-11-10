"use client";

import { useState, useEffect, useMemo } from "react";
import { X, MapPin, Tag as TagIcon, Radio } from "lucide-react";
import { Web3Job } from "@/lib/jobs";

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: Web3Job[];
  currentFilters: {
    remote?: boolean;
    country?: string;
    tag?: string;
  };
  onFilterApply: (filters: {
    remote?: boolean;
    country?: string;
    tag?: string;
  }) => void;
}

export function FilterDrawer({
  isOpen,
  onClose,
  jobs,
  currentFilters,
  onFilterApply,
}: FilterDrawerProps) {
  const [localFilters, setLocalFilters] = useState(currentFilters);

  useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters, isOpen]);

  // Extract unique countries and tags from jobs
  const { countries, tags } = useMemo(() => {
    const countrySet = new Set<string>();
    const tagSet = new Set<string>();

    jobs.forEach((job) => {
      if (job.country) countrySet.add(job.country);
      if (job.tags && Array.isArray(job.tags)) {
        job.tags.forEach((tag) => tagSet.add(tag));
      }
    });

    return {
      countries: Array.from(countrySet).sort(),
      tags: Array.from(tagSet).sort(),
    };
  }, [jobs]);

  const handleApply = () => {
    onFilterApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = {};
    setLocalFilters(resetFilters);
    onFilterApply(resetFilters);
    onClose();
  };

  const hasActiveFilters = localFilters.remote !== undefined || localFilters.country || localFilters.tag;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-farcaster-dark-gray border-l border-farcaster-medium-gray z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto pb-safe shadow-2xl ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="sticky top-0 bg-farcaster-dark-gray border-b border-farcaster-medium-gray z-10 safe-area-top">
          <div className="flex items-center justify-between p-4">
            <h2 className="text-xl font-bold text-white">Filters</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-farcaster-medium-gray transition-colors touch-manipulation"
              aria-label="Close filters"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Remote Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Work Type
            </label>
            <div className="space-y-2">
              {[
                { value: undefined, label: "All" },
                { value: true, label: "Remote" },
                { value: false, label: "On-site" },
              ].map((option) => (
                <button
                  key={String(option.value)}
                  onClick={() =>
                    setLocalFilters({ ...localFilters, remote: option.value })
                  }
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all touch-manipulation ${
                    localFilters.remote === option.value
                      ? "border-farcaster-purple bg-farcaster-purple/20 text-farcaster-purple-light"
                      : "border-farcaster-medium-gray bg-farcaster-dark text-gray-400 hover:border-farcaster-purple/50"
                  }`}
                >
                  <Radio
                    className={`w-5 h-5 ${
                      localFilters.remote === option.value
                        ? "text-farcaster-purple"
                        : "text-gray-500"
                    }`}
                  />
                  <span className="font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Country Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Country
            </label>
            <div className="max-h-48 overflow-y-auto space-y-2">
              <button
                onClick={() => setLocalFilters({ ...localFilters, country: undefined })}
                className={`w-full text-left p-2.5 rounded-lg border transition-all touch-manipulation ${
                  !localFilters.country
                    ? "border-farcaster-purple bg-farcaster-purple/20 text-farcaster-purple-light"
                    : "border-farcaster-medium-gray bg-farcaster-dark text-gray-400 hover:border-farcaster-purple/50"
                }`}
              >
                All Countries
              </button>
              {countries.slice(0, 20).map((country) => (
                <button
                  key={country}
                  onClick={() =>
                    setLocalFilters({
                      ...localFilters,
                      country: localFilters.country === country ? undefined : country,
                    })
                  }
                  className={`w-full text-left p-2.5 rounded-lg border transition-all touch-manipulation ${
                    localFilters.country === country
                      ? "border-farcaster-purple bg-farcaster-purple/20 text-farcaster-purple-light"
                      : "border-farcaster-medium-gray bg-farcaster-dark text-gray-400 hover:border-farcaster-purple/50"
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>
          </div>

          {/* Tag Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
              <TagIcon className="w-4 h-4" />
              Technology / Tag
            </label>
            <div className="max-h-48 overflow-y-auto flex flex-wrap gap-2">
              <button
                onClick={() => setLocalFilters({ ...localFilters, tag: undefined })}
                className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all touch-manipulation ${
                  !localFilters.tag
                    ? "border-farcaster-purple bg-farcaster-purple/20 text-farcaster-purple-light"
                    : "border-farcaster-medium-gray bg-farcaster-dark text-gray-400 hover:border-farcaster-purple/50"
                }`}
              >
                All Tags
              </button>
              {tags.slice(0, 30).map((tag) => (
                <button
                  key={tag}
                  onClick={() =>
                    setLocalFilters({
                      ...localFilters,
                      tag: localFilters.tag === tag ? undefined : tag,
                    })
                  }
                  className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all touch-manipulation ${
                    localFilters.tag === tag
                      ? "border-farcaster-purple bg-farcaster-purple/20 text-farcaster-purple-light"
                      : "border-farcaster-medium-gray bg-farcaster-dark text-gray-400 hover:border-farcaster-purple/50"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-farcaster-dark-gray border-t border-farcaster-medium-gray p-4 space-y-2 pb-safe">
          <button
            onClick={handleApply}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-farcaster-purple to-farcaster-purple-dark text-white font-medium active:from-farcaster-purple-dark active:to-farcaster-purple transition-all touch-manipulation"
          >
            Apply Filters
          </button>
          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="w-full py-2.5 rounded-lg border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple hover:text-white transition-all touch-manipulation"
            >
              Reset All
            </button>
          )}
        </div>
      </div>
    </>
  );
}

