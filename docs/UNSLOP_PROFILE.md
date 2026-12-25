# Infinity Community — Un-Slop & Performance Profile

Guided by `unslop.md`, this document records the generic defaults stripped from Infinity Community and the intentional visual + speed choices kept.

## Generic Defaults Avoided
- No purple/blue/neon AI-SaaS gradients or floating glass blobs.
- No giant pill-rounded card piles — crisp `2px–4px` architectural radii and hairline `#27272A` / `white/10` borders.
- No repetitive identical card grids — Featured uses a **1-left + 4-right (`2×2`)** editorial split.
- No fake counters, dummy accounts, or placeholder "local demo" UI copy.
- No heavy JS animation libraries blocking hydration or bloating the bundle.

## Signature Patterns Kept
- **Linear-style SVG Infinity Mark** (`src/components/infinity-mark.tsx`): GPU-composited `stroke-dashoffset` highlight beam tracing continuously along the `∞` loop.
- **Restrained Monochrome Glass**: `backdrop-blur-md bg-[#0A0A0A]/80 border-white/10` strictly on the sticky header and hero telemetry grid.
- **Calligraphic Poster Typography**: User-selectable serif/script poster cards (`Pinyon`, `Playfair`, `Cormorant`, `Instrument`, `Cinzel`, `Syne`) lazy-loaded via `preload: false`.
- **Reduced-Motion Compliance**: Every CSS animation freezes cleanly under `prefers-reduced-motion: reduce`.

## Speed Optimizations Applied
1. **30s Server Cache + Tag Invalidation** (`unstable_cache` + `revalidateTag("projects", "max")`) on `listPublicProjects()`, eliminating redundant cross-region Supabase PostgreSQL round-trips on every page view.
2. **Font Preload Trimming**: Only `Inter` and `JetBrains Mono` preload on initial paint; the 6 calligraphic poster fonts set `preload: false`.
3. **Header Auth Request Reduction**: `PublicHeader` fetches `/api/auth/me` once on mount instead of on every route change.
4. **Next.js Config Tuning**: `compress: true`, `images.formats: ["image/avif", "image/webp"]`, `optimizePackageImports: ["lucide-react"]`, and immutable `Cache-Control` headers for `/images/*`.
