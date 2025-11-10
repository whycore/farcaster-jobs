"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getFarcasterContext, FarcasterContext } from "@/lib/farcaster";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Briefcase, BookmarkCheck } from "lucide-react";

export function Header() {
  const [context, setContext] = useState<FarcasterContext | null>(null);
  const { bookmarkCount } = useBookmarks();
  const pathname = usePathname();
  const isBookmarksPage = pathname === "/bookmarks";

  useEffect(() => {
    getFarcasterContext().then(setContext);
  }, []);

  return (
    <header className="w-full border-b border-farcaster-medium-gray safe-area-top">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-farcaster-purple to-farcaster-purple-dark flex-shrink-0">
            <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate">
              Farcaster Web3 Jobs Center
            </h1>
            <p className="text-xs text-farcaster-purple-light hidden sm:block">
              Curated crypto & Web3 opportunities
            </p>
          </div>
        </Link>
        
        <div className="flex items-center gap-2">
          {!isBookmarksPage && (
            <Link
              href="/bookmarks"
              className="relative p-2 sm:p-2.5 rounded-lg bg-farcaster-dark-gray border border-farcaster-medium-gray text-gray-400 hover:border-farcaster-purple/50 active:border-farcaster-purple transition-all touch-manipulation flex items-center justify-center"
              aria-label="View bookmarks"
            >
              <BookmarkCheck className="w-5 h-5" />
              {bookmarkCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-farcaster-purple text-white text-xs font-bold flex items-center justify-center">
                  {bookmarkCount > 9 ? "9+" : bookmarkCount}
                </span>
              )}
            </Link>
          )}
          
          {context && (
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-farcaster-medium-gray flex-shrink-0">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500"></div>
              <span className="text-xs sm:text-sm text-white truncate max-w-[100px] sm:max-w-none">
                {context.displayName || context.username || (context.fid ? `FID: ${String(context.fid)}` : "Guest")}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

