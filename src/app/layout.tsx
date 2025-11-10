import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://farcasterjobs.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "Farcaster Web3 Jobs Center",
  description: "Curated Farcaster-friendly Web3, blockchain, and crypto job opportunities.",
  openGraph: {
    title: "Farcaster Web3 Jobs Center",
    description: "Curated Farcaster-friendly Web3, blockchain, and crypto job opportunities.",
    type: "website",
    url: APP_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
        <meta name="theme-color" content="#8A63D2" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta
          name="fc:miniapp"
          content={JSON.stringify({
            version: "next",
            imageUrl: `${APP_URL}/og-image.png`,
            button: {
              title: "Browse Jobs",
              action: {
                type: "launch_miniapp",
                name: "Farcaster Web3 Jobs Center",
                url: APP_URL,
              },
            },
          })}
        />
      </head>
      <body>
        <ErrorBoundary>
          <Providers>{children}</Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}

