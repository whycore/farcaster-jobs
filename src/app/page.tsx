"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { JobCard } from "@/components/JobCard";
import { FilterBar } from "@/components/FilterBar";
import { FilterDrawer } from "@/components/FilterDrawer";
import { FilterChips } from "@/components/FilterChips";
import { JobDetailModal } from "@/components/JobDetailModal";
import { JobCardSkeleton } from "@/components/JobCardSkeleton";
import { SortOptions, SortOption } from "@/components/SortOptions";
import { ToastContainer } from "@/components/Toast";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/hooks/useToast";
import { useDebounce } from "@/hooks/useDebounce";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { shareJobToFarcaster } from "@/lib/share";
import { Web3Job } from "@/lib/jobs";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import axios from "axios";

interface JobsFilters {
  remote?: boolean;
  country?: string;
  tag?: string;
  search?: string;
}

export default function Home() {
  const [filters, setFilters] = useState<JobsFilters>({});
  const [search, setSearch] = useState("");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Web3Job | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [displayLimit, setDisplayLimit] = useState(20);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const toast = useToast();
  
  // Debounce search untuk performance
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["jobs", { remote: filters.remote, country: filters.country, tag: filters.tag }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.remote !== undefined) {
        params.append("remote", String(filters.remote));
      }
      if (filters.country) {
        params.append("country", filters.country);
      }
      if (filters.tag) {
        params.append("tag", filters.tag);
      }
      params.append("limit", "100");

      const response = await axios.get(`/api/jobs?${params.toString()}`);
      return response.data as { jobs: Web3Job[]; total: number };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    retryDelay: 1000,
  });

  const filteredAndSortedJobs = useMemo(() => {
    if (!data?.jobs) return [];
    
    let jobs = data.jobs;

    // Client-side search filter (using debounced search)
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      jobs = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(searchLower) ||
          job.company.toLowerCase().includes(searchLower) ||
          job.description?.toLowerCase().includes(searchLower) ||
          job.tags?.some((tag) => tag.toLowerCase().includes(searchLower))
      );
    }

    // Sort jobs
    jobs = [...jobs].sort((a, b) => {
      switch (sortOption) {
        case "newest":
          return (b.date_epoch || new Date(b.date).getTime() / 1000) - (a.date_epoch || new Date(a.date).getTime() / 1000);
        case "oldest":
          return (a.date_epoch || new Date(a.date).getTime() / 1000) - (b.date_epoch || new Date(b.date).getTime() / 1000);
        case "salary-high":
          const salaryA = a.salary_max || a.salary_min || 0;
          const salaryB = b.salary_max || b.salary_min || 0;
          return salaryB - salaryA;
        case "salary-low":
          const salaryA2 = a.salary_min || a.salary_max || Infinity;
          const salaryB2 = b.salary_min || b.salary_max || Infinity;
          return salaryA2 - salaryB2;
        default:
          return 0;
      }
    });

    return jobs;
  }, [data?.jobs, debouncedSearch, sortOption]);

  const displayedJobs = useMemo(() => {
    return filteredAndSortedJobs.slice(0, displayLimit);
  }, [filteredAndSortedJobs, displayLimit]);

  const hasMore = filteredAndSortedJobs.length > displayLimit;

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.remote !== undefined) count++;
    if (filters.country) count++;
    if (filters.tag) count++;
    return count;
  }, [filters]);

  const handleFilterRemove = (key: string) => {
    if (key === "search") {
      setSearch("");
    } else {
      setFilters((prev) => {
        const newFilters = { ...prev };
        delete newFilters[key as keyof JobsFilters];
        return newFilters;
      });
    }
  };

  const handleFilterApply = (newFilters: { remote?: boolean; country?: string; tag?: string }) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setDisplayLimit(20); // Reset pagination when filters change
  };

  const handleViewDetail = useCallback((job: Web3Job) => {
    setSelectedJob(job);
  }, []);

  const handleShare = useCallback(async (job: Web3Job) => {
    try {
      await shareJobToFarcaster(job);
      toast.success("Job shared! Check your clipboard if needed.");
    } catch (error: any) {
      toast.info(error.message || "Job details copied to clipboard!");
    }
  }, [toast]);

  const loadMore = useCallback(async () => {
    setIsLoadingMore(true);
    // Simulate loading delay untuk better UX
    await new Promise((resolve) => setTimeout(resolve, 300));
    setDisplayLimit((prev) => prev + 20);
    setIsLoadingMore(false);
  }, []);

  // Reset display limit when filters or search change
  useEffect(() => {
    setDisplayLimit(20);
  }, [filters, debouncedSearch]);

  // Pull to refresh
  const { isRefreshing } = usePullToRefresh({
    onRefresh: async () => {
      await refetch();
      toast.success("Jobs refreshed!");
    },
    enabled: !isLoading && !error,
  });

  return (
    <div className="min-h-screen bg-farcaster-dark pb-safe">
      <div className="sticky top-0 z-50 bg-farcaster-dark/98 backdrop-blur-xl">
        <Header />
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          onOpenFilters={() => setIsFilterDrawerOpen(true)}
          activeFiltersCount={activeFiltersCount}
        />
        <FilterChips
          filters={{ ...filters, search }}
          onRemove={handleFilterRemove}
          onClearAll={() => {
            setFilters({});
            setSearch("");
          }}
        />
      </div>

      {data?.jobs && (
        <FilterDrawer
          isOpen={isFilterDrawerOpen}
          onClose={() => setIsFilterDrawerOpen(false)}
          jobs={data.jobs}
          currentFilters={filters}
          onFilterApply={handleFilterApply}
        />
      )}

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 relative">
        {isRefreshing && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-farcaster-purple text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Refreshing...
          </div>
        )}
        {isLoading && (
          <div className="grid gap-4 sm:gap-6">
            {[...Array(3)].map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-8 sm:py-12">
            <p className="text-red-400 mb-4 text-sm sm:text-base">Failed to load jobs. Please try again.</p>
            <button
              onClick={() => refetch()}
              className="px-6 py-3 sm:py-2 rounded-lg bg-farcaster-purple text-white active:bg-farcaster-purple-dark transition-colors touch-manipulation min-h-[44px] sm:min-h-0"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Find My Match Banner */}
            <div className="mb-6 p-4 sm:p-6 rounded-xl bg-gradient-to-r from-farcaster-purple/20 to-farcaster-purple-dark/20 border border-farcaster-purple/40">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-farcaster-purple-light" />
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      Find Your Perfect Match! ✨
                    </h3>
                  </div>
                  <p className="text-gray-300 text-sm sm:text-base">
                    Let us analyze your Farcaster profile and find 20 jobs that match your vibe!
                  </p>
                </div>
                <Link
                  href="/match"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-farcaster-purple to-farcaster-purple-dark text-white font-medium hover:from-farcaster-purple-dark hover:to-farcaster-purple transition-all touch-manipulation min-h-[44px] sm:min-h-0 shadow-lg shadow-farcaster-purple/30"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Find My Match</span>
                </Link>
              </div>
            </div>

            <div className="mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                    {filteredAndSortedJobs.length} Job{filteredAndSortedJobs.length !== 1 ? "s" : ""} Available
                  </h2>
                  <p className="text-gray-400 text-xs sm:text-sm">
                    {debouncedSearch && `Searching for "${debouncedSearch}"`}
                    {filters.remote === true && (debouncedSearch ? " • " : "") + "Remote only"}
                    {filters.remote === false && (debouncedSearch ? " • " : "") + "On-site only"}
                    {filters.country && ((debouncedSearch || filters.remote !== undefined) ? " • " : "") + filters.country}
                    {filters.tag && ((debouncedSearch || filters.remote !== undefined || filters.country) ? " • " : "") + filters.tag}
                  </p>
                </div>
                {filteredAndSortedJobs.length > 0 && (
                  <SortOptions currentSort={sortOption} onSortChange={setSortOption} />
                )}
              </div>
            </div>

            {filteredAndSortedJobs.length === 0 ? (
              <EmptyState
                type={data?.jobs && data.jobs.length > 0 ? "no-results" : "no-jobs"}
                onClearFilters={() => {
                  setFilters({});
                  setSearch("");
                }}
              />
            ) : (
              <>
                <div className="grid gap-4 sm:gap-6">
                  {displayedJobs.map((job) => (
                    <JobCard key={job.id} job={job} onViewDetail={handleViewDetail} />
                  ))}
                </div>
                {hasMore && (
                  <div className="mt-6 text-center">
                    <button
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      className="px-6 py-3 rounded-lg bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple hover:text-farcaster-purple-light transition-all touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                    >
                      {isLoadingMore ? (
                        <>
                          <div className="w-4 h-4 border-2 border-farcaster-purple border-t-transparent rounded-full animate-spin"></div>
                          <span>Loading...</span>
                        </>
                      ) : (
                        <>
                          Load More ({filteredAndSortedJobs.length - displayLimit} remaining)
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Job Detail Modal */}
      <JobDetailModal
        job={selectedJob}
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        onShare={handleShare}
      />

      {/* Toast Container */}
      <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />

      <footer className="border-t border-farcaster-medium-gray mt-8 sm:mt-12 py-6 sm:py-8 pb-safe">
        <div className="container mx-auto px-3 sm:px-4 text-center">
          <p className="text-gray-400 text-xs sm:text-sm">
            Powered by{" "}
            <a
              href="https://web3.career"
              target="_blank"
              rel="noopener noreferrer"
              className="text-farcaster-purple-light active:text-farcaster-purple transition-colors"
            >
              web3.career
            </a>
            {" • "}
            Built for Farcaster
          </p>
        </div>
      </footer>
    </div>
  );
}

