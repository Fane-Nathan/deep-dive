# 🌊 Deep Dive Portfolio

An immersive, 3D underwater-themed portfolio showcasing computer science projects, academic telemetry, and photography. Built with React, React Three Fiber (R3F), Vite, Three.js, and Tailwind CSS.

---

## ✨ Features

- **Immersive 3D Environment**: A real-time WebGL underwater scene featuring a floating submarine, dynamic caustics, and bubble particles.
- **Volumetric SVG Sunrays**: Smooth, high-performance caustics and light rays that ripple and bend, creating a realistic underwater feel.
- **Depth Telemetry**: A custom sidebar interface tracking your scroll position and simulated water depth as you dive through sections.
- **Academic Profile**: Grid showcasing coursework, academic history, and certificates.
- **Surface Interval**: Photography showcase highlighting hobbies between dives.
- **Sound Design**: Toggleable ambient underwater soundscape.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- **3D Graphics**: [Three.js](https://threejs.org/) + [React Three Fiber](https://r3f.docs.pmnd.rs/) + [Drei](https://github.com/pmndrs/drei)
- **Animations**: [Motion](https://motion.dev/) (formerly Framer Motion)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed.

### Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000`.

3. **Build for Production**:
   ```bash
   npm run build
   ```
   The static build files will be output to the `/dist` directory.

---

## 🤖 Plain version for AI agents and search engines

The 3D site needs JavaScript and WebGL, so the build also makes a plain text version for AI agents, search engines and browsers without JavaScript. Visitors with JavaScript never see it.

- `agent/site.ts` holds all of that text in Markdown: the home, about, contact and privacy pages, plus `llms.txt`. **It is a second copy of the facts in `src/`**: when you add a project or a job there, add it here too, and change `UPDATED` to the date of the edit.
- `agent/build.ts` runs during `npm run build`. It puts the plain home page inside `index.html` (React replaces it when the 3D site loads) and writes `about.html`, `contact.html`, `privacy.html`, `llms.txt`, `sitemap.xml` and `robots.txt`. It also adds structured data (JSON-LD) and the link preview image `public/og-image.png`.
- `middleware.ts` runs on Vercel. It sends the Markdown version of a page to clients that ask for `Accept: text/markdown`, and serves `/index.md`, `/about.md`, `/contact.md` and `/privacy.md`.

Check it after a deploy:

```bash
curl -i -H 'Accept: text/markdown' https://deep-dive-kappa.vercel.app/
```
