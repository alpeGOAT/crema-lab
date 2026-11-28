<p align="center">
  <a href="https://alpegoat.github.io/crema-lab/" title="Open the live Crema Lab site">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
      <img src="docs/logo.svg" alt="Crema Lab — open the live site" width="300">
    </picture>
  </a>
</p>

# Crema Lab

**Live demo: https://alpegoat.github.io/crema-lab/**

An interactive, in-browser simulation of a bean-to-cup espresso machine. You can power it on, pick a one-touch recipe, tune the coffee, water and milk, and watch every cup brew in real time, with animation and sound.

## What it is

Crema Lab is two things in one page:

- **A product showcase.** The page around the machine presents its features, recipes and specs.
- **A live simulator.** The machine in the middle works. You use it through its 3.5" touch display, the same way you would use the real one.

Everything on the page is connected. When you click a feature card or a recipe row, the machine powers on if it needs to, highlights the right control and applies the setting, so you can try that feature straight away.

### What you can do

- **Power on and warm up.** The machine heats up, runs an auto-rinse cycle, and then unlocks its controls.
- **Brew 10 one-touch recipes.**
  - Black coffee: Espresso, Doppio+, Coffee, Long Coffee, Americano, and Hot Water.
  - Milk drinks: Cappuccino, Latte Macchiato, Flat White, and Cortado.
- **Customize each drink.**
  - **Aroma:** 5 levels, from 7 g to 14 g of coffee.
  - **Water:** set in 10 ml steps.
  - **Temperature:** Standard or High.
  - **Extra Shot:** adds a single shot, +7 g of coffee and +25 ml of water.
  - **Milk:** set the volume and pick one of 3 foam levels (Dense, Creamy or Light).
- **Watch the cup fill.**
  - Coffee pours from the twin spouts.
  - Milk flows through the carafe tube.
  - The cup fills in layers of coffee, milk, crema and foam.
  - Steam rises when the drink is ready.
- **Listen to it.** The machine has synthesized sounds:
  - a chime when it powers on,
  - the grinder, then the "clunk" of the brew unit,
  - the pump buzz,
  - a pour sound that rises in pitch as the cup fills,
  - steam hissing while milk froths.
- **Manage supplies.** The machine tracks the 1.9 L water tank, the 250 g bean hopper and the milk carafe. You can detach the carafe, and refill any supply with one click when it runs low.
- **Read the brew report.** After each brew you see its strength, the water-to-coffee ratio, tasting notes, and a top-down view of the finished cup.

### How the results are calculated

The simulation aims to be approachable, not to model the physics of extraction. Strength, colour, crema, cup fill and tasting notes all come from a few transparent rules:

- **Strength** comes from the water-to-coffee ratio, plus a small boost when the temperature is set to High.
- **Milk** softens the strength and moves the colour through warm caramel tones.
- **Foam level** controls how thick the foam layer is.

The same settings always give the same cup.

## Inspiration

- **The machine.** The simulator is based on the **De'Longhi Magnifica Plus** (ECAM320.70 / ECAM322.70 series), a fully automatic bean-to-cup machine. It has:
  - a 3.5" full-touch colour display,
  - the LatteCrema Hot milk system,
  - a 1.9 L water tank and a 250 g bean hopper.

  The recipes, controls, lifecycle (warm-up, auto-rinse, brewing) and sounds follow how a machine of this type behaves. The sounds are generated in the browser and are not recordings.
- **The page design.** The layout follows modern editorial SaaS landing pages:
  - a light oatmeal background and an electric-blue accent colour,
  - large headlines with tight letter-spacing that appear word by word,
  - monospace pill labels on a stepped "workflow" line,
  - smooth, weighted scrolling.

  In this project, that workflow line follows the machine's live state.

> Crema Lab is an independent, fan-made simulation. It is not affiliated with or endorsed by De'Longhi.

## Tech stack

| Area | Technology |
|---|---|
| Runtime | [Node.js](https://nodejs.org/) 22.12+ (LTS recommended) |
| Build tool | [Vite](https://vite.dev/) 8 |
| UI framework | [React](https://react.dev/) 19 |
| Language | [TypeScript](https://www.typescriptlang.org/) 7, with `strict` mode on |
| Styling | [Tailwind CSS](https://tailwindcss.com/) 4, through `@tailwindcss/vite`; the design tokens are in `@theme` in `src/index.css` |
| Graphics and animation | Modular inline SVG and CSS `@keyframes`; no canvas, WebGL or animation libraries |
| Sound | Web Audio API: sounds are synthesized live, with no audio files or libraries |
| Smooth scrolling and heading reveals | Small custom hooks and components, with no extra dependencies |
| Testing | [Vitest](https://vitest.dev/) 5, for the pure simulation logic and the sound-scene mapping |

The machine logic is a pure TypeScript state machine in `src/simulation/`. It has no React or DOM code, so it can be tested on its own. React components only render its state and send it actions.

```text
src/
├── simulation/   Pure domain logic: types, constants, reducer, brew calculations, tests
├── data/         Recipes and feature-card definitions
├── audio/        Web Audio sound engine + pure state-to-sound mapping
├── hooks/        useCoffeeMachine, useMachineSounds, useSmoothScroll
├── components/
│   ├── machine/  SVG machine parts, the touch display screens, carafe, cup, sound toggle
│   └── showcase/ Header, hero, lifecycle line, brew report, features, recipes, specs
└── styles/       CSS animations (pour, steam, LEDs, heading reveal, sound bars)
```

## Getting started

You need [Node.js](https://nodejs.org/) **22.12 or newer**. The current LTS release is recommended. Node 24 and 26+ also work. Node 23 and 25 are not supported: the test runner (Vitest 5) does not accept them. Check your version with `node -v`.

```bash
npm install      # install dependencies
npm run dev      # start the dev server at http://localhost:5173
npm run build    # type-check and build for production (output in dist/)
npm run preview  # serve the production build locally
npm run test     # run the unit tests
```

> **Windows note:** if PowerShell says that running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. You can also use `npm.cmd run dev` instead.

## Accessibility

- Every machine control is a real, keyboard-operable button, with a clear label for screen readers. Controls show as disabled while they are locked.
- If you turn on "reduce motion" in your system settings, the animations, the smooth scrolling and the heading reveals are switched off.
- Sound only starts after you interact with the page. You can mute it with the **Sound on/off** switch under the machine, and the page remembers your choice.
