# 🚀 Deployment Guide - Farcaster Web3 Jobs Center

## 📋 Pre-Deployment Checklist

### 1. Prepare Assets
Sebelum deploy, siapkan image assets berikut:

- **Icon**: 1024×1024 PNG (untuk `iconUrl`)
- **Splash Image**: 200×200px PNG (untuk `splashImageUrl`)
- **Hero Image**: 1200×630px PNG (untuk `heroImageUrl`)
- **Screenshots**: 3 images, portrait 1284×2778px (untuk `screenshotUrls`)
- **OG Image**: 1200×630px PNG (untuk `ogImageUrl`)

Upload semua assets ke hosting Anda atau CDN.

### 2. Update Manifest File

Edit `public/.well-known/farcaster.json`:

1. Update semua URL dengan production URL Anda
2. Update image URLs dengan URL assets yang sudah di-upload
3. Pastikan semua field sudah diisi dengan benar

### 3. Account Association (Base Build)

1. Login ke [Base Build](https://build.base.org/) atau via Base App
2. Navigate ke Account Association section
3. Input domain Anda (contoh: `your-app.vercel.app`)
4. Sign transaction dengan wallet
5. Copy `header`, `payload`, dan `signature`
6. Paste ke `accountAssociation` di manifest file
7. Update `baseBuilder.ownerAddress` dengan wallet address Anda

### 4. Environment Variables

Pastikan semua environment variables sudah di-set di production:

```bash
NEXT_PUBLIC_CHAIN_ID=8453  # Base Mainnet (atau 84532 untuk testnet)
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NEXT_PUBLIC_WEB3_JOBS_API_TOKEN=ae7SbF1AAzupAmXRGkPZpF4bcBNWSXLa
```

## 🚀 Deploy ke Vercel

### Step 1: Install Vercel CLI

```bash
npm i -g vercel
```

### Step 2: Login

```bash
vercel login
```

### Step 3: Deploy

```bash
# Deploy ke preview
vercel

# Deploy ke production
vercel --prod
```

### Step 4: Setup Environment Variables

1. Go to Vercel Dashboard
2. Select your project
3. Go to Settings > Environment Variables
4. Add all variables dari `.env.local`

### Step 5: Verify Manifest

Setelah deploy, pastikan manifest bisa diakses:
```
https://your-app.vercel.app/.well-known/farcaster.json
```

## 🧪 Testing di Farcaster

### 1. Preview di Base App

1. Gunakan Base Build Preview tool
2. Add URL app Anda
3. Validate:
   - Manifest accessibility ✅
   - Account association credentials ✅
   - Embeds dan launch button ✅
   - Metadata dari manifest ✅

### 2. Test di Warpcast

1. Create cast dengan URL app Anda
2. Base App akan otomatis:
   - Index manifest
   - Verify account association
   - Make app discoverable

## ✅ Post-Deployment Checklist

- [ ] Manifest file accessible via HTTPS
- [ ] All image assets accessible
- [ ] Account association verified
- [ ] App works di Base App/Warpcast
- [ ] Farcaster SDK integration works
- [ ] Jobs API working
- [ ] Search & filters working
- [ ] Mobile UI responsive
- [ ] No console errors

## 🔧 Troubleshooting

### Manifest tidak terdeteksi
- Pastikan file ada di `public/.well-known/farcaster.json`
- Pastikan URL accessible: `https://your-domain.com/.well-known/farcaster.json`
- Check CORS headers jika diperlukan
- Pastikan menggunakan HTTPS

### Account Association gagal
- Pastikan domain di manifest sama dengan domain yang di-sign
- Pastikan `baseBuilder.ownerAddress` sesuai dengan wallet yang digunakan
- Re-sign manifest jika domain berubah

### App tidak muncul di Base App
- Check manifest accessibility
- Verify account association
- Check console untuk errors
- Pastikan semua required fields di manifest sudah diisi

## 📚 Resources

- [Base Mini Apps Docs](https://docs.base.org/mini-apps)
- [Farcaster Mini App SDK](https://github.com/farcasterxyz/miniapp-sdk)
- [Base Build](https://build.base.org/)

