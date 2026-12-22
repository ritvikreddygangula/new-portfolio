# Design

The site before this one is in git at `455c516`. Why it changed is in [docs/portfolio-audit.md](docs/portfolio-audit.md).

## Concept

- **Idea:** Ritvik is a karate black belt who builds systems that hold, so the site is one black belt that carries load.
- **Signature:** the knot in the hero. Scroll, drag or press “Pull the belt” and it tightens while the name stretches wide.
- **Motion verb:** pull taut. Type goes from narrow to wide, buttons fill like a belt sliding through, pages change behind a drawn belt.
- **Idle:** the belt sways slightly. It stops off screen and with reduced motion.
- **Do not add gold bars to the belt.** They mean dan grades, and we have not been told a grade.

## System

| Role | Light, black belt | Dark, white belt |
|---|---|---|
| Ground, gi white | `#ecedec` | `#131417` |
| Ink, belt | `#131417` | `#ecedec` |
| Muted | `#55595e` | `#a3a6ab` |
| Veto, red mat | `#c92a1c` | same |
| Forge, blue mat | `#2246bf` | same |
| Gold, thread only, never text | `#dd9a22` | same |

- **Type:** Archivo for everything. Its width axis (62% to 125%) is the expressive part. Mrs Saint Delafield is only the signature.
- **Shape:** 4 px corners on controls and media. No cards, shadows or gradients in the page itself.
- **Header:** clear at the top of a page. Once scrolled it is a solid bar in the colour of the mat under it, and hides on the way down.
- **Copy:** one sentence and one number per project or role on the home page. The rest lives on `/work/[slug]`.

## Page

1. **Hero:** knot, name, one line, next job, four actions.
2. **Veto:** send a call at the gate. **TagAlong:** point at the board. **Forge:** cut a belt.
   On screens taller than they are wide, each stage sits between its words and its buttons.
3. **Also built:** six one-line rows.
4. **Experience:** result first, company second, detail on demand.
5. **About:** photo, the karate line, two sentences, tools on demand.
6. **Contact:** email and form. **Footer:** the knot, tight.

## How the 3D works

- `scripts/bake-knot.mjs` simulates a cloth strip being tied and saves 13 moments to `lib/stage/knot.json`.
- `lib/stage/belt.ts` builds the belt along any path. `lib/stage/scenes.ts` holds the scenes.
- `lib/stage/runtime.ts` owns one WebGL renderer and copies each visible stage into its own 2D canvas.
- Three.js loads after the page is readable. Until then, and without WebGL, stills from `public/stage` stand in.
  After changing a scene, run `scripts/shoot-posters.mjs` again.
- A stage acts on a click or tap, never on the start of a scroll. Buttons pressed before a scene loads are replayed into it.
- With reduced motion, scenes draw one finished frame per change. If frames run slow, resolution drops first.
