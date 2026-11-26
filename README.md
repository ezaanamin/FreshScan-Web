# FreshScan AI — Web Operations & Retail Dashboard

![FreshScan Logo](public/logo.svg)

> **Enterprise Retail Intelligence, Multi-Store Operations & Computer Vision Freshness Scanner**  
> Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**.

---

## 🌟 Overview

The **FreshScan Web Dashboard** is a mission-critical web application designed for supermarket chains, grocers, and cold storage hubs. It delivers real-time visibility into multi-store operations, automated produce freshness evaluation, inventory telemetry, and live camera-based computer vision checkout assistance.

The dashboard integrates directly with the **FreshScan FastAPI Backend**, communicating with a high-performance **YOLO11** computer vision model to detect items and evaluate freshness in real time across 27 produce and retail classes.

---

## 🚀 Key Features

### 🏬 1. Enterprise Multi-Store Operations
- **Store Network Management**: View, register, edit, and deactivate retail stores (Supermarkets, Express Marts, Produce Centers, Cold Storage Hubs).
- **Store-Specific Branding**: Upload custom store logos, manage regional currencies (`USD`, `EUR`, `GBP`, `CAD`), assign aisle counts, camera node allocations, and managers.
- **Automated Store Admin Provisioning**: Registering a new retail store automatically provisions a dedicated PostgreSQL store manager account locked to that branch.

### 🍎 2. Vision Inventory Scanner (Webcam & Upload)
- **Live Camera Stream**: Stream directly from a laptop webcam or USB barcode/checkout camera.
- **YOLO11 Object Detection & Freshness Grading**: Detects produce items in milliseconds, bounding boxes, item counts, confidence percentages, and fresh vs. rotten indicators.
- **Automated Batch Inventory Sync**: Batch-sync detected items directly into PostgreSQL inventory with a single click.

### 📦 3. Live Inventory & Spoilage Auditing
- **Real-Time Stock Telemetry**: Track on-hand units, minimum stock alert thresholds, unit prices, and inventory valuation per store.
- **Spoilage Early Warning**: Filter items by freshness scores (< 60%) and spoilage risk flags to prevent food waste and trigger markdown pricing.
- **Category Filtering**: Quickly filter through Produce, Dairy & Eggs, Bakery, Hardware, and Packaging categories.

### 🔐 4. Authentication & Role-Based Access Control
- **Multi-Role Support**: Strict permission separation for `SUPER_ADMIN`, `STORE_ADMIN`, and `STAFF`.
- **Email Verification Codes**: Secure OTP login flow delivered via Google Gmail API.
- **Session Persistence**: Persistent local storage authentication with reactive topbar store switching.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict Mode) |
| **Build Tool & Bundler** | [Vite 8](https://vite.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/vite` |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Linter** | [Oxlint](https://oxc.rs/) (High-speed Rust-based linter) |
| **Container & Reverse Proxy** | [Docker](https://www.docker.com/) & [Nginx Alpine](https://nginx.org/) |

---

## 📁 Project Structure

```text
web/
├── public/                     # Static assets (favicons, logos, icons)
│   ├── favicon.svg
│   ├── logo.svg
│   └── ...
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── CameraFeedCard.tsx       # Live camera viewport & FPS metrics
│   │   │   ├── CustomDropdown.tsx       # Accessible styled select menus
│   │   │   ├── MetricCard.tsx           # Stat metric cards with trends
│   │   │   └── VisionInventoryScanner.tsx # Computer vision inspection & webcam
│   │   └── layout/
│   │       ├── Layout.tsx               # Master shell with Sidebar & Topbar
│   │       ├── Sidebar.tsx              # Primary collapsible navigation
│   │       └── Topbar.tsx               # Store selector, search, & user profile
│   ├── pages/
│   │   ├── OverviewPage.tsx             # Executive summary & live metrics
│   │   ├── StoresPage.tsx               # Multi-store directory & registration
│   │   ├── InventoryPage.tsx            # Stock levels & manual adjustments
│   │   ├── SpoilagePage.tsx             # Produce quality & spoilage alerts
│   │   ├── SettingsPage.tsx             # Store branding, logos, & configs
│   │   └── LoginPage.tsx                # Email OTP login & authentication
│   ├── types/
│   │   └── retail.ts                    # TypeScript domain interfaces & DTOs
│   ├── utils/                           # Formatting, calculations, & helpers
│   ├── config.ts                        # Centralized API base URL resolver
│   ├── App.tsx                          # App router & active store context
│   ├── index.css                        # Tailwind v4 import & custom styles
│   └── main.tsx                         # React 19 entry point
├── Dockerfile                  # Multi-stage production container build
├── nginx.conf                  # Production SPA routing & reverse proxy
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ⚙️ Configuration & Environment Variables

The web frontend communicates with the backend API configured in [`web/src/config.ts`](src/config.ts).

Create a `.env` file in the `web/` root directory:

```bash
# web/.env
VITE_API_BASE_URL=https://your-api-domain.com
```

> **Note**: If `VITE_API_BASE_URL` is omitted or empty, the dashboard defaults to the active Cloudflare Tunnel endpoint. The config automatically trims trailing slashes to avoid duplicate path issues.

---

## 💻 Local Development

### Prerequisites
- **Node.js**: `v20.x` or `v22.x`
- **npm**: `v9.x` or newer

### 1. Install Dependencies
```bash
cd web
npm install
```

### 2. Start the Vite Dev Server
```bash
npm run dev
```
The application will launch at **`http://localhost:5173`** with hot module replacement (HMR).

### 3. Build for Production
```bash
npm run build
```
Builds the static production bundle into the `dist/` directory.

### 4. Preview the Production Build
```bash
npm run preview
```
Runs Vite's preview server at `http://localhost:4173`.

---

## 🚢 Deployment Guides

### Option A: Vercel (Instant HTTPS URL)

1. Deploy directly using the Vercel CLI:
   ```bash
   cd web
   npx vercel
   ```
2. Accept the defaults (Directory: `./`, Output: `dist`).
3. Set your production environment variable:
   ```bash
   npx vercel env add VITE_API_BASE_URL production
   # Value: https://your-backend-api-url.com
   ```
4. Deploy to production:
   ```bash
   npx vercel --prod
   ```

---

### Option B: Surge.sh (10-Second Free Subdomain)

```bash
cd web
npm run build
npx surge dist freshscan-retail.surge.sh
```
Your dashboard will immediately be accessible at **`https://freshscan-retail.surge.sh`**.

---

### Option C: Docker & Nginx (Self-Hosted on Linux / AWS EC2)

The application includes an optimized multi-stage `Dockerfile` and `nginx.conf` that compiles the assets and serves them via Nginx Alpine:

#### Build & Run Container:
```bash
docker build \
  --build-arg VITE_API_BASE_URL="https://your-backend-api.com" \
  -t freshscan-frontend .

docker run -d \
  --name freshscan_frontend \
  -p 8080:80 \
  freshscan-frontend
```

#### Via Docker Compose (Root Directory):
```bash
# Build and run the entire stack (PostgreSQL, FastAPI Backend, Web Frontend)
docker compose up -d --build frontend
```
The dashboard is exposed at **`http://localhost:8080`**.

---

### Option D: Expose with Cloudflare Tunnel (EC2)

If your frontend is running inside Docker or Nginx on port `8080` on an AWS EC2 instance:
```bash
cloudflared tunnel --url http://localhost:8080
```
Cloudflare will assign an instant public HTTPS address (e.g. `https://xxxx.trycloudflare.com`).

---

## 🧪 Testing & Linting

```bash
# Run Oxlint high-speed linter
npm run lint

# TypeScript type verification
npx tsc --noEmit
```

---

## 🔒 Security Best Practices
- **No Secrets in Bundles**: Never hardcode API keys, database credentials, or private tokens inside frontend code. All `VITE_*` environment variables are baked into static JavaScript during build time.
- **Nginx Security Headers**: In production, `nginx.conf` handles clean SPA rewrites (`try_files $uri $uri/ /index.html;`) and gzip compression.

---

## 📄 License
This project is part of the **FreshScan AI Retail Platform**. All rights reserved.
