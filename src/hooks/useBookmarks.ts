"use client";

import { useState, useEffect, useCallback } from "react";
import { Web3Job } from "@/lib/jobs";
import { getFarcasterContext } from "@/lib/farcaster";

const BOOKMARK_STORAGE_PREFIX = "web3jobs_bookmarks_";

// Custom event untuk sync bookmarks across components
const BOOKMARK_UPDATE_EVENT = "bookmarks-updated";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [fid, setFid] = useState<number | null>(null);

  // Load FID and bookmarks on mount
  const loadBookmarks = useCallback(async () => {
    const context = await getFarcasterContext();
    if (context?.fid) {
      setFid(context.fid);
      const storageKey = `${BOOKMARK_STORAGE_PREFIX}${context.fid}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const bookmarkIds = JSON.parse(stored) as string[];
          setBookmarks(new Set(bookmarkIds));
        } catch (e) {
          console.error("Error loading bookmarks:", e);
        }
      } else {
        setBookmarks(new Set());
      }
    }
  }, []);

  useEffect(() => {
    loadBookmarks();

    // Listen for bookmark updates from other components
    const handleUpdate = () => {
      loadBookmarks();
    };
    window.addEventListener(BOOKMARK_UPDATE_EVENT, handleUpdate);
    return () => window.removeEventListener(BOOKMARK_UPDATE_EVENT, handleUpdate);
  }, [loadBookmarks]);

  const isBookmarked = useCallback(
    (jobId: string) => {
      return bookmarks.has(jobId);
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (job: Web3Job) => {
      if (!fid) {
        const context = await getFarcasterContext();
        if (!context?.fid) {
          throw new Error("Please connect your Farcaster account");
        }
        setFid(context.fid);
      }

      const currentFid = fid || (await getFarcasterContext())?.fid;
      if (!currentFid) {
        throw new Error("Please connect your Farcaster account");
      }

      const storageKey = `${BOOKMARK_STORAGE_PREFIX}${currentFid}`;
      const newBookmarks = new Set(bookmarks);

      if (newBookmarks.has(job.id)) {
        newBookmarks.delete(job.id);
      } else {
        newBookmarks.add(job.id);
      }

      setBookmarks(newBookmarks);
      localStorage.setItem(storageKey, JSON.stringify(Array.from(newBookmarks)));

      // Also store full job data for quick access
      const jobStorageKey = `${BOOKMARK_STORAGE_PREFIX}job_${currentFid}`;
      const storedJobs = localStorage.getItem(jobStorageKey);
      let jobs: Web3Job[] = storedJobs ? JSON.parse(storedJobs) : [];

      if (newBookmarks.has(job.id)) {
        // Add job if not exists
        if (!jobs.find((j) => j.id === job.id)) {
          jobs.push(job);
        }
      } else {
        // Remove job
        jobs = jobs.filter((j) => j.id !== job.id);
      }

      localStorage.setItem(jobStorageKey, JSON.stringify(jobs));

      // Trigger update event for other components
      window.dispatchEvent(new CustomEvent(BOOKMARK_UPDATE_EVENT));

      return newBookmarks.has(job.id);
    },
    [bookmarks, fid]
  );

  const getBookmarkedJobs = useCallback(async (): Promise<Web3Job[]> => {
    const context = await getFarcasterContext();
    const currentFid = fid || context?.fid;
    if (!currentFid) return [];

    const jobStorageKey = `${BOOKMARK_STORAGE_PREFIX}job_${currentFid}`;
    const stored = localStorage.getItem(jobStorageKey);
    if (!stored) return [];

    try {
      return JSON.parse(stored) as Web3Job[];
    } catch (e) {
      console.error("Error loading bookmarked jobs:", e);
      return [];
    }
  }, [fid]);

  const clearBookmarks = useCallback(async () => {
    const context = await getFarcasterContext();
    const currentFid = fid || context?.fid;
    if (!currentFid) return;

    const storageKey = `${BOOKMARK_STORAGE_PREFIX}${currentFid}`;
    const jobStorageKey = `${BOOKMARK_STORAGE_PREFIX}job_${currentFid}`;
    localStorage.removeItem(storageKey);
    localStorage.removeItem(jobStorageKey);
    setBookmarks(new Set());
    
    // Trigger update event
    window.dispatchEvent(new CustomEvent(BOOKMARK_UPDATE_EVENT));
  }, [fid]);

  return {
    bookmarks: Array.from(bookmarks),
    isBookmarked,
    toggleBookmark,
    getBookmarkedJobs,
    clearBookmarks,
    bookmarkCount: bookmarks.size,
  };
}

