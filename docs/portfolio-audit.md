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
