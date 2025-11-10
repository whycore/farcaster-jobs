"use client";

import { Web3Job, formatDateTime, formatLocation, cleanDescription, formatSalary } from "@/lib/jobs";
import { X, MapPin, Clock, Building2, ExternalLink, Tag, DollarSign, Calendar, Share2, Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useToast } from "@/hooks/useToast";

interface JobDetailModalProps {
  job: Web3Job | null;
  isOpen: boolean;
  onClose: () => void;
  onShare?: (job: Web3Job) => void;
}

export function JobDetailModal({ job, isOpen, onClose, onShare }: JobDetailModalProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const toast = useToast();
  const [isBookmarking, setIsBookmarking] = useState(false);

  if (!job || !isOpen) return null;

  const cleanedDescription = job.description ? cleanDescription(job.description) : "";
  const salaryDisplay = formatSalary(
    job.salary,
    job.salary_min,
    job.salary_max,
    job.salary_currency
  );
  const bookmarked = isBookmarked(job.id);

  const handleBookmark = async () => {
    try {
      setIsBookmarking(true);
      await toggleBookmark(job);
      toast.success(bookmarked ? "Removed from bookmarks" : "Saved to bookmarks");
    } catch (error: any) {
      toast.error(error.message || "Failed to save bookmark");
    } finally {
      setIsBookmarking(false);
    }
  };

  const handleShare = () => {
    if (onShare) {
      onShare(job);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-farcaster-dark-gray border border-farcaster-medium-gray rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto shadow-2xl">
          {/* Header */}
          <div className="sticky top-0 bg-farcaster-dark-gray border-b border-farcaster-medium-gray p-4 sm:p-6 flex items-start justify-between gap-4 z-10">
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 leading-tight">
                {job.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" />
                  <span>{job.company}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{formatLocation(job.country, job.city)}</span>
                </div>
                {salaryDisplay && (
                  <div className="flex items-center gap-1.5 text-farcaster-purple-light font-medium">
                    <DollarSign className="w-4 h-4" />
                    <span>{salaryDisplay}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDateTime(job.date_epoch || job.date)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleBookmark}
                disabled={isBookmarking}
                className={`p-2 rounded-lg transition-all touch-manipulation ${
                  bookmarked
                    ? "bg-farcaster-purple/20 text-farcaster-purple-light border border-farcaster-purple/40"
                    : "bg-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 border border-farcaster-medium-gray"
                }`}
                aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
              >
                {bookmarked ? (
                  <BookmarkCheck className="w-5 h-5" />
                ) : (
                  <Bookmark className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={handleShare}
                className="p-2 rounded-lg bg-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 border border-farcaster-medium-gray transition-all touch-manipulation"
                aria-label="Share job"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 border border-farcaster-medium-gray transition-all touch-manipulation"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Description */}
            {cleanedDescription && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Description</h3>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {cleanedDescription}
                </p>
              </div>
            )}

            {/* Tags */}
            {job.tags && job.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Technologies</h3>
                <div className="flex flex-wrap gap-2">
                  {job.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-farcaster-purple/20 text-farcaster-purple-light border border-farcaster-purple/30"
                    >
                      <Tag className="w-3 h-3 inline mr-1.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Job Details */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Job Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="text-gray-500 w-24">Company:</span>
                  <span>{job.company}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="text-gray-500 w-24">Location:</span>
                  <span>{formatLocation(job.country, job.city)}</span>
                </div>
                {salaryDisplay && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <span className="text-gray-500 w-24">Salary:</span>
                    <span className="text-farcaster-purple-light font-medium">{salaryDisplay}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="text-gray-500 w-24">Posted:</span>
                  <span>{formatDateTime(job.date_epoch || job.date)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-farcaster-dark-gray border-t border-farcaster-medium-gray p-4 sm:p-6">
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-farcaster-purple to-farcaster-purple-dark text-white font-medium active:from-farcaster-purple-dark active:to-farcaster-purple transition-all duration-200 touch-manipulation"
            >
              Apply Now
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

