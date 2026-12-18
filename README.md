# alvnvnc.site — Engineering Portfolio

Personal engineering portfolio and case-study repository for **Alvin Vincent Oswald Reba** (Backend-Deep Product, DevOps & IoT Systems Engineer).

## Stack

- **Framework:** SvelteKit 5 + TypeScript (`strict: true`) + `@sveltejs/adapter-node`
- **Styling:** Tailwind CSS v4 + custom Tamed Blueprint-Editorial (`#F7F7F5` / `#1E3A5F` / `#002FA7`) design tokens
- **3D Visuals:** Dependency-free WebGL2 procedural topology engine (`src/lib/webgl/topology-engine.ts`, lazy-loaded): ortho scene FBO + 128×128 ping-pong cursor-trail FBO + ordered 8×8 Bayer halftone composite, with `prefers-reduced-motion` / no-WebGL2 SVG fallback

## Routes

- `/` — Hub landing with role lens switcher (`?lens=all|product|devops|iot`), 3D topology viewport, flagship case studies, engineering preview, experience, skills, and contact
- `/work` — Filterable catalog of all 8 systems across Flagship, Secondary, and Lab tiers
- `/work/[slug]` — Structured engineering case studies (architecture, tradeoffs, audit findings, verification evidence, limitations)
- `/engineering` — Repository contracts (`CLAUDE.md`), 4-stage CI/CD verification gates, filterable incident/audit log, and AI verification discipline
- `/resume` — Single-Source-of-Truth ATS resume with role highlight focus and print-ready CSS (`Print / Save PDF`)
- `/services`, `/services/[slug]` — Secondary consulting and contract capabilities

## Local Development

```sh
npm ci
npm run check
npm run dev
```

## Production Build

```sh
npm run build
PORT=4782 HOST=0.0.0.0 node build
```
