# CLAUDE.md

## 1. Project Overview

An interactive 2D coffee machine showcase and simulation website inspired by a single flagship automatic bean-to-cup machine: the **De'Longhi Magnifica Plus** (ECAM320.70 / ECAM322.70 series).

The site combines a premium appliance product showcase with a live, approachable browser simulation. Visitors can interact directly with the machine's controls and 3.5" touch display to test real-world features—adjusting coffee amount (aroma/dose) and water volume, trying one-touch recipes, and watching animated brewing feedback.

- **Scope Philosophy:** Approachable, responsive, product-demo simulation—not a hyper-realistic extraction physics engine.
- **Single Machine Focus:** Build around one flagship machine; do not add multi-machine switching unless explicitly requested.

### Roadmap Phases

- **Phase 1 (MVP — Done):** Coffee + water simulation.
  - Core controls: 5-level Aroma / Coffee Amount (mapped to grams) and Water Volume (ml).
  - One-touch black coffee & utility recipes: Espresso, Doppio+, Coffee, Long Coffee, Americano, Hot Water.
  - Signature toggles: Extra Shot, Water Temperature (Standard / High), Power / Warm-up & Auto-Rinse cycle.
  - Visible 1.9L water tank level and 250g bean hopper indicators.
- **Phase 2 (Implemented):** LatteCrema Hot milk system.
  - Detachable milk carafe (`carafeAttached` + `resources.milkMl`, demo capacity 500 ml), 3 foam consistency levels (Dense / Creamy / Light), and milk-based recipes (Cappuccino, Latte Macchiato, Flat White, Cortado).
  - Milk recipes carry an optional `milk: MilkSpec` (default/range ml, default foam, `foamFactor`, `milkFirst`, `layered`); black coffee recipes have none, so Phase 1 logic is untouched.
  - Brew outcome adds `milkMl`, `foam` and `layers` (cup bands bottom→top, ratios sum to 1). `getPourPhase(brew, progress)` decides coffee / water / milk at each moment (cappuccino & latte macchiato pour milk first).
  - New blockers `noCarafe` / `noMilk`; new actions `setMilk`, `setFoam`, `setCarafe`, `refillMilk`.
  - Display: Coffee/Milk tabs on the menu and on the customize screen (`settingsTab` in `useCoffeeMachine`). Machine SVG: `Carafe.tsx` (glass jug, foam dial on lid, milk tube + stream).

---

## 2. Brand & Design Direction

- **Aesthetic:** Italian premium kitchen appliance / De'Longhi-inspired visual language—dark anthracite & matte black surfaces, brushed metallic accents, warm espresso/crema highlights, crisp typography, and subtle illuminated status indicators.
- **Interactive Machine Surface:** A 2D SVG coffee machine with an embedded **3.5" full-touch color TFT display** UI on the angled front panel, dual coffee spouts, cup/drip-tray area, and animated visual feedback (coffee stream, crema layer, cup fill level, rising steam, and progress bar).
- **Showcase + Simulator Cohesion:** Product feature cards on the page should connect directly to the live machine—selecting a feature highlights or triggers it on the machine so visitors can try it immediately.
- **Page Shell (editorial SaaS-style reference):** The page around the machine uses a light oatmeal canvas (`oat #f0efe3`), ink text (`#232323`), electric-blue accent (`brand #0b4fff`) for CTAs/active states, oatmeal hairline borders (`#c3c2b2`), and monospace uppercase pill tags with a lightning glyph. Large tight-tracked headlines (Inter Tight, `-0.05em`), IBM Plex Mono for labels. A stepped "lifecycle rail" in the hero links pills for each machine state and fills blue as the live machine progresses; inactive step captions are blurred. Crema orange (`#fa6838`) is reserved for the machine's own display UI. Tokens live in `@theme` in `src/index.css`.

---

## 3. Tech Stack

- **Build Tool & Framework:** Vite + React + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` (no `tailwind.config`; design tokens in `@theme` inside `src/index.css`)
- **Graphics & Animation:** Modular inline SVG + CSS `@keyframes` animations (no heavy 3D/WebGL or game-engine libraries)
- **Testing:** Vitest for pure simulation logic in `src/simulation/` (`engine.test.ts`)

---

## 4. Architecture & Directory Structure

Keep simulation logic strictly separated from React UI components.

```text
src/
├── simulation/          # Pure TypeScript domain logic (zero React imports)
│   ├── types.ts         # Machine state, recipe, parameter, and brew result types
│   ├── constants.ts     # Machine limits (coffee g, water ml, tank/hopper capacities, timings)
│   ├── engine.ts        # Pure reducer (machineReducer) + ratio-based brew outcome calculations
│   ├── engine.test.ts   # Vitest unit tests
│   └── index.ts
├── data/                # Static product & recipe data synced between showcase and machine
│   ├── recipes.ts       # Phase 1 one-touch recipes with default coffee/water parameters
│   └── features.ts      # Feature cards: highlight target + MachineAction[] to run on the machine
├── audio/               # Procedural Web Audio machine sounds (no files/libs): scene.ts = pure state→sound mapping
│                        #   (tested), MachineSound.ts = synth layers (grinder, pump, pour, froth, heater) + chimes
├── hooks/               # React hooks bridging simulation state & timers
│   ├── useCoffeeMachine.ts  # useReducer + interval timers, display view, highlight spotlight, queued actions while warming
│   ├── useMachineSounds.ts  # Plays scene/one-shots from state; unlocks on first gesture; mute pref in localStorage
│   └── useSmoothScroll.ts   # Dependency-free weighted scroll (≈ GSAP ScrollSmoother smooth: 1.2): content layer is
│                            #   position:fixed + eased translateY; spacer keeps native height. Off for reduced motion /
│                            #   touch. Use scrollToElement() instead of scrollIntoView(); no position:sticky inside
│                            #   the layer — fixed UI (TopChrome) lives outside it and reads the --scroll-y CSS var.
├── components/
│   ├── machine/         # SVG machine parts (geometry.ts shares the 420x620 viewBox coords);
│   │   └── display/     #   the TFT display is real HTML overlaid on the SVG (Menu/Customize/Warming/Brewing/Done screens)
│   └── showcase/        # Header, LifecycleFlow rail, Hero, BrewReport, ResourcePanel, FeatureGrid, RecipeList, SpecsBand, ui.tsx primitives,
│                        #   RevealHeading (word-by-word reveal: masked words, 1.2s, 50ms stagger, power4.out, plays at 80% viewport)
├── styles/              # Custom CSS animations (pour stream, cup fill, steam, LED pulses)
├── App.tsx
└── main.tsx
```

---

## 5. Simulation & Machine Rules

### Machine Lifecycle States
`off` -> `warming` -> `ready` -> `brewing` -> `done`

- **`off`:** Machine is powered down; only the power button is active.
- **`warming`:** Brief automated heat-up / rinse animation; brew controls are locked.
- **`ready`:** Users can pick a preset recipe or freely adjust coffee amount, water volume, temperature, and Extra Shot, then start brewing.
- **`brewing`:** Controls are locked (except optional cancel/stop); display shows live progress while spouts pour and the cup fills.
- **`done`:** Displays brew summary (strength profile, ratio, cup visual) and allows resetting/brewing another cup.

### Parameters & Outcome Calculation
- **Coffee Amount (Aroma):** 5 intensity levels mapped to realistic gram doses (7g–14g), clamped within machine limits (7–20g).
- **Extra Shot:** adds one single shot on top — `EXTRA_SHOT_BOOST_G` (7g) **and** `EXTRA_SHOT_WATER_ML` (25ml, ~1:3.6) — so the cup fills more and stays at least as strong. `params.waterMl` keeps the chosen volume; `BrewResult.waterMl` includes the shot and `extraShotMl` records it (Americano counts it as coffee before the hot-water top-up).
- **Water Volume:** Configurable in ml (e.g., 30ml–250ml depending on drink), clamped within machine limits.
- **Presets:** Selecting a one-touch recipe populates default coffee and water values; users may still tweak them before brewing.
- **Transparent Ratio Model:** Brew strength, cup liquid color/crema tone, fill height, and tasting summary are derived deterministically from the water-to-coffee ratio and temperature—simple, predictable, and easy to unit-test.
- **Resource Indicators:** Track simulated water tank (1.9L) and bean hopper (250g) levels with a quick one-click refill when low.

---

## 6. Coding, UI & Accessibility Conventions

- **TypeScript:** Strict mode everywhere; avoid `any`. Model machine states and recipe IDs with union types.
- **Components:** Small, focused functional components. Keep SVG sub-parts modular (body, display, spouts, cup) rather than one giant monolithic SVG file.
- **Layout:** Responsive design—desktop split/hero showcase with the interactive machine as the centerpiece, stacking cleanly on mobile.
- **Accessibility:** Semantic HTML, clear `aria-label`s on machine buttons/sliders, explicit `disabled` states when locked, keyboard operability, and `prefers-reduced-motion` support for CSS animations.

---

## 7. Commands & Verification

```bash
npm run dev      # Start local Vite dev server
npm run build    # Type-check and build production bundle
npm run lint     # Run linter (if configured)
npm run test     # Run Vitest unit tests for src/simulation/ (if configured)
```

- Always run `npm run build` after code changes to verify TypeScript types and bundling before finishing a task.
- **Deployment:** every push to `main` runs `.github/workflows/deploy.yml` (npm ci → test → build) and publishes `dist/` to GitHub Pages at https://alpegoat.github.io/crema-lab/. Production builds use `base: '/crema-lab/'` (set in `vite.config.ts` for `command === 'build'`), so reference public assets with root paths (`/favicon.svg`) and let Vite prefix them; the dev server still serves from `/`.

---

## 8. Working Agreements & Guardrails

1. **Pure Simulation Core:** Never import React or DOM APIs inside `src/simulation/`.
2. **Respect Phase Boundaries:** Phases 1 (coffee + water) and 2 (LatteCrema milk) are built. Do not add features beyond them (e.g. multi-machine switching, other milk systems) until asked; keep types extensible.
3. **Lightweight Visuals:** Stick to SVG + CSS animations; do not introduce Three.js, Canvas game engines, or heavy animation frameworks without approval.
4. **Dependency Discipline:** Ask before installing new npm packages beyond the core Vite + React + TypeScript + Tailwind stack.
5. **Keep Docs Fresh:** Update `CLAUDE.md` whenever the architecture, simulation states, or scripts meaningfully change.
