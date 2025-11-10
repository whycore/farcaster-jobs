import { Web3Job } from "./jobs";
import { FarcasterContext } from "./farcaster";

/**
 * Crypto/Web3 job memes for entertainment - funny and slightly unhinged.
 */
export const JOB_MEMES = [
  {
    id: 1,
    title: "The DeFi Degenerate",
    description: "You yield farm in your sleep, stake on the toilet, and check APYs before brushing your teeth. Gas fees cost more than rent, but you're still bullish.",
    tags: ["defi", "yield", "farming"],
  },
  {
    id: 2,
    title: "The NFT Collector",
    description: "You own 500 JPEGs, zero coding skills, and absolute conviction that Bored Ape #69420 will pay off someday. Copium is a strategy.",
    tags: ["nft", "art", "collector"],
  },
  {
    id: 3,
    title: "The Smart Contract Wizard",
    description: "You read Solidity fluently but can't read the air-conditioner manual. Deploying a contract is easy, setting up a printer is impossible.",
    tags: ["solidity", "smart-contract", "developer"],
  },
  {
    id: 4,
    title: "The Crypto Influencer",
    description: "Job description: shill coins, moon bags, maybe rug pull. Salary is paid in tokens that don't exist yet. Risk? Never heard of her.",
    tags: ["marketing", "social", "community"],
  },
  {
    id: 5,
    title: "The MEV Bot Builder",
    description: "You front-run transactions, front-run your friends, and front-run food orders. If it's not profitable, why bother?",
    tags: ["mev", "trading", "bot"],
  },
  {
    id: 6,
    title: "The DAO Contributor",
    description: "You vote on DAO proposals more than you vote IRL. Governance tokens are your ID. Democracy? It's DAO-cracy now.",
    tags: ["dao", "governance", "community"],
  },
  {
    id: 7,
    title: "The Layer 2 Maximalist",
    description: "Everything belongs on Base. Eating on Base, sleeping on Base, dating on Base. Ethereum mainnet? That's for boomers.",
    tags: ["layer2", "scaling", "base"],
  },
  {
    id: 8,
    title: "The Token Engineer",
    description: "You design tokenomics that confuse everyone and still trigger FOMO. Whitepaper: 100 pages. Utility: pending. Marketing: immaculate.",
    tags: ["tokenomics", "economics", "design"],
  },
  {
    id: 9,
    title: "The Bridge Builder",
    description: "You connect more blockchains than human relationships. Cross-chain bridge? Easy. Crossing the street? Send help.",
    tags: ["bridge", "cross-chain", "infrastructure"],
  },
  {
    id: 10,
    title: "The ZK Proof Prover",
    description: "You prove things nobody understands, including yourself. Zero-knowledge? More like zero-understanding.",
    tags: ["zk", "privacy", "cryptography"],
  },
  {
    id: 11,
    title: "The Meme Coin Creator",
    description: "You mint tokens from memes, profit from FOMO, and rug out of stress. Business model: pump, dump, repeat.",
    tags: ["meme", "token", "community"],
  },
  {
    id: 12,
    title: "The Validator",
    description: "You stake tokens, reputation, and relationships. Slashing risk? Worth it. APY > emotions.",
    tags: ["staking", "validator", "infrastructure"],
  },
  {
    id: 13,
    title: "The DEX Trader",
    description: "You swap tokens faster than you swap partners. Slippage tolerance: 50%. Risk management: couldn't be me.",
    tags: ["dex", "trading", "defi"],
  },
  {
    id: 14,
    title: "The Wallet Developer",
    description: "You build wallets that hold more than tokens: they hold dreams, rugs, and unresolved trauma. Security? Trust me, bro.",
    tags: ["wallet", "infrastructure", "security"],
  },
  {
    id: 15,
    title: "The GameFi Builder",
    description: "You build games that are pay-to-win, play-to-earn, and mostly pay-to-lose. Fun is optional; token sinks are mandatory.",
    tags: ["gaming", "nft", "metaverse"],
  },
  {
    id: 16,
    title: "The Crypto Journalist",
    description: "You write crypto news that triggers FOMO while never buying the dip yourself. Journalistic integrity? Optional.",
    tags: ["content", "writing", "media"],
  },
  {
    id: 17,
    title: "The Protocol Designer",
    description: "You design protocols that look elegant on paper and give developers migraines. Implementation? That's someone else's sprint.",
    tags: ["protocol", "design", "architecture"],
  },
  {
    id: 18,
    title: "The Community Manager",
    description: "You mod Discord, ban FUD, and shill updates at 3 a.m. Mental health is down only, community metrics are up only.",
    tags: ["community", "moderation", "social"],
  },
  {
    id: 19,
    title: "The On-Chain Detective",
    description: "You track wallets like a true-chain CSI. You know who's behind that multisig before they even tweet their alibi.",
    tags: ["analytics", "security", "compliance"],
  },
  {
    id: 20,
    title: "The Airdrop Hunter",
    description: "You click every testnet, join every Discord, and farm every quest. Wallet looks empty, but the hopium is priceless.",
    tags: ["airdrop", "quest", "testnet"],
  },
];

/**
 * Analyze Farcaster profile and return the matching job meme.
 */
export function analyzeProfile(context: FarcasterContext | null): typeof JOB_MEMES[0] {
  if (!context) {
    // Default for guest users
    return JOB_MEMES[Math.floor(Math.random() * JOB_MEMES.length)];
  }

  // Simple matching based on username/displayName keywords
  const profileText = `${context.username || ""} ${context.displayName || ""}`.toLowerCase();
  
  // Match based on keywords
  const matches = JOB_MEMES.map((meme) => {
    let score = 0;
    meme.tags.forEach((tag) => {
      if (profileText.includes(tag)) {
        score += 1;
      }
    });
    return { meme, score };
  });

  // Sort by score, pick highest
  matches.sort((a, b) => b.score - a.score);
  
  // If there is a match, return the highest, else random
  if (matches[0].score > 0) {
    return matches[0].meme;
  }
  
  // Fallback: random based on FID for consistency
  const seed = context.fid || 0;
  return JOB_MEMES[seed % JOB_MEMES.length];
}

/**
 * Match jobs based on profile and meme
 */
export function matchJobs(
  allJobs: Web3Job[],
  meme: typeof JOB_MEMES[0],
  count: number = 20
): Web3Job[] {
  if (allJobs.length === 0) return [];
  
  // Score jobs based on the meme tags
  const scoredJobs = allJobs.map((job) => {
    let score = 0;
    const jobTags = (job.tags || []).map((t) => t.toLowerCase());
    const jobTitle = (job.title || "").toLowerCase();
    const jobDescription = (job.description || "").toLowerCase();
    const jobText = `${jobTitle} ${jobDescription}`.toLowerCase();
    
    // Check tag matches
    meme.tags.forEach((memeTag) => {
      if (jobTags.includes(memeTag.toLowerCase())) {
        score += 3;
      }
      if (jobText.includes(memeTag.toLowerCase())) {
        score += 1;
      }
    });
    
    // Bonus for remote-friendly jobs (check location)
    const locationLower = (job.location || "").toLowerCase();
    if (locationLower.includes("remote") || locationLower.includes("anywhere")) {
      score += 1;
    }
    
    // Bonus for recent jobs
    const daysAgo = job.date_epoch 
      ? (Date.now() / 1000 - job.date_epoch) / 86400 
      : 999;
    if (daysAgo < 7) score += 2;
    else if (daysAgo < 30) score += 1;
    
    return { job, score };
  });
  
  // Sort by score, then by date
  scoredJobs.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return (b.job.date_epoch || 0) - (a.job.date_epoch || 0);
  });
  
  // Take top N, but ensure we have variety
  const selected: Web3Job[] = [];
  const seenCompanies = new Set<string>();
  
  for (const { job } of scoredJobs) {
    if (selected.length >= count) break;
    
    // Add variety: don't add too many from same company
    const companyKey = (job.company || "").toLowerCase();
    if (!seenCompanies.has(companyKey) || selected.length < count * 0.7) {
      selected.push(job);
      seenCompanies.add(companyKey);
    }
  }
  
  // Fill remaining slots with top scored jobs
  for (const { job } of scoredJobs) {
    if (selected.length >= count) break;
    if (!selected.find((j) => j.id === job.id)) {
      selected.push(job);
    }
  }
  
  return selected.slice(0, count);
}

/**
 * Generate share text for job match results
 */
export function generateShareText(
  context: FarcasterContext | null,
  meme: typeof JOB_MEMES[0],
  jobCount: number
): string {
  const userName = context?.displayName || context?.username || "Crypto Bro";
  
  return `✨ Abracadabra! ✨

${userName} is a ${meme.title}!

${meme.description}

Found ${jobCount} perfect Web3 jobs for me! 🚀

Check out Farcaster Web3 Jobs Center to find your match! 👇`;
}

