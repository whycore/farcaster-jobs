"use client";

import Link from "next/link";
import { MutableRefObject } from "react";
import { Sparkles, Wand2, Loader2, Share2, RotateCcw } from "lucide-react";
import { FarcasterContext } from "@/lib/farcaster";
import { JOB_MEMES } from "@/lib/jobMatching";
import { Web3Job } from "@/lib/jobs";

type StepState = "loading" | "analyzing" | "reveal";

interface JobMatchWelcomeProps {
  step: StepState;
  context: FarcasterContext | null;
  meme: typeof JOB_MEMES[0] | null;
  matchedJobs: Web3Job[];
  counts: { meme: number; real: number };
  onAnalyzeAgain: () => void;
  onShare: () => void;
  resultRef: MutableRefObject<HTMLDivElement | null>;
}

export function JobMatchWelcome({
  step,
  context,
  meme,
  matchedJobs,
  counts,
  onAnalyzeAgain,
  onShare,
  resultRef,
}: JobMatchWelcomeProps) {
  const displayName = context?.displayName || context?.username || "Explorer";

  return (
    <div className="min-h-screen bg-gradient-to-br from-farcaster-dark via-farcaster-purple-dark/20 to-farcaster-dark flex items-center justify-center p-4 pb-safe">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-farcaster-purple to-farcaster-purple-dark flex items-center justify-center shadow-2xl shadow-farcaster-purple/50">
              <Wand2 className="w-12 h-12 text-white" />
            </div>
            {step === "analyzing" && (
              <div className="absolute -top-2 -right-2">
                <Sparkles className="w-6 h-6 text-farcaster-purple-light animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {step === "loading" && (
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-white">
              Welcome to Farcaster Web3 Jobs Center! 🎉
            </h1>
            <p className="text-gray-300">Connecting to your Farcaster profile...</p>
            <div className="flex justify-center">
              <Loader2 className="w-6 h-6 text-farcaster-purple-light animate-spin" />
            </div>
          </div>
        )}

        {step === "analyzing" && (
          <div className="space-y-4 animate-pulse">
            <h1 className="text-3xl font-bold text-white">✨ Analyzing Your Profile ✨</h1>
            <div className="space-y-2">
              <p className="text-gray-300">Scanning your Farcaster presence...</p>
              <div className="flex justify-center gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-farcaster-purple-light animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-farcaster-dark-gray/50 border border-farcaster-purple/30">
              <p className="text-sm text-gray-400">{displayName}</p>
              <p className="text-xs text-gray-500 mt-1">FID: {context?.fid || "N/A"}</p>
            </div>
          </div>
        )}

        {step === "reveal" && meme && (
          <div className="space-y-6 animate-slide-in">
            <div
              ref={resultRef}
              className="space-y-6 p-6 rounded-2xl bg-gradient-to-br from-farcaster-purple/20 to-farcaster-purple-dark/20 border-2 border-farcaster-purple/40 shadow-xl text-left"
            >
              <div className="space-y-2">
                <p className="text-sm text-farcaster-purple-light font-medium uppercase tracking-wide">
                  {displayName}, your Web3 vibe
                </p>
                <h1 className="text-3xl font-bold text-white text-center">Abracadabra! ✨</h1>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-farcaster-purple-light text-center">
                  You're a {meme.title}!
                </h2>
                <p className="text-gray-300 text-base leading-relaxed text-center">{meme.description}</p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-gray-400 font-medium">
                <span className="px-3 py-1 rounded-full border border-farcaster-purple/30 bg-farcaster-purple/10">
                  {counts.meme} meme archetypes
                </span>
                <span className="px-3 py-1 rounded-full border border-farcaster-purple/30 bg-farcaster-purple/10">
                  {counts.real} real job matches
                </span>
              </div>

              {matchedJobs.length > 0 && (
                <div className="space-y-3">
                  {matchedJobs.slice(0, 3).map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-farcaster-purple/10 bg-farcaster-dark-gray/60 p-3"
                    >
                      <p className="text-sm font-semibold text-white line-clamp-2">{job.title}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {job.company}
                        {job.location ? ` • ${job.location}` : ""}
                      </p>
                    </div>
                  ))}
                  {matchedJobs.length > 3 && (
                    <p className="text-xs text-gray-500 text-center">
                      +{matchedJobs.length - 3} more matches ready inside the mini app
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-center gap-3">
              <button
                onClick={onAnalyzeAgain}
                disabled={step !== "reveal"}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-farcaster-dark-gray border border-farcaster-medium-gray text-white hover:border-farcaster-purple/60 hover:text-farcaster-purple-light disabled:opacity-50 transition-all touch-manipulation"
              >
                <RotateCcw className="w-4 h-4" />
                Analyze Again
              </button>
              <button
                onClick={onShare}
                disabled={step !== "reveal"}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-farcaster-purple to-farcaster-purple-dark text-white font-medium hover:from-farcaster-purple-dark hover:to-farcaster-purple transition-all touch-manipulation disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                Share Result
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-farcaster-purple/40 text-farcaster-purple-light hover:bg-farcaster-purple/10 transition-all touch-manipulation"
              >
                <Sparkles className="w-4 h-4" />
                Find Your Jobs
              </Link>
            </div>
          </div>
        )}

        {step !== "reveal" && (
          <button
            onClick={onAnalyzeAgain}
            className="text-sm text-gray-400 hover:text-gray-300 transition-colors touch-manipulation"
          >
            Skip animation →
          </button>
        )}
      </div>
    </div>
  );
}
