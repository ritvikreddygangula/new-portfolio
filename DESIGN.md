# Design

**Four islands you can look around. One warehouse holds every project, each in a room doing its job. Every boat is a job.**

## Why islands

A list of cards makes a visitor read before they see anything. A place lets them look first, get curious, and go
where they like. Each island answers one question, so the first screen already says what there is to see:

| Island | Section | What stands there |
| --- | --- | --- |
| Warehouse | Projects | Nine rooms, open at the front. Veto, Stencil and Forge are on the ground floor. |
| Dock | Experience | Three boats moored, and the next job still sailing in. The four-tower gate is for Hyderabad. |
| House | About | A study with the lights on, and cacti for Arizona. |
| Lighthouse | Contact | A light on its own rock. |

Each room acts out what its project does, so the point lands before the text does:

| Room | Project | What happens there |
| --- | --- | --- |
| Gate | Veto | Carts arrive. The gate lets one through, holds one for you, and turns one away. |
| Print shop | Stencil | A new picture needs its stencil cut once, by a person. After that the roller prints it alone. |
| Foundry | Forge | One tower is lit and hands out work. Put it out and the next one lights. |
| Classroom | TagAlong | The teacher points at a term and the student hears its name. |
| Archive | DeltaLedger | Two filings lie open and the changes between them are marked. |
| Round table | Meeting Intelligence | Pages of talk leave as one short stack. |
| Two towers | Chatify | Notes travel a line between two people. |
| Observatory | Deep Research | One question goes out to three telescopes and comes back as one answer. |
| Market | Stock Picker | Three stalls are looked over and one gets the flag. |

## Getting around

- **Several ways to reach everything:** scroll the walk, press a sign or a room, open the map, use the menu,
  or use the row of dots. Every project has its own address, so Back works and links can be shared.
- **The visitor never drives the camera.** It stands in good places and flies between them. Dragging looks
  around by up to 34 degrees and cannot get lost.
- **One sign for each island:** the opening picture names four places, not nine. Pointing at a room names its project.
- **Always say where you are:** the menu and the dots mark the current stop, and each card names its place.
- **Show little, offer more:** a card holds one line, one control and one result. Detail opens on request.
- **Search:** Command K (or Control K) opens the map ready to type. It finds projects, jobs, skills and links.
- **Things you can press look it:** the project buttons have a raised edge and wiggle briefly when they come into
  view, until one has been tried. Reduced motion turns the wiggle off.
- **The real thing is one press away:** every project links to GitHub, and to its live site if it has one, before
  anyone has to step inside.
- **Night first:** the islands open at night. A visitor who turns it to day gets day from then on.
- **A way out:** “Back to the islands”, Escape and the signature all lead home.

## Look

- **Type:** Boska for names and headings, Supreme for reading, Mrs Saint Delafield for the signature only.
- **Day:** cream sky `#f6ead8`, paper cards `#fffaf0`, forest ink `#24342d`, clay `#a5452a`.
- **Night:** ink blue `#17233f`, cards `#1f2e50`, cream `#f8eedc`, lamp `#f3b46c`. The button moves the sun;
  windows, lamps and the lighthouse come on.
- **Shape:** round-topped arches, in the buildings, the portrait, the bullets and the way buttons fill.
- **Motion:** one spring for the camera, one ease for the page. Things travel, they do not pop.

## How it is built

- `lib/town/build.ts` lays out the islands from the parts in `kit.ts`, `warehouse.ts` builds the shell and `rooms.ts`
  the nine rooms. No model files: a worker builds the geometry in the browser.
- `plan.ts` holds the islands, rooms, camera positions and click areas. The ground and the sea read the same island
  shapes, so the shallows always follow the shore. A room is drawn and animated from its own middle, so it can be moved
  or resized there without touching its animation.
- `scene.ts` draws it, `acts.ts` runs the small stories, `store.ts` connects the page to the picture.
- The page is complete without the picture. Every word, link and control is ordinary HTML, and still images in
  `public/town` cover first paint and browsers without WebGL. Redraw them with `scripts/shoot-town.mjs`.
- With reduced motion the camera cuts instead of flying and nothing loops.
- On a slow machine the picture drops sharpness first, then reflections.
- The still pictures and the live camera share one framing rule: `framed()` in `lib/town/scene.ts` and `.town__still`
  in `app/globals.css`. Change both together and run `scripts/shoot-town.mjs` again, or the town will appear to jump
  as the page opens.
