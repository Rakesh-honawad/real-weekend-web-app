# Real Weekend

Mobile-first weekend planning prototype. Uses Next.js static export because the provided project scaffold is Next.js; UI navigation is client-side and data is mock-driven. Run with `npm install && npm run dev`; build static assets with `npm run build`.

## Files
- `src/config.ts` — builder identity and required footer copy.
- `src/types.ts` — shared domain types.
- `src/lib/api.ts` — sole data boundary; mock functions and sample destinations. Replace internals here with the real API when available.
- `src/lib/mock/` — mock fixture data is currently defined in `src/lib/api.ts` to keep mock operations in the single data boundary.
- `src/lib/engine.ts` — replaceable weekend-hours calculation stub.
- `src/lib/format.ts` — rupee, hour, and relative-time formatting.
- `src/components/real-weekend.tsx` — planner, results, place, rating, admin, and stats UI.
- `app/page.tsx` — app entry; `app/layout.tsx` — metadata; `app/globals.css` — responsive design and themes.
- `next.config.mjs` — static export configuration; `vercel.json` — baseline deployment response headers.

All destination ratings/photos are sample data and marked as such in the UI. Demo admin password is `weekend`. This static prototype intentionally has no authentication backend or persistence; connect production admin authorization and data storage through `src/lib/api.ts` before launch.
