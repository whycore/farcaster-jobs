"use client";

import { Web3Job, formatDateTime, formatLocation, cleanDescription, truncateText, timeAgo, formatSalary } from "@/lib/jobs";
import { MapPin, Clock, Building2, ExternalLink, Tag, DollarSign, Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useToast } from "@/hooks/useToast";
import { shareJobToFarcaster } from "@/lib/share";

interface JobCardProps {
  job: Web3Job;
  onViewDetail?: (job: Web3Job) => void;
}

export function JobCard({ job, onViewDetail }: JobCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [relativeTime, setRelativeTime] = useState(timeAgo(job.date_epoch || job.date));
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const toast = useToast();
  const [isBookmarking, setIsBookmarking] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  
  // Clean and format description
  const cleanedDescription = job.description ? cleanDescription(job.description) : "";
  const truncateLength = 120; // Shortened from 250
  const displayDescription = isExpanded 
    ? cleanedDescription 
    : truncateText(cleanedDescription, truncateLength);
  const shouldShowExpand = cleanedDescription.length > truncateLength;

  // Format salary
  const salaryDisplay = formatSalary(
    job.salary,
    job.salary_min,
    job.salary_max,
    job.salary_currency
  );

  const bookmarked = isBookmarked(job.id);

  // Update relative time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setRelativeTime(timeAgo(job.date_epoch || job.date));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [job.date_epoch, job.date]);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsSharing(true);
      await shareJobToFarcaster(job);
      toast.success("Job shared! Check your clipboard if needed.");
    } catch (error: any) {
      toast.info(error.message || "Job details copied to clipboard!");
    } finally {
      setIsSharing(false);
    }
  };

  const handleCardClick = () => {
    if (onViewDetail) {
      onViewDetail(job);
    }
  };

  return (
    <div 
      className="group relative bg-farcaster-dark-gray border border-farcaster-medium-gray rounded-xl p-4 sm:p-6 active:border-farcaster-purple transition-all duration-300 active:shadow-lg active:shadow-farcaster-purple/20 job-card animate-slide-in cursor-pointer"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`View details for ${job.title} at ${job.company}`}
    >
      <div className="flex items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3 mb-2 sm:mb-2">
            <h3 className="text-lg sm:text-xl font-bold text-white group-active:text-farcaster-purple-light transition-colors flex-1 leading-tight">
              {job.title}
            </h3>
            <div 
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-farcaster-purple/20 border border-farcaster-purple/40 text-xs font-medium text-farcaster-purple-light animate-pulse self-start sm:self-auto"
              title={formatDateTime(job.date_epoch || job.date)}
            >
              <Clock className="w-3 h-3 flex-shrink-0" />
              <span className="whitespace-nowrap">{relativeTime}</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400 mb-3">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="truncate">{job.company}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="truncate">{formatLocation(job.country, job.city)}</span>
            </div>
            {salaryDisplay && (
              <div className="flex items-center gap-1.5 text-farcaster-purple-light font-medium">
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{salaryDisplay}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
              <span className="truncate hidden sm:inline">{formatDateTime(job.date_epoch || job.date)}</span>
              <span className="truncate sm:hidden">{formatDateTime(job.date_epoch || job.date).split(',')[0]}</span>
            </div>
          </div>
        </div>
      </div>

      {cleanedDescription && (
        <div className="mb-3 sm:mb-4">
          <p className={`text-gray-300 text-sm leading-relaxed break-words ${
            !isExpanded ? 'line-clamp-3' : 'whitespace-pre-wrap'
          }`}>
            {displayDescription}
          </p>
          {shouldShowExpand && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-sm font-medium text-farcaster-purple-light active:text-farcaster-purple hover:underline transition-colors touch-manipulation py-1"
            >
              {isExpanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}

      {job.tags && job.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          {job.tags.slice(0, 5).map((tag, index) => (
            <span
              key={index}
              className="px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium bg-farcaster-purple/20 text-farcaster-purple-light border border-farcaster-purple/30"
            >
              <Tag className="w-3 h-3 inline mr-1" />
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <a
          href={job.apply_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 sm:px-4 py-3 sm:py-2 rounded-lg bg-gradient-to-r from-farcaster-purple to-farcaster-purple-dark text-white font-medium active:from-farcaster-purple-dark active:to-farcaster-purple transition-all duration-200 group/link touch-manipulation min-h-[44px] sm:min-h-0"
        >
          Apply Now
          <ExternalLink className="w-4 h-4 group-active/link:translate-x-0.5 transition-transform flex-shrink-0" />
        </a>
        
        <button
          onClick={handleBookmark}
          disabled={isBookmarking}
          className={`p-3 sm:p-2.5 rounded-lg transition-all touch-manipulation min-h-[44px] sm:min-h-0 flex items-center justify-center ${
            bookmarked
              ? "bg-farcaster-purple/20 text-farcaster-purple-light border border-farcaster-purple/40"
              : "bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50"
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
          disabled={isSharing}
          className="p-3 sm:p-2.5 rounded-lg bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 active:border-farcaster-purple transition-all touch-manipulation min-h-[44px] sm:min-h-0 flex items-center justify-center"
          aria-label="Share job"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

