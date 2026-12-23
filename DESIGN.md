# Design

**A small harbour town you can walk through. Every building is a project doing its job, every boat is a job.**

## Why a town

A list of cards makes a visitor read before they see anything. A town lets them look first, get curious, and go
where they like. Each building acts out what its project does, so the point lands before the text does:

| Place | Project | What happens there |
| --- | --- | --- |
| Gatehouse | Veto | Carts arrive. The gate lets one through, holds one for you, and turns one away. |
| Print shop | Stencil | A new picture needs its stencil cut once, by a person. After that the roller prints it alone. |
| Schoolroom | TagAlong | The roof lifts off. The teacher points at a term and the student hears its name. |
| Foundry | Forge | One tower is lit and hands out work. Put it out and the next one lights. |
| Archive | DeltaLedger | Two filings lie open and the changes between them are marked. |
| Observatory | Deep Research | One question goes out to three telescopes and comes back as one answer. |
| Round table | Meeting Intelligence | Pages of talk leave as one short stack. |
| Two towers | Chatify | Notes travel a line between two people. |
| Market | Stock Picker | Three stalls are looked over and one gets the flag. |
| Harbour, house, lighthouse | Experience, About, Contact | The next job is still sailing in. |

## Getting around

- **Several ways to reach everything:** scroll the walk, press a sign or a building, open the map, use the menu,
  or use the row of dots. Every project has its own address, so Back works and links can be shared.
- **The visitor never drives the camera.** It stands in good places and flies between them. Dragging looks
  around by up to 34 degrees and cannot get lost.
- **Always say where you are:** the menu and the dots mark the current stop, and each card names its place.
- **Show little, offer more:** a card holds one line, one control and one result. Detail opens on request.
- **Search:** Command K (or Control K) opens the map ready to type. It finds projects, jobs, skills and links.
- **Things you can press look it:** the project buttons have a raised edge and wiggle briefly when they come into
  view, until one has been tried. Reduced motion turns the wiggle off.
- **The real thing is one press away:** every project links to GitHub, and to its live site if it has one, before
  anyone has to step inside.
- **Night first:** the town opens at night. A visitor who turns it to day gets day from then on.
- **A way out:** “Back to the town”, Escape and the signature all lead home.

## Look

- **Type:** Boska for names and headings, Supreme for reading, Mrs Saint Delafield for the signature only.
- **Day:** cream sky `#f6ead8`, paper cards `#fffaf0`, forest ink `#24342d`, clay `#a5452a`.
- **Night:** ink blue `#17233f`, cards `#1f2e50`, cream `#f8eedc`, lamp `#f3b46c`. The button moves the sun;
  windows, lamps and the lighthouse come on.
- **Shape:** round-topped arches, in the buildings, the portrait, the bullets and the way buttons fill.
- **Motion:** one spring for the camera, one ease for the page. Things travel, they do not pop.

## How it is built

- `lib/town/build.ts` lays out the town from the parts in `kit.ts`. No model files: a worker builds the geometry
  in the browser. `plan.ts` holds the terraces, camera positions and click areas.
- `scene.ts` draws it, `acts.ts` runs the small stories, `store.ts` connects the page to the picture.
- The page is complete without the picture. Every word, link and control is ordinary HTML, and still images in
  `public/town` cover first paint and browsers without WebGL. Redraw them with `scripts/shoot-town.mjs`.
- With reduced motion the camera cuts instead of flying and nothing loops.
- On a slow machine the picture drops sharpness first, then reflections.
- The still pictures and the live camera share one framing rule: `framed()` in `lib/town/scene.ts` and `.town__still`
  in `app/globals.css`. Change both together and run `scripts/shoot-town.mjs` again, or the town will appear to jump
  as the page opens.
