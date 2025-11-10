# 🚀 Farcaster Web3 Jobs Center - Setup Guide

Mini app Farcaster untuk menampilkan dan mencari Web3 jobs dari web3.career API.

## 📋 Prerequisites

- Node.js 18+ (disarankan 20+)
- npm atau pnpm
- Akun Farcaster/Warpcast

## 🛠️ Installation

### 1. Install Dependencies

```bash
npm install
# atau
pnpm install
```

### 2. Setup Environment Variables

Buat file `.env.local` di root project:

```bash
# Base Network
NEXT_PUBLIC_CHAIN_ID=84532

# App URL (update setelah deploy)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Web3 Jobs API Token
NEXT_PUBLIC_WEB3_JOBS_API_TOKEN=ae7SbF1AAzupAmXRGkPZpF4bcBNWSXLa
```

### 3. Run Development Server

```bash
npm run dev
# atau
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## 🎨 Features

- ✅ Integrasi dengan Farcaster SDK
- ✅ Menampilkan Web3 jobs dari web3.career API
- ✅ Search & filter jobs
- ✅ UI dengan warna Farcaster (purple theme)
- ✅ Responsive design
- ✅ Real-time job updates

## 📱 Testing di Farcaster/Base App

1. Deploy app ke Vercel/Netlify
2. Setup manifest file (lihat dokumentasi di `readme.md`)
3. Test di Base App atau Warpcast

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel
```

Atau connect GitHub repository untuk auto-deploy.

### Environment Variables di Vercel

Tambahkan semua variables dari `.env.local` ke Vercel dashboard:
- `NEXT_PUBLIC_CHAIN_ID`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_WEB3_JOBS_API_TOKEN`

## 📚 API Endpoints

### GET /api/jobs

Fetch jobs dari web3.career API.

**Query Parameters:**
- `limit` (number): Jumlah jobs (default: 50, max: 100)
- `remote` (boolean): Filter remote jobs
- `country` (string): Filter by country
- `tag` (string): Filter by tag
- `show_description` (boolean): Show/hide description (default: true)

**Example:**
```
GET /api/jobs?limit=100&remote=true&tag=react
```

## 🎯 Tech Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Farcaster Mini App SDK** - Farcaster integration
- **Wagmi** - Web3 integration
- **TanStack Query** - Data fetching
- **Lucide React** - Icons

## 📝 Project Structure

```
web3-jobs_farcaster/
├── src/
│   ├── app/
│   │   ├── api/jobs/     # API route untuk jobs
│   │   ├── layout.tsx     # Root layout
│   │   ├── page.tsx       # Home page
│   │   ├── providers.tsx  # React Query & Wagmi providers
│   │   └── globals.css    # Global styles
│   ├── components/
│   │   ├── Header.tsx     # App header dengan Farcaster context
│   │   ├── JobCard.tsx    # Job card component
│   │   ├── FilterBar.tsx  # Search & filter bar
│   │   └── LoadingSpinner.tsx
│   ├── config/
│   │   └── wagmi.ts       # Wagmi configuration
│   └── lib/
│       ├── farcaster.ts  # Farcaster SDK helpers
│       └── jobs.ts        # Jobs API helpers
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## 🔧 Troubleshooting

### Farcaster SDK tidak ter-initialize
- Pastikan app berjalan di Base App environment
- Check console untuk error messages
- App tetap bisa berjalan tanpa Farcaster context (untuk development)

### Jobs tidak muncul
- Check API token di `.env.local`
- Check network tab di browser DevTools
- Verify API endpoint: `https://web3.career/api/v1?token=...`

### Build errors
- Pastikan semua dependencies ter-install: `npm install`
- Check TypeScript errors: `npm run build`
- Clear `.next` folder dan rebuild

## 📖 Documentation

Lihat `readme.md` untuk dokumentasi lengkap tentang:
- Setup Farcaster Mini App
- Manifest file configuration
- Deployment guide
- Auto-cast implementation

## 🎉 Happy Building!

Jika ada pertanyaan atau issue, silakan buat issue di repository atau hubungi developer.

