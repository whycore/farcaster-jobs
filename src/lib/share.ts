import { Web3Job, formatLocation, formatSalary } from "./jobs";
import { sdk } from "@farcaster/miniapp-sdk";

/**
 * Share job to Farcaster cast
 */
export async function shareJobToFarcaster(job: Web3Job): Promise<void> {
  try {
    const salaryDisplay = formatSalary(
      job.salary,
      job.salary_min,
      job.salary_max,
      job.salary_currency
    );

    const location = formatLocation(job.country, job.city);
    
    // Format cast text
    let castText = `🚀 ${job.title}\n\n`;
    castText += `🏢 ${job.company}\n`;
    castText += `📍 ${location}\n`;
    
    if (salaryDisplay) {
      castText += `💰 ${salaryDisplay}\n`;
    }
    
    if (job.tags && job.tags.length > 0) {
      const tagsText = job.tags.slice(0, 3).map(tag => `#${tag.replace(/\s+/g, '')}`).join(' ');
      castText += `\n${tagsText}\n`;
    }
    
    castText += `\n🔗 Apply: ${job.apply_url}`;
    castText += `\n\n#web3jobs #web3 #jobs`;

    // Use Farcaster SDK to open share dialog
    // Note: This might need to be adjusted based on actual SDK API
    if (typeof window !== 'undefined' && (window as any).farcaster) {
      // If SDK has share method
      await (sdk as any).actions?.share?.({
        text: castText,
      });
    } else {
      // Fallback: Copy to clipboard and show message
      await navigator.clipboard.writeText(castText);
      throw new Error("Cast text copied to clipboard! Paste it in Farcaster to share.");
    }
  } catch (error: any) {
    // If share fails, fallback to clipboard
    try {
      const salaryDisplay = formatSalary(
        job.salary,
        job.salary_min,
        job.salary_max,
        job.salary_currency
      );
      const location = formatLocation(job.country, job.city);
      
      let castText = `🚀 ${job.title}\n\n`;
      castText += `🏢 ${job.company}\n`;
      castText += `📍 ${location}\n`;
      
      if (salaryDisplay) {
        castText += `💰 ${salaryDisplay}\n`;
      }
      
      castText += `\n🔗 ${job.apply_url}`;
      castText += `\n\n#web3jobs #web3 #jobs`;

      await navigator.clipboard.writeText(castText);
      throw new Error("Cast text copied to clipboard! Paste it in Farcaster to share.");
    } catch (clipboardError) {
      throw new Error("Failed to share job. Please try again.");
    }
  }
}

