## Thumbly — Development Notes

### Commands
- `npm run dev` — Start dev server (localhost:4321)
- `npm run build` — Production build
- `npm run preview` — Preview production build

### Framework
- Astro v7 + React islands for interactive components
- Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- Zustand for state management (React only)

### Architecture
- Static sections use `.astro` components (Navbar, Hero, Footer, Metadata)
- Interactive sections use `.tsx` React components hydrating via `client:load`
- All AI analysis runs client-side via Canvas API (no backend needed)
- Thumbnails fetched from `https://img.youtube.com/vi/{videoId}/{key}.jpg`
- Resolutions waterfall: maxresdefault → sddefault → hqdefault → mqdefault → default

### Key Files
| Path | Purpose |
|------|---------|
| `src/pages/index.astro` | Main page layout |
| `src/layouts/Layout.astro` | HTML shell, SEO, fonts |
| `src/styles/globals.css` | Tailwind + custom CSS |
| `src/types/index.ts` | TypeScript interfaces |
| `src/stores/useStore.ts` | Zustand global state |
| `src/lib/youtube.ts` | URL parsing/validation |
| `src/lib/thumbnail.ts` | Thumbnail detection |
| `src/lib/ai.ts` | Heuristic AI analysis |
| `src/lib/colors.ts` | Color extraction |
| `src/lib/storage.ts` | localStorage history |
| `src/components/ui/` | Reusable primitives |
| `src/components/*.astro` | Static sections |
| `src/components/*.tsx` | React interactive islands |

### Design Tokens
- Background: `#09090B`
- Surface/Cards: `#111111` / `#18181B`
- Primary (YouTube red): `#FF0000`
- Accent (blue): `#3B82F6`
- Text: `#FFFFFF` / `#A1A1AA`
- Radius: 20px (cards), 14px (inputs), 12px (buttons)
