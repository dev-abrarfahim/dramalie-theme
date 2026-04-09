# Dramailie

A streaming platform web app for browsing and watching dramas and anime.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS 4
- **Routing:** React Router 7
- **Icons:** Lucide React
- **Animations:** Motion (Framer Motion)
- **AI Integration:** Google Gemini API (`@google/genai`)

## Project Layout

```
/src
  main.tsx         - App entry point
  App.tsx          - Root component with routes
  index.css        - Global styles / Tailwind
  /components      - Reusable UI components (Layout, etc.)
  /pages           - Page components (Home, ShowDetails, Watch)
index.html         - HTML template
vite.config.ts     - Vite config (port 5000, all hosts allowed)
package.json       - Dependencies and scripts
```

## Development

```bash
npm install
npm run dev        # Starts on port 5000
```

## Environment Variables

- `GEMINI_API_KEY` - Required for Google Gemini AI features

## Deployment

Configured as a static site deployment:
- Build: `npm run build` → outputs to `dist/`
- Deployment target: static
