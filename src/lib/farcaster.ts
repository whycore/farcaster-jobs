import { sdk } from "@farcaster/miniapp-sdk";

export interface FarcasterContext {
  fid: number;
  username?: string;
  displayName?: string;
  accountAddress?: string;
  pfpUrl?: string; // Profile picture URL
}

let sdkInitialized = false;

/**
 * Initialize Farcaster SDK
 * Call this once when app starts
 */
export async function initializeFarcasterSDK(): Promise<void> {
  if (sdkInitialized) return;
  
  try {
    await sdk.actions.ready();
    sdkInitialized = true;
  } catch (error) {
    console.warn("Farcaster SDK initialization failed (might be running outside Base App):", error);
    // Continue anyway - app can work without Farcaster context
  }
}

/**
 * Get Farcaster context (fid, username, wallet address)
 * Returns null if not in Farcaster/Base App environment
 */
export async function getFarcasterContext(): Promise<FarcasterContext | null> {
  try {
    if (!sdkInitialized) {
      await initializeFarcasterSDK();
    }
    
    const context = sdk.context;
    
    const rawUsername = (context as any).user?.username;
    const rawDisplayName = (context as any).user?.displayName;
    
    const username = (rawUsername && (typeof rawUsername === 'string' || typeof rawUsername === 'number'))
      ? String(rawUsername).trim() || undefined
      : undefined;
    
    const displayName = (rawDisplayName && (typeof rawDisplayName === 'string' || typeof rawDisplayName === 'number'))
      ? String(rawDisplayName).trim() || undefined
      : undefined;
    
    const accountAddress = (context as any).account?.address;
    
    // Get profile picture URL
    const pfpUrl = (context as any).user?.pfpUrl || (context as any).user?.avatarUrl;
    // Fallback: use Warpcast avatar URL if username exists
    const fallbackPfpUrl = username 
      ? `https://warpcast.com/avatar/${username}`
      : undefined;
    
    // Safely extract fid
    const rawFid = (context as any).fid;
    const fid = typeof rawFid === 'number' && rawFid > 0 ? rawFid : 0;
    
    return {
      fid,
      username,
      displayName,
      accountAddress: typeof accountAddress === 'string' ? accountAddress : undefined,
      pfpUrl: typeof pfpUrl === 'string' ? pfpUrl : fallbackPfpUrl,
    };
  } catch (error) {
    console.warn("Failed to get Farcaster context:", error);
    return null;
  }
}

