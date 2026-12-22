# Portfolio audit, December 2026

A critique of the site as it stands on `main` (`455c516`), made before any redesign work.
Measured on a production build at 1440 x 900 and 390 x 844.

## The short version

The site is tidy, fast and honest. It is also a document. It explains the work in sentences when
the work itself is unusually easy to *show*: a call gets stopped, a teacher points, a server dies
and nothing is lost. A visitor has to read to find any of that out.

| Measure | On `main` | Why it matters |
|---|---|---|
| Visible words | 1,259 | A skim covers a small fraction of this |
| Length, desktop / phone | 8.3 / 13.3 screens | The phone page is half project cards |
| Projects at full weight | 9 | Veto competes with a 2024 LSTM exercise |
| Buttons and disclosures in Work | 14, plus 16 links | 30 decisions before Experience |
| Things that move at rest | 0 | The page looks finished before you arrive |
| Mobile LCP, throttled | 2.8 s | Over the 2.5 s target; the portrait is the LCP |
| Serious axe violations | 1 | YC link's label does not contain its visible text |

## Element by element

Plain fix = what basic good practice would do, with no new technology.

| # | Element | What is wrong | Plain fix |
|---|---|---|---|
| **Overall** | | | |
| 1 | Palette | Cream, high-contrast serif, terracotta. This is the most common look AI tools produce, so it reads as generated even though it was chosen | Take colour from something that is actually yours |
| 2 | Type | One italic clay word per headline is the only typographic idea, repeated in hero, projects and contact | One family used at real extremes of size |
| 3 | Rhythm | Rule, serif heading, small grey note, content: the same opening five times | Give each section its own shape |
| **Header** | | | |
| 4 | Signature | The most personal mark on the page. Keep it. On phones it overlaps content as you scroll | Keep, but give it clear space |
| 5 | Glass island | Four links and a theme toggle in a floating pill: a template signature by now | A plain bar, same links |
| **Hero** | | | |
| 6 | Name | Correct and legible, but says nothing about you | Keep the name; let the picture carry the idea |
| 7 | Intro line | “Systems that hold up, and AI agents that help people” is good, then set small and grey | Make it the second thing you read |
| 8 | Arched portrait | Friendly photo in a wedding-invitation frame. It takes the strongest spot and shows no work | Move to About, drop the arch |
| 9 | Caption, “R.” stamp | Decoration. Third time the name appears on one screen | Cut |
| 10 | Two calls to action | Fine. Both change colour only | Keep one primary |
| 11 | School and GCM strip | Hides your best proof (560+ hours) in 14 px type, and omits Clipboard Health, your next job | Lead with where you are going next |
| **Work** | | | |
| 12 | Heading and note | “A few things I’ve built. Three projects. Three different problems.” Eleven words, no information | Cut the note |
| 13 | Veto | The only interactive piece, and the right instinct. But it is a form: 3 buttons, 3 boxes, 2 arrows, a verdict, a reason and a disclaimer, about 110 words for one idea | One picture, three buttons, one line of result |
| 14 | TagAlong | The best story here (a blind student hears what “this” is) and the visitor has to press play on a video to get it | Let them point at the board |
| 15 | Forge | “Raft-replicated coordinators, gRPC workers, Kafka-backed event log” means nothing to a recruiter. The good demo is hidden behind “How Forge works” | Show a failure, then show nothing was lost |
| 16 | Highlight chips | “Built at HackPrinceton”, “LangChain” and “1,500 checks/s” all get the same weight | One number per project |
| 17 | Repetition | Each project says itself five times: title, hook, description, chips, caption | One sentence |
| 18 | Other projects grid | Six equal cards, each with a date, paragraph, 3 chips, 1 to 2 links and an accordion. 2,000 px on a phone | A list: name, one line, year |
| 19 | Weak claims | “High prediction accuracy”, “Cloud deployment” with no numbers | Demote; do not repeat on the home page |
| 20 | Detail accordions | Real substance (evals, idempotency, fail-closed) that cannot be linked to or shared | Give each project its own page |
| **Experience** | | | |
| 21 | Sage panel | A second card colour with no meaning | Drop it |
| 22 | Summary plus chips | Two sentences and three metrics per role, then bullets behind “Details” | One result per role, the rest on demand |
| 23 | Clipboard Health | Your next role looks the emptiest | Set it as the headline of the list |
| **About** | | | |
| 24 | “Behind the systems.” | The statement is about queues and retries again. Nothing about the person | Say the karate line; it is the memorable one |
| 25 | Facts table | School and degree repeat the hero | One line of facts |
| 26 | Belt drawing | A 70 px CSS stripe carries the most distinctive fact about you | This should be the whole site |
| 27 | Now exploring | Good and current, but reads as another table | One sentence |
| **Skills** | | | |
| 28 | Six rows, 41 items | Lists React beside Raft. Nobody hires from this list, and it takes most of a screen (786 px) | One line of what you reach for; the full list on demand |
| 29 | “L1” to “L6” | Numbers imply an order that does not exist | Cut |
| **Contact** | | | |
| 30 | Invitation | Clear. Then offers email button, email text, copy button, form and four links: eight ways to do one thing | Email, copy, form |
| 31 | Form | Works. Placeholders repeat the labels | Drop the placeholders |
| **Footer, 404** | | | |
| 32 | Footer | Repeats the contact links and ends the page on nothing | End on the idea |
| 33 | 404 | Fine, unrelated to anything else | Same idea, failed |

## What is worth keeping

The signature, the honest numbers, the Veto interaction, the karate line, the light and dark themes,
the message form, keyboard support, and zero layout shift.

## What other portfolios are doing (checked 22 December 2026)

Thirteen recent portfolios were opened and looked at. No claim here about popularity on X: no evidence was found.

| Seen | Example | Taken or avoided |
|---|---|---|
| One object that changes per project, with real HTML text beside it | [Houmahani Kane](https://houmahani.com/) | Taken. Its 3D failed to load in our test browser and the text carried it, which is why every stage here has a still |
| Work visible at once | [Mathias Adolfsson](https://mathiasadolfsson.dev/) | Taken |
| A metaphor that carries the career facts | [Dennis Piskovatskov](https://javaee.solutions/) | Taken: the belt is a true fact and does the explaining |
| Each project is its own world | [Guillaume Colombel](https://guillaumecolombel.fr/) | Taken, smaller: each project gets one thing you can do |
| Black loader, then “Enter” | [Joseph Santamaria](https://joseph-san.com/), [Daiki Fujita](https://daikifujita.com/) | Avoided. Nothing here stands in front of the content |
| Drive or walk around to find the work | [Bruno Simon](https://bruno-simon.com/) | Avoided |
| Fake operating systems and terminals | [Evan Poliquin](https://poliqu.art/welcome) | Avoided |

On readers: in a [UXfolio survey](https://blog.uxfol.io/how-hiring-managers-review-ux-portfolios/) of people hiring designers,
65% spent under four minutes on a first look and 35% stopped when effects were heavy. That is design hiring, from a
company that sells portfolio tools, so treat it as a hint. It is the reason nothing here blocks scrolling.

## From critique to build

Anthropic’s [Opus 5.6 announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) claims better spatial
awareness, 3D models, simulation and front-end work. It does not mention Three.js. The third column is what that turned into here.

| Critique | Plain fix | What was built with 3D, simulation or generated type |
|---|---|---|
| 1, 4, 8, 26. Looks generated; the belt is a 70 px stripe | Use something true about Ritvik | A stitched cotton belt, all geometry and texture made in code. White gi, black belt, red and blue competition mats, gold thread |
| 2, 6. The name says nothing | Real extremes of size | Archivo’s width axis is tied to the belt’s tension: pull it and the name stretches from 62% to 125% |
| 7. “Systems that hold up” is buried | Say it second | The knot shows it. A cloth strip was simulated being tied and pulled (`scripts/bake-knot.mjs`), then saved as 24 KB of keyframes |
| 13. Veto is a form | One picture, one line | The call’s name is sewn on the belt. Allowed runs through the gate, “ask” waits for you, blocked crumples |
| 14. TagAlong needs a video | Let them point | A blackboard. Point at a term and read, or listen to, what the student hears |
| 15. Forge is jargon | Show a failure | Three belts hold a tray of jobs. Cut the leader: it sags, another leads, nothing falls |
| 16, 17, 22. Everything has equal weight | One number each | One sentence and one number per project and per role |
| 18, 19, 20. Nine full projects, details trapped in accordions | List plus pages | Three stages, six lines, nine pages with their own links. The unused line drawings from `main` now sit on them, recoloured as belt, thread and mat |
| 5. Glass island | Plain bar | A solid bar in the colour of the mat under it. Dark mode swaps the black belt for a white one |
| 23. Next job looks empty | Lead with it | “Next” is the widest word in Experience |
| 28. 41 skills | One line | One line, full list on demand |
| 32, 33. Ends on nothing | End on the idea | The footer is the same knot, tight, sewn “Always practicing”. The 404 is a belt with no knot |

## Result

Same machine, production builds, same tools.

| Measure | Before | After |
|---|---|---|
| Visible words, home | 1,259 | 477 |
| Length, desktop / phone | 8.3 / 13.3 screens | 8.9 / 9.4 screens. Desktop is slightly longer because each project now gets a full screen |
| Moves at rest | No | Yes, and stops off screen or with reduced motion |
| Mobile LCP, throttled | 2.8 s | 0.6 s |
| Serious axe violations | 1 | 0 |
| Layout shift | 0 | 0 |
| Scroll | 60 fps | 60 fps on an Apple M5 GPU, also with the CPU slowed 4x. Not tested on a real phone |

## Outside check

Two critics who saw only screenshots scored it with the Awwwards weights: 7.35, then 7.55 after the first fixes. The defects
from the second round were fixed afterwards and have not been scored again.
