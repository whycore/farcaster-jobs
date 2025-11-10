"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { JobMatchWelcome } from "@/components/JobMatchWelcome";
import { ToastContainer } from "@/components/Toast";
import { useToast } from "@/hooks/useToast";
import { getFarcasterContext, FarcasterContext } from "@/lib/farcaster";
import { analyzeProfile, matchJobs, generateShareText, JOB_MEMES } from "@/lib/jobMatching";
import { Web3Job } from "@/lib/jobs";

type StepState = "loading" | "analyzing" | "reveal";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function MatchPage() {
  const toast = useToast();
  const resultRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<StepState>("loading");
  const [context, setContext] = useState<FarcasterContext | null>(null);
  const [meme, setMeme] = useState<typeof JOB_MEMES[0] | null>(null);
  const [matchedJobs, setMatchedJobs] = useState<Web3Job[]>([]);

  const { data: jobsResp } = useQuery({
    queryKey: ["jobs", { limit: 100 }],
    queryFn: async () => {
      const response = await axios.get("/api/jobs", { params: { limit: 100 } });
      return response.data as { jobs: Web3Job[]; total: number };
    },
    staleTime: 5 * 60 * 1000,
  });

  const runAnalysis = useCallback(async () => {
    const all = jobsResp?.jobs ?? [];
    if (all.length === 0) {
      toast.error("Unable to fetch jobs. Please try again later.");
      return;
    }

    setStep("loading");
    await sleep(900);
    setStep("analyzing");

    try {
      const farcasterContext = await getFarcasterContext();
      const matchedMeme = analyzeProfile(farcasterContext);

      const randomizedJobs = [...all].sort(() => Math.random() - 0.5);
      const matches = matchJobs(randomizedJobs, matchedMeme, 20);

      setContext(farcasterContext);
      setMeme(matchedMeme);
      setMatchedJobs(matches);
      await sleep(700);
      setStep("reveal");
    } catch (error) {
      console.error("Analysis failed", error);
      toast.error("Analysis failed. Please try again.");
      setStep("reveal");
    }
  }, [jobsResp, toast]);

  useEffect(() => {
    if (jobsResp?.jobs && jobsResp.jobs.length > 0) {
      runAnalysis();
    }
  }, [jobsResp, runAnalysis]);

  const handleAnalyzeAgain = useCallback(() => {
    if (!jobsResp?.jobs || jobsResp.jobs.length === 0) {
      toast.error("Jobs not ready yet. Try again shortly.");
      return;
    }
    runAnalysis();
  }, [jobsResp, runAnalysis, toast]);

  const handleShare = useCallback(async () => {
    if (!resultRef.current || !context || !meme) {
      toast.info("Nothing to share yet. Analyze first!");
      return;
    }

    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(resultRef.current, {
        cacheBust: true,
        backgroundColor: "#0A0A0A",
        pixelRatio: 2,
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();

      let imageCopied = false;
      if (typeof window !== "undefined" && "ClipboardItem" in window && navigator.clipboard && "write" in navigator.clipboard) {
        try {
          const clipboardItem = new (window as any).ClipboardItem({ [blob.type]: blob });
          await (navigator.clipboard as any).write([clipboardItem]);
          imageCopied = true;
        } catch {
          imageCopied = false;
        }
      }

      const shareText = generateShareText(context, meme, matchedJobs.length);

      if (typeof window !== "undefined" && (window as any).farcaster) {
        try {
          const { sdk } = await import("@farcaster/miniapp-sdk");
          await sdk.actions.openUrl({
            url: `https://warpcast.com/~/compose?text=${encodeURIComponent(shareText)}`,
          });
        } catch {
          await navigator.clipboard.writeText(shareText);
        }
      } else {
        await navigator.clipboard.writeText(shareText);
      }

      if (imageCopied) {
        toast.success("Screenshot and cast text copied! Paste them into Farcaster.");
      } else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = "web3-jobs-match.png";
        link.click();
        toast.success("Image downloaded and cast text copied! Share it on Farcaster.");
      }
    } catch (error) {
      console.error("Failed to share result", error);
      toast.error("Failed to prepare share. Please try again.");
    }
  }, [context, meme, matchedJobs.length, toast]);

  const counts = useMemo(
    () => ({
      meme: JOB_MEMES.length,
      real: matchedJobs.length,
    }),
    [matchedJobs.length]
  );

  return (
    <>
      <JobMatchWelcome
        step={step}
        context={context}
        meme={meme}
        matchedJobs={matchedJobs}
        counts={counts}
        onAnalyzeAgain={handleAnalyzeAgain}
        onShare={handleShare}
        resultRef={resultRef}
      />
      <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />
    </>
  );
}

