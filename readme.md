# 📱 Panduan Build Mini App untuk Base & Farcaster

Dokumentasi lengkap untuk membangun mini app baru yang terintegrasi dengan Farcaster dan Base App.

---

## 📋 Daftar Isi

1. [Persyaratan & Prerequisites](#persyaratan--prerequisites)
2. [Setup Development Environment](#setup-development-environment)
3. [Instalasi Dependencies](#instalasi-dependencies)
4. [Konfigurasi Project](#konfigurasi-project)
5. [Integrasi dengan Farcaster/BaseApp](#integrasi-dengan-farcasterbaseapp)
6. [Setup Manifest File](#setup-manifest-file)
7. [Deployment](#deployment)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Persyaratan & Prerequisites

### 1. Development Environment

#### Software yang Diperlukan:
- **Node.js**: Version 18+ (disarankan 20+)
  ```bash
  node --version  # Check version
  ```
- **npm** atau **pnpm**: Package manager
  ```bash
  npm --version
  # atau
  pnpm --version
  ```
- **Git**: Version control
  ```bash
  git --version
  ```

#### Code Editor:
- **VS Code** atau **Cursor** dengan extensions:
  - ESLint
  - Prettier
  - Solidity (jika akan edit smart contract)

### 2. Blockchain & Wallet Setup

#### Base Network:
- **Wallet**: MetaMask / Coinbase Wallet / Base Account
- **Base Sepolia Testnet**: 
  - Add network: https://chainlist.org/chain/84532
  - Get testnet ETH dari faucet: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- **Base Mainnet** (untuk production):
  - Add network: https://chainlist.org/chain/8453

#### Tools:
- **BaseScan**: Explorer untuk Base network
  - Sepolia: https://sepolia.basescan.org
  - Mainnet: https://basescan.org

### 3. IPFS Storage Setup

Pilih salah satu:
- **NFT.Storage** (Recommended untuk start)
  - Sign up: https://nft.storage/
  - Get API token
- **Pinata**
  - Sign up: https://www.pinata.cloud/
  - Get API key & secret
- **Infura IPFS**
  - Sign up: https://infura.io/
  - Create IPFS project

### 4. Base Build Account

- **Base Build Account**: 
  - Sign up / Login: https://build.base.org/ (atau via Base App)
  - Connect wallet untuk verify ownership
  - Akan digunakan untuk sign manifest

### 5. Domain & Hosting (Production)

- **Domain**: (Optional, bisa pakai Vercel/Netlify subdomain)
- **Hosting Provider**: Pilih salah satu:
  - **Vercel** (Recommended untuk Next.js)
  - **Netlify**
  - **Cloudflare Pages**
  - Lainnya (harus support HTTPS)

### 6. Image Assets

- **Game Icon**: 1024×1024 PNG
- **Splash Image**: 200×200px (recommended)
- **Hero Image**: 1200×630px (1.91:1 ratio)
- **Screenshots**: 3 images, portrait 1284×2778px
- **OG Image**: 1200×630px

---

## 🛠️ Setup Development Environment

### Step 1: Create Next.js Project

```bash
# Menggunakan create-next-app
npx create-next-app@latest my-miniapp --typescript --tailwind --app

# Atau menggunakan create-onchain (jika tersedia)
npx create-onchain@latest --mini
```

### Step 2: Navigate ke Project Directory

```bash
cd my-miniapp
```

---

## 📦 Instalasi Dependencies

### Dependencies Utama

```bash
# Farcaster & Base App Integration
npm install @farcaster/miniapp-sdk @farcaster/miniapp-wagmi-connector

# Wagmi & Viem untuk Web3
npm install wagmi viem @tanstack/react-query

# IPFS Storage (pilih salah satu)
npm install @lighthouse-web3/sdk
# atau
npm install nft.storage
# atau
npm install pinata

# UI Components (optional)
npm install lucide-react
npm install onchainkit
```

### Dev Dependencies

```bash
# Hardhat untuk Smart Contract (jika diperlukan)
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install --save-dev @openzeppelin/contracts
npm install --save-dev dotenv
```

### Package.json Example

```json
{
  "dependencies": {
    "@farcaster/miniapp-sdk": "^0.2.1",
    "@farcaster/miniapp-wagmi-connector": "^1.1.0",
    "@tanstack/react-query": "^5.90.6",
    "next": "16.0.1",
    "react": "19.2.0",
    "react-dom": "19.2.0",
    "viem": "^2.38.6",
    "wagmi": "^2.19.2"
  }
}
```

---

## ⚙️ Konfigurasi Project

### 1. Environment Variables

Buat file `.env.local` di root project:

```bash
# Base Network
NEXT_PUBLIC_CHAIN_ID=84532  # Base Sepolia (testnet)
# NEXT_PUBLIC_CHAIN_ID=8453  # Base Mainnet (production)

# App URL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# NFT Contract Address (akan diisi setelah deploy)
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000

# IPFS Storage
NEXT_PUBLIC_NFT_STORAGE_TOKEN=your_nft_storage_token
# atau
NEXT_PUBLIC_LIGHTHOUSE_API_KEY=your_lighthouse_key

# Deployer Private Key (untuk deploy contract, tanpa prefix 0x)
DEPLOYER_PRIVATE_KEY=your_private_key_here

# (Optional) BaseScan API Key untuk verify contract
BASESCAN_API_KEY=your_basescan_api_key
```

### 2. Setup Wagmi Config

Buat file `src/config/wagmi.ts`:

```typescript
import { createConfig, http, fallback } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { farcasterMiniApp } from "@farcaster/miniapp-wagmi-connector";
import { injected } from "wagmi/connectors";

// Base Sepolia RPC endpoints dengan fallback
const baseSepoliaRpcUrls = [
  "https://sepolia.base.org",
  "https://base-sepolia-rpc.publicnode.com",
  "https://base-sepolia.gateway.tenderly.co",
] as const;

export const wagmiConfig = createConfig({
  chains: [baseSepolia, base],
  connectors: [
    farcasterMiniApp(), // Primary connector untuk Base App / Farcaster
    injected(), // Fallback untuk browser wallet (MetaMask, dll)
  ],
  transports: {
    [baseSepolia.id]: fallback(
      baseSepoliaRpcUrls.map(url => 
        http(url, {
          retryCount: 3,
          retryDelay: 1000,
          timeout: 15000,
        })
      )
    ),
    [base.id]: http(),
  },
});
```

### 3. Setup Farcaster SDK

Buat file `src/lib/farcaster.ts`:

```typescript
import { sdk } from "@farcaster/miniapp-sdk";

export interface FarcasterContext {
  fid: number;
  username?: string;
  displayName?: string;
  accountAddress?: string;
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
    
    return {
      fid: (context as any).fid || 0,
      username,
      displayName,
      accountAddress: typeof accountAddress === 'string' ? accountAddress : undefined,
    };
  } catch (error) {
    console.warn("Failed to get Farcaster context:", error);
    return null;
  }
}
```

### 4. Setup Providers

Update `src/app/providers.tsx`:

```typescript
"use client";

import { ReactNode, useEffect } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wagmiConfig } from "@/config/wagmi";
import { initializeFarcasterSDK } from "@/lib/farcaster";

const queryClient = new QueryClient();

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Initialize Farcaster SDK when app loads
    initializeFarcasterSDK().catch(console.error);
  }, []);

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
```

### 5. Update Root Layout

Update `src/app/layout.tsx`:

```typescript
import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "Your Mini App Name",
  description: "Your app description",
  // ... other metadata
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

---

## 🔗 Integrasi dengan Farcaster/BaseApp

### 1. Initialize Farcaster SDK

Farcaster SDK harus di-initialize saat app pertama kali load. Ini akan:
- Hide loading splash screen di Base App
- Enable access ke Farcaster context (user info, wallet, dll)

**Lokasi**: Sudah di-handle di `src/app/providers.tsx` dengan memanggil `initializeFarcasterSDK()`

### 2. Mengakses Farcaster Context

Gunakan function `getFarcasterContext()` untuk mendapatkan user information:

```typescript
import { getFarcasterContext } from "@/lib/farcaster";

// Di dalam component
const context = await getFarcasterContext();

if (context) {
  console.log("FID:", context.fid);
  console.log("Username:", context.username);
  console.log("Display Name:", context.displayName);
  console.log("Wallet Address:", context.accountAddress);
}
```

### 3. Wallet Integration dengan Wagmi

Farcaster Mini App connector sudah ter-setup di Wagmi config. Untuk connect wallet:

```typescript
"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";

export function WalletButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const farcasterConnector = connectors.find(
    (c) => c.id === "farcasterMiniApp"
  );

  if (isConnected) {
    return (
      <div>
        <p>Connected: {address}</p>
        <button onClick={() => disconnect()}>Disconnect</button>
      </div>
    );
  }

  return (
    <button onClick={() => connect({ connector: farcasterConnector })}>
      Connect Wallet
    </button>
  );
}
```

### 4. Menggunakan Wallet untuk Transactions

```typescript
"use client";

import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";

export function MintButton() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleMint = () => {
    writeContract({
      address: "0x...", // Your contract address
      abi: [...], // Your contract ABI
      functionName: "mint",
      args: [address],
    });
  };

  return (
    <button 
      onClick={handleMint}
      disabled={isPending || isConfirming}
    >
      {isPending ? "Confirming..." : isConfirming ? "Minting..." : "Mint NFT"}
    </button>
  );
}
```

### 5. Error Handling

App harus bisa handle case ketika tidak berjalan di Base App environment:

```typescript
const context = await getFarcasterContext();

if (!context) {
  // App berjalan di browser biasa, bukan di Base App
  // Tampilkan fallback UI atau redirect
  return <div>Please open this app in Base App</div>;
}
```

---

## 📄 Setup Manifest File

Manifest file diperlukan agar Base App bisa mengenali dan menampilkan mini app Anda.

### 1. Create Manifest File

Buat file di: `public/.well-known/farcaster.json`

```json
{
  "accountAssociation": {
    "header": "eyJ...",
    "payload": "eyJ...",
    "signature": "0x..."
  },
  "baseBuilder": {
    "ownerAddress": "0x..."
  },
  "miniapp": {
    "version": "1",
    "name": "Your App Name",
    "homeUrl": "https://your-app.vercel.app",
    "iconUrl": "https://your-app.vercel.app/icon.png",
    "splashImageUrl": "https://your-app.vercel.app/splash.png",
    "splashBackgroundColor": "#000000",
    "primaryCategory": "games",
    "tags": ["puzzle", "nft", "blockchain"],
    "subtitle": "Short description",
    "description": "Full description of your app (max 170 chars)",
    "tagline": "Your tagline",
    "heroImageUrl": "https://your-app.vercel.app/hero.png",
    "screenshotUrls": [
      "https://your-app.vercel.app/screenshot1.png",
      "https://your-app.vercel.app/screenshot2.png",
      "https://your-app.vercel.app/screenshot3.png"
    ],
    "ogTitle": "OG Title",
    "ogDescription": "OG Description",
    "ogImageUrl": "https://your-app.vercel.app/og-image.png",
    "noindex": false
  }
}
```

### 2. Sign Manifest (Account Association)

**Ini adalah step penting untuk verify domain ownership:**

1. **Akses Base Build Account Association Tool**:
   - Via Base App: Navigate ke Base Build section
   - Atau via web: https://build.base.org/ (jika tersedia)

2. **Sign Manifest**:
   - Paste domain mini app Anda (contoh: `my-app.vercel.app`)
   - Click "Submit"
   - Click "Verify"
   - Sign transaction dengan wallet Anda

3. **Copy Account Association Fields**:
   - Copy `header`, `payload`, dan `signature` yang di-generate
   - Paste ke `accountAssociation` object di manifest file

4. **Update Base Builder Address**:
   - Set `baseBuilder.ownerAddress` ke wallet address yang digunakan untuk sign

### 3. Manifest Field Requirements

#### Required Fields:
- `version`: Harus `"1"`
- `name`: Max 32 characters
- `homeUrl`: HTTPS URL, max 1024 chars
- `iconUrl`: PNG 1024×1024, HTTPS
- `splashImageUrl`: HTTPS, recommended 200×200px
- `splashBackgroundColor`: Hex color code
- `primaryCategory`: Salah satu dari: `games`, `social`, `finance`, `utility`, `productivity`, `health-fitness`, `news-media`, `music`, `shopping`, `education`, `developer-tools`, `entertainment`, `art-creativity`
- `tags`: Max 5 tags, ≤20 chars each, lowercase, no spaces/emojis

#### Optional Fields:
- `subtitle`: Max 30 chars
- `description`: Max 170 chars
- `tagline`: Max 30 chars
- `heroImageUrl`: 1200×630px (1.91:1 ratio)
- `screenshotUrls`: Max 3, portrait 1284×2778px recommended
- `ogTitle`: Max 30 chars
- `ogDescription`: Max 100 chars
- `ogImageUrl`: 1200×630px (1.91:1 ratio)
- `noindex`: Set `true` untuk development/staging

### 4. Add Embed Metadata (Optional)

Untuk rich embeds saat app di-share, tambahkan di `src/app/layout.tsx`:

```typescript
<head>
  <meta name="fc:miniapp" content={JSON.stringify({
    version: "next",
    imageUrl: "https://your-app.com/embed-image.png",
    button: {
      title: "Play Now",
      action: {
        type: "launch_miniapp",
        name: "Your App Name",
        url: "https://your-app.com"
      }
    }
  })} />
</head>
```

---

## 🚀 Deployment

### 1. Deploy ke Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Atau connect via GitHub dan deploy otomatis
```

**Environment Variables di Vercel**:
- Tambahkan semua variables dari `.env.local` ke Vercel dashboard
- Set `NEXT_PUBLIC_APP_URL` ke production URL

### 2. Deploy ke Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

### 3. Verify Manifest Accessibility

Setelah deploy, pastikan manifest bisa diakses:
```
https://your-app.vercel.app/.well-known/farcaster.json
```

### 4. Preview di Base App

1. Gunakan Base Build Preview tool
2. Add URL app Anda
3. Validate:
   - Manifest accessibility
   - Account association credentials
   - Embeds dan launch button
   - Metadata dari manifest

### 5. Publish Mini App

1. Create post di Base App dengan app URL
2. Base App akan otomatis:
   - Index manifest
   - Verify account association
   - Make app discoverable

---

## 🔧 Troubleshooting

### 1. Farcaster SDK tidak ter-initialize

**Problem**: `sdk.actions.ready()` gagal

**Solution**:
- Pastikan app berjalan di Base App environment
- Check console untuk error messages
- App tetap bisa berjalan tanpa Farcaster context (untuk development)

### 2. Manifest tidak terdeteksi

**Problem**: Base App tidak bisa menemukan manifest

**Solution**:
- Pastikan file ada di `public/.well-known/farcaster.json`
- Pastikan URL accessible: `https://your-domain.com/.well-known/farcaster.json`
- Check CORS headers jika diperlukan
- Pastikan menggunakan HTTPS

### 3. Account Association gagal

**Problem**: Signature tidak valid

**Solution**:
- Pastikan domain di manifest sama dengan domain yang di-sign
- Pastikan `baseBuilder.ownerAddress` sesuai dengan wallet yang digunakan
- Re-sign manifest jika domain berubah

### 4. Wallet tidak connect

**Problem**: Farcaster connector tidak bekerja

**Solution**:
- Pastikan app berjalan di Base App
- Check Wagmi config, pastikan `farcasterMiniApp()` connector ada
- Fallback ke `injected()` connector untuk browser wallet

### 5. RPC Connection Error

**Problem**: Gagal connect ke Base network

**Solution**:
- Gunakan fallback RPC endpoints (sudah di-setup di wagmi config)
- Check network connectivity
- Try different RPC provider

---

## 📚 Resources & Links

### Documentation:
- [Base Mini Apps Docs](https://docs.base.org/mini-apps)
- [Farcaster Mini App SDK](https://github.com/farcasterxyz/miniapp-sdk)
- [Wagmi Documentation](https://wagmi.sh)
- [Next.js Documentation](https://nextjs.org/docs)

### Tools:
- [Base Build](https://build.base.org/)
- [BaseScan Explorer](https://basescan.org)
- [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet)
- [NFT.Storage](https://nft.storage/)

### Community:
- Base Discord
- Farcaster Channels

---

## ✅ Checklist Sebelum Launch

- [ ] Environment variables sudah di-setup
- [ ] Farcaster SDK ter-initialize dengan benar
- [ ] Wagmi config sudah ter-setup
- [ ] Manifest file sudah dibuat dan accessible
- [ ] Account association sudah di-sign
- [ ] Base builder address sudah di-set
- [ ] Semua image assets sudah di-upload (icon, splash, hero, screenshots)
- [ ] App sudah di-deploy ke production
- [ ] Manifest URL accessible via HTTPS
- [ ] Preview di Base App berhasil
- [ ] Wallet connection berfungsi
- [ ] Smart contract sudah di-deploy (jika diperlukan)
- [ ] Contract address sudah di-update di env variables
- [ ] Testing end-to-end flow berhasil

---

## 🎉 Selesai!

Setelah semua checklist selesai, mini app Anda siap untuk di-publish dan digunakan di Base App!

**Happy Building! 🚀**

---

## 🤖 Auto Cast / Auto Post di Farcaster

### Apakah Memungkinkan?

**Ya, memungkinkan!** Farcaster menyediakan beberapa cara untuk melakukan auto cast (posting otomatis):

1. **Direct Cast API** (Warpcast) - API khusus untuk mengirim cast langsung
2. **Farcaster Hub gRPC API** - Menggunakan Hub protocol untuk membuat cast
3. **SDK Libraries** - Library seperti `@farcaster/hub-nodejs` atau `farcaster-py`

### ⚠️ Catatan Penting

- **Farcaster Client API** (`https://api.farcaster.xyz`) yang ada di dokumentasi yang Anda berikan **TIDAK menyediakan endpoint untuk membuat cast**. API tersebut hanya untuk membaca data (channels, casts, reactions, dll).
- Untuk **membuat cast**, Anda perlu menggunakan:
  - **Direct Cast API** dari Warpcast (paling mudah)
  - **Hub gRPC API** (lebih kompleks tapi lebih fleksibel)

---

## 🚀 Implementasi Auto Cast untuk Web3 Jobs

### Opsi 1: Menggunakan Direct Cast API (Recommended)

Direct Cast API adalah cara termudah untuk auto cast. API ini disediakan oleh Warpcast.

#### Step 1: Dapatkan API Key

1. Login ke **Warpcast Developers**: https://warpcast.com/~/developers
2. Buat **Direct Cast API Key**
3. Simpan API key dengan aman

#### Step 2: Setup Project

```bash
# Install dependencies
npm install axios dotenv
# atau
npm install node-fetch dotenv
```

#### Step 3: Buat Script Auto Cast

Buat file `scripts/autoCast.js`:

```javascript
const axios = require('axios');
require('dotenv').config();

const WARPCAST_API_URL = 'https://api.warpcast.com/v2/ext-signed-cast-action';

/**
 * Auto cast web3 job posting
 * @param {Object} jobData - Data job dari API Anda
 */
async function autoCastJob(jobData) {
  try {
    // Format pesan cast
    const castText = formatJobCast(jobData);
    
    // Prepare request
    const response = await axios.post(
      WARPCAST_API_URL,
      {
        text: castText,
        // Optional: parentUrl untuk channel
        parentUrl: 'https://farcaster.xyz/~/channel/web3-jobs',
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.WARPCAST_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ Cast berhasil:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error casting:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Format job data menjadi teks cast yang menarik
 */
function formatJobCast(job) {
  return `🚀 New Web3 Job Opportunity!

${job.title}
📍 ${job.location || 'Remote'}
💰 ${job.salary || 'Competitive'}
🏢 ${job.company}

${job.description?.substring(0, 200)}...

🔗 Apply: ${job.applyUrl}

#web3 #jobs #blockchain #crypto`;
}

/**
 * Monitor API jobs dan auto cast
 */
async function monitorAndCast() {
  const JOBS_API_URL = process.env.JOBS_API_URL; // API Anda
  const CHECK_INTERVAL = 60000; // Check setiap 1 menit

  let lastJobId = null;

  setInterval(async () => {
    try {
      // Fetch jobs dari API Anda
      const response = await axios.get(JOBS_API_URL);
      const jobs = response.data;

      // Cari job baru
      const latestJob = jobs[0]; // Asumsi jobs diurutkan dari terbaru
      
      if (latestJob && latestJob.id !== lastJobId) {
        console.log('📢 New job detected:', latestJob.title);
        await autoCastJob(latestJob);
        lastJobId = latestJob.id;
      }
    } catch (error) {
      console.error('Error monitoring jobs:', error);
    }
  }, CHECK_INTERVAL);
}

// Run
monitorAndCast();
```

#### Step 4: Environment Variables

Tambahkan ke `.env`:

```bash
WARPCAST_API_KEY=your_direct_cast_api_key_here
JOBS_API_URL=https://your-jobs-api.com/api/jobs
```

#### Step 5: Run Script

```bash
node scripts/autoCast.js
```

---

### Opsi 2: Menggunakan Farcaster Hub Node.js SDK

Untuk kontrol lebih penuh, gunakan Hub SDK.

#### Step 1: Install Dependencies

```bash
npm install @farcaster/hub-nodejs dotenv
```

#### Step 2: Setup Hub Connection

Buat file `lib/farcasterHub.ts`:

```typescript
import { HubRestClient, makeCastAdd, NobleEd25519Signer } from '@farcaster/hub-nodejs';
import * as ed from '@noble/ed25519';

// Hub endpoint (bisa self-hosted atau public hub)
const HUB_RPC_ENDPOINT = process.env.HUB_RPC_ENDPOINT || 'https://hub.farcaster.xyz:2283';

export class FarcasterHubClient {
  private hubClient: HubRestClient;
  private signer: NobleEd25519Signer;
  private fid: number;

  constructor(fid: number, privateKey: string) {
    this.fid = fid;
    this.hubClient = new HubRestClient(HUB_RPC_ENDPOINT);
    
    // Setup signer dengan private key
    const privateKeyBytes = Buffer.from(privateKey, 'hex');
    this.signer = new NobleEd25519Signer(privateKeyBytes);
  }

  /**
   * Create dan publish cast
   */
  async createCast(text: string, parentUrl?: string) {
    try {
      // Generate cast message
      const castAddResult = await makeCastAdd(
        {
          text,
          parentUrl,
        },
        {
          fid: this.fid,
          network: 1, // Mainnet
        },
        this.signer
      );

      if (castAddResult.isErr()) {
        throw new Error(`Failed to create cast: ${castAddResult.error}`);
      }

      const castAdd = castAddResult.value;

      // Submit ke hub
      const submitResult = await this.hubClient.submitMessage(castAdd);

      if (submitResult.isErr()) {
        throw new Error(`Failed to submit cast: ${submitResult.error}`);
      }

      console.log('✅ Cast published:', castAdd.hash);
      return castAdd;
    } catch (error) {
      console.error('❌ Error creating cast:', error);
      throw error;
    }
  }
}
```

#### Step 3: Gunakan di Script

```typescript
import { FarcasterHubClient } from './lib/farcasterHub';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
  // Initialize client
  const client = new FarcasterHubClient(
    parseInt(process.env.FARCASTER_FID!),
    process.env.FARCASTER_PRIVATE_KEY!
  );

  // Fetch jobs
  const jobsResponse = await axios.get(process.env.JOBS_API_URL!);
  const latestJob = jobsResponse.data[0];

  // Format dan cast
  const castText = `🚀 New Web3 Job: ${latestJob.title}\n\n${latestJob.description}\n\n🔗 ${latestJob.applyUrl}`;
  
  await client.createCast(castText, 'https://farcaster.xyz/~/channel/web3-jobs');
}

main();
```

#### Step 4: Environment Variables

```bash
FARCASTER_FID=your_fid_number
FARCASTER_PRIVATE_KEY=your_private_key_hex
HUB_RPC_ENDPOINT=https://hub.farcaster.xyz:2283
JOBS_API_URL=https://your-jobs-api.com/api/jobs
```

---

### Opsi 3: Menggunakan Python SDK (farcaster-py)

Jika Anda lebih nyaman dengan Python:

```bash
pip install farcaster python-dotenv
```

```python
import os
from farcaster import Warpcast
from dotenv import load_dotenv
import requests
import time

load_dotenv()

# Initialize client
client = Warpcast(mnemonic=os.environ.get("FARCASTER_MNEMONIC"))

def format_job_cast(job):
    return f"""🚀 New Web3 Job Opportunity!

{job['title']}
📍 {job.get('location', 'Remote')}
💰 {job.get('salary', 'Competitive')}
🏢 {job['company']}

{job['description'][:200]}...

🔗 Apply: {job['applyUrl']}

#web3 #jobs #blockchain #crypto"""

def monitor_and_cast():
    jobs_api_url = os.environ.get("JOBS_API_URL")
    last_job_id = None
    
    while True:
        try:
            # Fetch jobs
            response = requests.get(jobs_api_url)
            jobs = response.json()
            
            latest_job = jobs[0]
            
            if latest_job['id'] != last_job_id:
                cast_text = format_job_cast(latest_job)
                client.post_cast(cast_text)
                print(f"✅ Casted: {latest_job['title']}")
                last_job_id = latest_job['id']
        except Exception as e:
            print(f"Error: {e}")
        
        time.sleep(60)  # Check setiap 1 menit

if __name__ == "__main__":
    monitor_and_cast()
```

---

## 📋 Checklist Setup Auto Cast

- [ ] Pilih metode yang sesuai (Direct Cast API / Hub SDK / Python SDK)
- [ ] Dapatkan API key atau setup credentials
- [ ] Install dependencies yang diperlukan
- [ ] Setup environment variables
- [ ] Buat script untuk monitor jobs API
- [ ] Buat fungsi format cast text
- [ ] Test casting manual terlebih dahulu
- [ ] Setup cron job atau background service untuk auto run
- [ ] Monitor logs untuk memastikan berjalan dengan baik

---

## 🔒 Security Best Practices

1. **Jangan commit credentials** ke Git
   - Gunakan `.env` file dan tambahkan ke `.gitignore`
   
2. **Rotate API keys** secara berkala

3. **Rate limiting** - Jangan cast terlalu sering
   - Rekomendasi: Max 1 cast per 5-10 menit

4. **Error handling** - Handle error dengan baik untuk avoid spam

5. **Content moderation** - Pastikan konten job yang di-cast sesuai dengan ToS Farcaster

---

## 🎯 Rekomendasi untuk Use Case Anda

Untuk **auto cast web3 jobs**, saya rekomendasikan:

1. **Direct Cast API** (Opsi 1) - Paling mudah dan cepat untuk setup
2. Setup **cron job** atau **background service** untuk monitor jobs API
3. Format cast dengan **rich content** (emoji, hashtags, link)
4. Tambahkan **parentUrl** untuk post ke channel tertentu (misal: `/~/channel/web3-jobs`)

---

## 📚 Resources

- [Farcaster Direct Cast API Docs](https://docs.farcaster.xyz/reference/warpcast/direct-casts)
- [Farcaster Hub gRPC API](https://docs.farcaster.xyz/reference/hubble/grpcapi)
- [@farcaster/hub-nodejs SDK](https://github.com/farcasterxyz/hub-monorepo/tree/main/packages/hub-nodejs)
- [farcaster-py SDK](https://a16z.github.io/farcaster-py/)

---

**Selamat membangun auto-cast bot! 🤖✨**
