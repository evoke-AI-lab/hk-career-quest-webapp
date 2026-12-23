# HK Career Quest (`香港職涯探索卡`) — Interactive React PWA Web App

An open-source, commercial-safe, privacy-first **Vite + React + TypeScript + PWA** web application helping Hong Kong secondary students explore **64 local career paths** via **3D-flippable collectible game cards** and a **Hybrid Client-Side AI Advisor**.

---

## Core Architecture

- **Collectible 3D Game Cards (`src/components/CareerCard3D.tsx`)**:
  - **Front Face**: Retina `768×512` WebP illustrations across 16 Hong Kong career realms, RIASEC element icons, HKQF Star Tier, C&SD Q3 2026 group median pay, 2028 manpower growth rate, AI-resilience badge, and top skills.
  - **3D Y-Axis Flip Back Face**: 3 concise Day-in-the-Life Micro-Quests, 6-dimension O*NET 31.1 RIASEC profile, personalized HKDSE elective match badges, UGC 2024/25 fresh-graduate monthly average, plus direct **Deep Dive** (5-tab dossier) and **Ask AI** shortcuts.
- **On-Device AI Compass & Conversational Search (`src/engine/aiEngine.ts`)**:
  - **100% Zero-Storage RAM Execution**: No server database, cookies, or browser storage APIs.
  - **Bilingual EN / 繁中 Clause-Negation NLP**: Understands interests and exclusions in both the 4-step quiz AND gallery search (e.g., *"creative tech without biology"* or *"想幫人但討厭見血"*).
- **Hybrid Client-Side AI Advisor (`src/components/ByokAdvisorDrawer.tsx`, `src/engine/byokClient.ts`)**:
  - **Offline Coach Mode (Default, Zero API Keys)**: Instant structured Hong Kong portfolio, VTC/backup pathways, and career comparison coaching.
  - **Live BYOK Mode (Optional)**: Direct browser-to-API connection for Google Gemini or OpenAI-compatible keys stored strictly in React RAM with a full anonymized payload inspector before sending.
- **Verified Commercial-Safe Provenance**: Strictly sourced from O*NET 31.1 (`CC BY 4.0`), HK C&SD Open Data, and `DATA.GOV.HK` (`B1050016` Manpower Projection & UGC Salaries), plus MIT-licensed code & newly authored original bilingual text. See [`DATA_LICENSE.md`](DATA_LICENSE.md).

- **Light First Page**: the first page needs about 140 kB of compressed script and data. The texts and details of the 923 careers load when they are needed, with a message and "Try again" if that fails.

---

## Development & Deployment

```bash
npm install
npm run dev      # Start local Vite dev server on http://localhost:3005
npm run build    # Type-check & generate PWA bundle under dist/, with compressed copies of the text files
npm run build:singlefile   # one script with all the data under dist-single/, works without a server
npm start        # Serve dist/ on port 8080
npm test         # All tests
```

`src/data/careers_oss.json` is the one source of the career data. The build splits it into files that load in parts, and stops if the first page becomes too heavy: see [`docs/365.md`](docs/365.md#what-the-browser-loads-and-when).

Compatible with zero-config static deployment on **GitHub Pages**, **Vercel**, **Cloudflare Pages**, or **Netlify** (`dist/` includes `manifest.webmanifest` and offline Service Worker `sw.js`).

---

## Running under the portal

This app can also be hosted under a sign-in portal at `/hk-career-quest-webapp/`, behind a small dependency-free Node server (`server.mjs`) that accepts only requests carrying the portal's signed identity token. The app itself is the same in both setups, except that a build for the portal has no service worker: there it cannot be installed or used offline.

```bash
npm run build:365   # build for /hk-career-quest-webapp/ (npm run build stays the standalone build at /)
PORTAL_URL=https://portal.example.com npm start   # serve dist/ on port 8080 behind the identity check
npm run test:server # tests for server.mjs
```

Privacy: the page loads its fonts from Google Fonts, so each visitor's browser contacts Google; everything else runs on the device. The optional bring-your-own-key AI mode calls the chosen AI provider directly from the browser and does not use the portal's AI credit.

See [`docs/365.md`](docs/365.md) for the modes, the environment variables, what the server enforces, and the deploy workflow's secrets and variables.
