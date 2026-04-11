# Dramalie

A streaming platform web app for browsing and watching dramas and anime.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS 4
- **Routing:** React Router 7
- **Icons:** Lucide React
- **Animations:** Motion (Framer Motion)

## Project Layout

```
/src
  main.tsx         - App entry point
  App.tsx          - Root component with routes
  index.css        - Global styles / Tailwind
  /components      - Reusable UI components (Layout, Toast, ShowCard, etc.)
  /pages           - Page components (Home, ShowDetails, Watch, Listing, Search, NotFound)
  /services        - API service layer (api.ts)
  /hooks           - Custom React hooks (useQueries, useFetch, usePWAInstall)
index.html         - HTML template
vite.config.ts     - Vite config (port 5000, all hosts allowed)
package.json       - Dependencies and scripts
```

## Development

```bash
npm install
npm run dev        # Starts on port 5000
```

## Deployment

Configured as a static site deployment:
- Build: `npm run build` → outputs to `dist/`
- Deployment target: static
