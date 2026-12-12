# Design

The owner selected **Direction A: The editorial**, plus all six improvements in the visual choice board:
three featured projects, one signature interaction, sharper opening copy, a stronger personal moment,
varied layouts with a work-first flow, and a direct contact invitation.

## Brief

- **Subject:** Ritvik Reddy Gangula, software engineer, CS at Arizona State (May 2027), karate black belt.
- **Audience:** recruiters and engineers. **Job:** earn interest in the work and make contact easy.
- **Character:** warm, personal, assured. Editorial typography and a colour portrait establish the person;
  the work supplies the evidence.
- **Truth:** retain the existing roles, projects, dates, metrics, achievements, technologies and links.
  Headlines and invitations may be rewritten without inventing claims.
- **Platform:** responsive Next.js, light and dark themes, deployed on Vercel.

## Opening and flow

The hero pairs the Boska headline **“A little discipline. A lot of build.”** with the existing portrait in
an arch-topped frame. The second phrase is clay italic. The short introduction names Ritvik and his work
on backend systems and AI agents. “Explore my work” leads to projects; “Let’s talk” leads to contact.
The portrait caption reads “Engineer. Black belt. Always practicing.” A compact strip carries school,
graduation and the existing GCM Grosvenor result.

The page order is **hero → selected work → experience → about → skills → contact → footer**.
Selected work alternates a compact green interactive feature with two copy-and-media compositions,
followed by a visible grid of six smaller project cards. Experience sits in its own pale sage panel
with a career timeline, giving it a clear boundary against the paper background. Every role starts collapsed.

## Visual system

| Role | Dark | Light |
|---|---|---|
| Ground | `#1c1a17` | `#f2eee3` |
| Surface | `#25221e` | `#e8e2d5` |
| Ink | `#f0ebdf` | `#292d26` |
| Muted | `#a8a092` | `#625f53` |
| Clay accent | `#e27a54` | `#a23e29` |
| Moss | `#a3b684` | `#45662f` |

Light is the initial theme; a saved dark preference is respected. The Veto feature uses a forest-green
`#263e31` surface with cream ink in both themes.

- **Type:** Boska for display headlines, section and project names, and personal statements; italic for
  editorial emphasis. Supreme for reading. Martian Mono only for data and tool calls. Mrs Saint Delafield
  only for the signature.
- **Grid:** centered 72rem canvas, bounded reading measures, generous space between distinct sections.
  Hero and project columns stack on smaller screens.
- **Shape:** a photographic arch in the hero, restrained corners on project media and the Veto feature,
  pill actions and a glass navigation island.
- **Motion:** one coordinated opening reveal, existing GSAP/Lenis scroll treatment, and purposeful
  interaction states. Reduced motion removes the opening animation and smooth scroll. Content and
  controls remain available without animation.

## Navigation

Keep the signature emblem and centered glass island, with **Work / Experience / About / Contact**.
The lens follows the current or pointed section. On phones the island moves to the bottom.
Company logos and employer-site links remain beside experience entries.

## Selected work

- **Veto:** the compact green feature pairs its description and links with an interactive, local
  illustration. Three buttons select order lookup, a $250 refund requiring human approval, or a blocked
  $900 refund. Tool status, explanation and decision symbol update together. The example explicitly
  labels its rules as illustrative: it calls no service, executes no tools and moves no money.
- **TagAlong:** its actual click-to-load YouTube demo is visible beside the project story.
- **Forge:** its actual recorded video is visible in a reversed desktop composition. The existing
  cluster simulation remains inside its technical disclosure.
- **Other projects:** six small cards stay visible in a responsive three/two/one-column grid. Each
  retains its date, description, results, and links, with achievements and recorded media in individual
  technical disclosures. There is no workshop/archive disclosure.

Featured technical details use native disclosures. Opening or closing them refreshes scroll
measurements; media and the Veto interaction do not require opening technical details.

## Personal moment and contact

About pairs the existing statement and education facts with Ritvik’s own words:
**“Karate taught me focus, and how important feedback is.”** The stitched black belt supports the quote;
the headshot is already established in the hero. “Now exploring” moves here with its existing topics,
update date and conversation link.

Contact leads with **“Building something I could help with?”** and a direct email action. Resume,
LinkedIn, the visible email address and copy-email control stay close by. The message form is always
open in a full-sized right column on desktop and stacks below the invitation on smaller screens.

## Decorative options

`public/handcrafted-options.html` is a separate visual choice board with margin notes, a line monogram,
a belt stitch detail, and a maker’s mark. No decorative option has been applied to the portfolio.

## Earlier directions

Earlier versions explored a cluster-graph hero and a retrieval panel. The retrieval panel was too dense
for non-technical visitors and became a rotating result card. The approved editorial direction now
replaces that carousel with the portrait and introduces a simpler hands-on Veto example in the work.
