# Islands

**Approved 2027-01-01.** The single hillside town becomes four islands, one for each thing a visitor comes to see.

## Why

One island held everything, so projects, jobs and the About house competed for attention. One island each makes the
four destinations readable from the first screen.

## What gets built

| Island | Holds | Notes |
| --- | --- | --- |
| Projects | One warehouse, open at the front, with nine rooms | Each room keeps its project's animation and controls. Veto, Stencil and Forge are on the ground floor |
| Experience | A dock | Three boats moored, the fourth sailing in, and the four-tower gate for Hyderabad |
| About | The house | With the cacti for Arizona |
| Contact | The lighthouse | On its own rock, no pier |

The islands stand apart in open water. The camera glides between them.

## What must not change

- The palette, the water, the lighting, and the change between day and night.
- Page addresses, cards, search, keyboard use, reduced motion, and the version without WebGL.
- Load and frame times.

## Approaches considered

- **One warehouse with nine rooms (chosen).** One clear house for projects, and every animation survives.
- **A workshop among nine buildings.** Less to rebuild, but still one building per project.
- **Keeping some town houses behind the warehouse.** More village, but the warehouse stands out less.

## How

- Every room is built and animated in its own coordinates. `ROOMS` in `lib/town/plan.ts` says where it stands and how
  big it is, so a room can move without touching its animation.
- The opening screen has one sign per island. Pointing at a room still names its project.
- The still pictures are redrawn from the finished scene.
