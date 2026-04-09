# DramaIlie – Korean Drama Streaming Platform

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

A modern, responsive web application for streaming Korean dramas, Chinese series, Thai shows, and Asian movies with English subtitles. Built with React, TypeScript, and Vite, featuring a clean UI, dark/light theme, PWA support, and SEO optimization.

## 🚀 Live Demo

[View Live App](https://dramailie.com) | [AI Studio Project](https://ai.studio/apps/85cf3678-2015-4a1c-9cf7-6a714a8f4aee)

## ✨ Features

- **Spotlight Carousel** – Auto‑rotating hero section with featured dramas
- **Watch History** – LocalStorage‑based tracking of recently watched episodes
- **Advanced Search** – Real‑time suggestions with debounced API calls
- **Multiple Listing Views** – Most popular, popular ongoing, recently added, genre & country filters
- **Show Details Page** – Full metadata, episode list, and related recommendations
- **Watch Page** – Embedded video player with multiple server options
- **PWA Ready** – Installable on mobile/desktop with intelligent prompt logic
- **Dark/Light Theme** – System‑aware theme toggle with persistent preference
- **SEO Optimized** – Dynamic meta tags, JSON‑LD structured data, sitemap generation
- **Responsive Design** – Fully mobile‑friendly Tailwind CSS layout

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **State Management:** TanStack Query (React Query) for server state
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Animation:** Motion
- **API Client:** Native `fetch` with custom hooks
- **Build Tool:** Vite
- **Deployment:** Vercel (configured via `vercel.json`)

## 📁 Project Structure

```
dramalie-theme/
├── public/                 # Static assets, PWA manifests, icons
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── InstallPrompt.tsx  # PWA install banner
│   │   ├── Layout.tsx         # Main layout (header, search, theme toggle)
│   │   ├── Logo.tsx           # Logo component
│   │   ├── SEOHead.tsx        # Dynamic meta tags & JSON‑LD
│   │   ├── ShowCard.tsx       # Drama card with hover effects
│   │   └── SkeletonCard.tsx   # Loading placeholders
│   ├── hooks/              # Custom React hooks
│   │   ├── useFetch.ts        # Generic fetch hook (fallback)
│   │   ├── usePWAInstall.ts   # PWA install detection & logic
│   │   └── useQueries.ts      # TanStack Query hooks for API
│   ├── pages/              # Route‑level page components
│   │   ├── Home.tsx           # Landing page with spotlight & categories
│   │   ├── Listing.tsx        # Paginated listing (genre, country, etc.)
│   │   ├── Search.tsx         # Search results page
│   │   ├── ShowDetails.tsx    # Detailed show view with episodes
│   │   └── Watch.tsx          # Video player page
│   ├── services/           # API layer & types
│   │   └── api.ts             # API client & type definitions
│   ├── App.tsx             # Root component & routing
│   ├── index.css           # Global Tailwind imports
│   └── main.tsx           # App entry point
├── scripts/               # Build‑time utilities
│   └── generate-sitemap.js # Sitemap generator
├── .env.example           # Environment variables template
├── index.html            # HTML entry
├── package.json          # Dependencies & scripts
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite configuration
└── vercel.json           # Vercel deployment config
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/dramalie-theme.git
   cd dramalie-theme
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your Gemini API key (if needed):
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5000`.

### Building for Production

```bash
npm run build
```

The built files will be placed in the `dist/` directory, ready for deployment.

### Running Linter & Type Check

```bash
npm run lint
```

## 🔌 API Integration

The app consumes a backend API hosted at `https://drama-api-ivory.vercel.app`. All endpoints are defined in `src/services/api.ts`. The API provides:

- `/api/home` – spotlight, genres, countries, recent episodes
- `/api/most-popular` – most popular dramas
- `/api/popular-ongoing-drama` – currently airing popular dramas
- `/api/recently-added` – recently added episodes
- `/api/genre/{genre}` – dramas by genre
- `/api/country/{country}` – dramas by country
- `/api/search?q={query}` – search results
- `/api/drama/{id}` – detailed drama information
- `/api/stream/{episodeId}` – video streaming links

## 🧩 Key Components

### Layout (`src/components/Layout.tsx`)
- Header with logo, search bar, theme toggle, and navigation
- Mobile‑first responsive design with sliding search overlay
- Auto‑complete search suggestions with debouncing
- Persistent dark/light theme stored in localStorage

### ShowCard (`src/components/ShowCard.tsx`)
- Reusable card component for displaying drama thumbnails
- Hover effects, fallback images, and metadata badges (year, episode, rating)

### usePWAInstall (`src/hooks/usePWAInstall.ts`)
- Detects platform (Android/iOS/desktop)
- Tracks user engagement (session time & page views)
- Shows install prompt after minimum engagement criteria are met
- Respects user dismissal for 7 days

### SEOHead (`src/components/SEOHead.tsx`)
- Dynamic meta tags (title, description, Open Graph, Twitter Cards)
- JSON‑LD structured data for rich search results
- Canonical URLs and robots directives

## 📦 Scripts

- `npm run dev` – Start development server on port 5000
- `npm run build` – Build for production
- `npm run preview` – Preview production build locally
- `npm run lint` – Type‑check with TypeScript
- `npm run sitemap` – Generate static sitemap (`public/sitemap.xml`)

## 🌐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Gemini API key (for AI features, if any) | No |
| `VITE_API_BASE_URL` | Override API base URL (default: `https://drama-api-ivory.vercel.app`) | No |

## 🚢 Deployment

### Vercel
The project includes `vercel.json` with optimized settings for Vercel deployment. Simply connect your repository to Vercel and deploy.

### Static Hosting
After building (`npm run build`), deploy the `dist/` folder to any static hosting service (Netlify, GitHub Pages, etc.).

## 📊 SEO & PWA

- **Sitemap:** Auto‑generated via `scripts/generate-sitemap.js`
- **Robots.txt:** Configured to allow all crawlers
- **Manifest:** `public/manifest.json` defines PWA metadata
- **Service Worker:** `public/sw.js` enables offline caching
- **Theme Color:** Adapts to dark/light mode

## 🔄 Data Flow

1. **Routing** – `App.tsx` defines routes using React Router’s lazy loading.
2. **Data Fetching** – Pages call custom hooks from `useQueries.ts`.
3. **API Layer** – Hooks invoke functions from `services/api.ts`.
4. **State Management** – TanStack Query handles caching, stale‑time, and refetching.
5. **UI Rendering** – Components receive data and display with skeleton fallbacks.
6. **User Actions** – Clicking a show navigates to details; search triggers debounced API calls.

## 🧪 Testing

Currently, the project relies on manual testing. To add automated tests:

1. Install testing libraries:
   ```bash
   npm install -D vitest @testing-library/react @testing-library/jest-dom
   ```
2. Create test files alongside components (e.g., `ShowCard.test.tsx`).

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

### Code Style
- Use TypeScript with strict typing.
- Follow the existing naming conventions (camelCase for variables, PascalCase for components).
- Write meaningful comments for complex logic.
- Ensure responsive design works on mobile, tablet, and desktop.

## 📄 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgements

- [Drama API](https://drama-api-ivory.vercel.app) for providing the data
- [TanStack Query](https://tanstack.com/query) for server‑state management
- [Tailwind CSS](https://tailwindcss.com) for utility‑first styling
- [Lucide Icons](https://lucide.dev) for beautiful icons
- [Vite](https://vitejs.dev) for fast development tooling

## 📞 Support

For issues, feature requests, or questions, please open an issue on the GitHub repository.

---

**Happy streaming!** 🍿
