# Gabuig's Adventure — Setup Guide

## 1. Install Node.js (one-time)

Download and install from: https://nodejs.org  
Choose the **LTS** version. Restart your terminal/computer after installing.

## 2. Run the game

Open a terminal (PowerShell or CMD) in this folder and run:

```bash
npm install
npm run dev
```

Then open your browser at **http://localhost:5173**

## 3. Build for hosting (Netlify / Vercel / GitHub Pages)

```bash
npm run build
```

The output goes into the `dist/` folder.  
Upload that folder to **Netlify Drop** (drag & drop at netlify.com/drop) — done in 30 seconds!

## Controls

| Action        | Desktop         | Mobile    |
|---------------|-----------------|-----------|
| Jetpack/Flap/Jump | SPACE or CLICK | TAP  |
| Pause         | P key or ⏸ button | ⏸ button |
| Mute          | 🔊 button       | 🔊 button |

## Levels

1. **Paris (Night)** — Jetpack side-scroller. Dodge mimes, baguettes & scooters. Collect hearts 💕
2. **The Flight** — Flappy Bird through storm clouds ⚡. Pass 14 gates.  
3. **Brazil (Sunset)** — Auto-runner! Jump over coconuts & iguanas to reach her 🌴❤️
