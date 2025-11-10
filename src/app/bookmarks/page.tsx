"use client";

import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { JobCard } from "@/components/JobCard";
import { JobDetailModal } from "@/components/JobDetailModal";
import { EmptyState } from "@/components/EmptyState";
import { ToastContainer } from "@/components/Toast";
import { useToast } from "@/hooks/useToast";
import { useBookmarks } from "@/hooks/useBookmarks";
import { shareJobToFarcaster } from "@/lib/share";
import { Web3Job } from "@/lib/jobs";
import { BookmarkCheck } from "lucide-react";

export default function BookmarksPage() {
  const [bookmarkedJobs, setBookmarkedJobs] = useState<Web3Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Web3Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { getBookmarkedJobs } = useBookmarks();
  const toast = useToast();

  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        setIsLoading(true);
        const jobs = await getBookmarkedJobs();
        setBookmarkedJobs(jobs);
      } catch (error) {
        console.error("Error loading bookmarks:", error);
        toast.error("Failed to load bookmarks");
      } finally {
        setIsLoading(false);
      }
    };
    loadBookmarks();
  }, [getBookmarkedJobs, toast]);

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

  return (
    <div className="min-h-screen bg-farcaster-dark pb-safe">
      <Header />
      
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-farcaster-purple/20 border border-farcaster-purple/40">
              <BookmarkCheck className="w-6 h-6 text-farcaster-purple-light" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">My Bookmarks</h1>
              <p className="text-gray-400 text-sm">
                {bookmarkedJobs.length} saved job{bookmarkedJobs.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading bookmarks...</p>
          </div>
        ) : bookmarkedJobs.length === 0 ? (
          <EmptyState type="no-bookmarks" />
        ) : (
          <div className="grid gap-4 sm:gap-6">
            {bookmarkedJobs.map((job) => (
              <JobCard key={job.id} job={job} onViewDetail={handleViewDetail} />
            ))}
          </div>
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
    </div>
  );
}

