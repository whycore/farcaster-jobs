export interface Web3Job {
  id: string;
  title: string;
  date: string;
  date_epoch: number;
  country: string;
  city: string;
  company: string;
  location: string;
  apply_url: string;
  tags: string[];
  description: string;
  salary?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
}

export interface JobsApiResponse {
  jobs: Web3Job[];
  total: number;
}

const WEB3_JOBS_API_BASE = "https://web3.career/api/v1";
const API_TOKEN = process.env.NEXT_PUBLIC_WEB3_JOBS_API_TOKEN || "ae7SbF1AAzupAmXRGkPZpF4bcBNWSXLa";

export interface JobsQueryParams {
  remote?: boolean;
  limit?: number;
  country?: string;
  tag?: string;
  show_description?: boolean;
}

/**
 * Fetch web3 jobs from API
 */
export async function fetchWeb3Jobs(params: JobsQueryParams = {}): Promise<Web3Job[]> {
  try {
    const queryParams = new URLSearchParams({
      token: API_TOKEN,
      ...(params.remote !== undefined && { remote: String(params.remote) }),
      ...(params.limit && { limit: String(params.limit) }),
      ...(params.country && { country: params.country }),
      ...(params.tag && { tag: params.tag }),
      ...(params.show_description !== undefined && { show_description: String(params.show_description) }),
    });

    const url = `${WEB3_JOBS_API_BASE}?${queryParams.toString()}`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch jobs: ${response.statusText}`);
    }

    const data = await response.json();
    
    // API returns array where jobs start at index 2
    const jobs = data[2] as Web3Job[];
    
    return jobs || [];
  } catch (error) {
    console.error("Error fetching web3 jobs:", error);
    return [];
  }
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format date and time to readable string with time
 */
export function formatDateTime(dateString: string | number): string {
  const date = typeof dateString === 'number' 
    ? new Date(dateString * 1000) // If epoch timestamp
    : new Date(dateString);
  
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Get relative time string (e.g., "10 minutes ago", "2 hours ago")
 */
export function timeAgo(dateString: string | number): string {
  const date = typeof dateString === 'number' 
    ? new Date(dateString * 1000) // If epoch timestamp
    : new Date(dateString);
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return "just now";
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} week${diffInWeeks > 1 ? "s" : ""} ago`;
  }
  
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
  }
  
  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`;
}

/**
 * Format location string
 */
export function formatLocation(country: string, city: string): string {
  if (city && country) {
    return `${city}, ${country}`;
  }
  return country || city || "Remote";
}

/**
 * Decode HTML entities (server-safe)
 */
function decodeHtmlEntities(text: string): string {
  const entityMap: { [key: string]: string } = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
  };
  
  return text.replace(/&(#?\w+);/g, (match, entity) => {
    // Handle numeric entities like &#39;
    if (entity.startsWith('#')) {
      const num = entity.startsWith('#x') 
        ? parseInt(entity.substring(2), 16) 
        : parseInt(entity.substring(1), 10);
      return isNaN(num) ? match : String.fromCharCode(num);
    }
    // Handle named entities
    return entityMap[match] || match;
  });
}

/**
 * Clean HTML tags and entities from description
 */
export function cleanDescription(description: string): string {
  if (!description) return "";
  
  // Remove HTML tags
  let cleaned = description.replace(/<[^>]*>/g, " ");
  
  // Decode HTML entities
  cleaned = decodeHtmlEntities(cleaned);
  
  // Clean up whitespace
  cleaned = cleaned
    .replace(/\s+/g, " ") // Multiple spaces to single space
    .replace(/\n\s*\n/g, "\n") // Multiple newlines to single
    .trim();
  
  return cleaned;
}

/**
 * Truncate text to specified length
 */
export function truncateText(text: string, maxLength: number = 200): string {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + "...";
}

/**
 * Format salary display
 */
export function formatSalary(
  salary?: string,
  salaryMin?: number,
  salaryMax?: number,
  salaryCurrency?: string
): string | null {
  // If there's a direct salary string, use it
  if (salary) {
    return salary;
  }

  // If we have min/max salary
  if (salaryMin !== undefined || salaryMax !== undefined) {
    const currency = salaryCurrency || "USD";
    const currencySymbol = getCurrencySymbol(currency);
    
    if (salaryMin !== undefined && salaryMax !== undefined) {
      return `${currencySymbol}${formatNumber(salaryMin)} - ${currencySymbol}${formatNumber(salaryMax)}`;
    } else if (salaryMin !== undefined) {
      return `${currencySymbol}${formatNumber(salaryMin)}+`;
    } else if (salaryMax !== undefined) {
      return `Up to ${currencySymbol}${formatNumber(salaryMax)}`;
    }
  }

  return null;
}

/**
 * Get currency symbol
 */
function getCurrencySymbol(currency: string): string {
  const symbols: { [key: string]: string } = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CAD: "C$",
    AUD: "A$",
    CHF: "CHF",
    CNY: "¥",
    INR: "₹",
    SGD: "S$",
  };
  return symbols[currency.toUpperCase()] || currency.toUpperCase() + " ";
}

/**
 * Format number with commas
 */
function formatNumber(num: number): string {
  return num.toLocaleString("en-US");
}

