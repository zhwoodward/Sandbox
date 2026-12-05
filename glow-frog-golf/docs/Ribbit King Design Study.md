# Glow Frog Golf — Ribbit King design study

Status: exploratory design research, not approved mechanics. Companion to the visual rules and level design rules.

## Core hypothesis

Glow Frog Golf should be a frog adventure with golf rules, rather than a golf game with a frog. Build full-length golf landscapes with miniature-golf interactions and surprising positive and negative encounters. The journey should be as entertaining as reaching the cup.

## Reference library

These links were identified in the preceding research discussion; they have not been independently reverified for this export.

- [Ribbit King course speedrunning guide](https://www.speedrun.com/ribbit_king/guides/09tqr): reported coverage of 20 maps, terrain, obstacles, shortcuts and navigation.
- [Original 2004 strategy guide](https://gamefaqs.gamespot.com/gamecube/919992-ribbit-king/faqs/31334): scoring, environmental interactions and course features.
- [Ribbit King Wiki tutorial](https://the-ribbit-king.fandom.com/wiki/Tutorial): gameplay and controls.
- [GamePro screenshot gallery](https://www.gamepro.de/galerien/ribbit_king_gamecube%2C44925.html): potential overhead camera references.
- [Complete longplay](https://www.youtube.com/watch?v=kpZgcaWnO6A): previously suggested timestamps are 3:30 for tutorial and 10:45 for the first match; verify before relying on them.

### Overhead map acquisition

No complete published map atlas was located in the preceding discussion. The game reportedly has a top-view camera accessed with Y on GameCube. Use a legally obtained copy in Dolphin or original hardware, enter versus mode, and capture each landscape from above. Stitch overlapping views if necessary. Record terrain, elevation, encounter clusters, starting positions and cup locations. The earlier research also reported four landscapes per planet with variable start and cup positions; verify this during capture.

## 1. World-first design

Course-first design creates a narrow path and distributes obstacles along it. World-first design creates a broad landscape that can be traversed in multiple directions, then places a tee and cup within it.

- Design recognizable geographic regions: ponds, groves, hills, islands, clearings and ruins.
- Use open spaces between encounter clusters; avoid uniformly scattering props.
- Allow lateral exploration and multiple viable approaches.
- Reuse a landscape with different start and cup positions to test how its geography changes play.
- Treat the fairway as a useful route, not a compulsory corridor.

## 2. Elevation as a mechanic

The preceding research identified hills, cliffs, mountains and platforms as important Ribbit King features. Glow Frog Golf currently uses a largely flat plane.

Experimental ideas:

- Uphill shots travel less far; downhill shots travel farther.
- Slopes redirect secondary hops.
- Cliffs create one-way shortcuts.
- Use nested organic contours, tonal changes and clear edges to communicate elevation from above.

Elevation must be readable on a phone and should not undermine aiming predictability.

## 3. The frog has a mind of its own

A frog that merely triggers collisions feels like a golf ball. A living frog notices and reacts to nearby things. Experiment with proximity-triggered behavior rather than requiring direct hitbox contact for every encounter.

| Proposed encounter | Frog behavior |
|---|---|
| Fireflies | Automatically hops toward nearby fireflies to eat them. |
| Lily pads | Jumps between neighboring pads. |
| Butterfly | Briefly chases it in an unpredictable direction. |
| Tall grass | Disappears, rustles around and emerges elsewhere. |
| Sleepy turtle | Climbs aboard and is carried across a pond. |
| Glowing mushroom | Eats it and temporarily gains jump power. |
| Crocodile | Panics and leaps away. |

These are proposals, not existing or approved features. Preserve player agency by keeping autonomous reactions bounded and giving encounters recognizable visual or audio cues.

## 4. Encounter chains and ecosystems

Place interactive elements so their outcomes can naturally lead into other interactions. Example hypothetical sequence from one shot:

1. Frog lands near a firefly.
2. Chases it into a pond.
3. Swims across, collecting points.
4. Hops onto a fishing net.
5. Gets launched into tall grass.
6. A snake grabs it and throws it toward the cup.

One player input produces six environmental events. The sequence is a design illustration, not a playtested or currently supported chain.

Use existing ponds, nets, tiki drums, palm leaves, mines, snakes, sand and targets to create small interacting ecosystems. Avoid making every chain mandatory or perfectly predictable. Leave quiet areas between clusters, and cap runaway chains so control eventually returns to the player.

## 5. Reward the journey

The preceding research described Ribbit King's encounter-based scoring, multipliers and end-of-match bonuses. The design opportunity is a meaningful tension between reaching the cup quickly and having a rewarding adventure.

| Action | Illustrative experimental score |
|---|---:|
| Reach the cup | +100 |
| Each shot | -10 |
| Swim stroke | +2 |
| Eat a firefly | +10 |
| Bounce off a net | +15 |
| Snake encounter | -15 |
| Successful encounter chain | Multiplier |

These values are unbalanced proposals and do not replace the existing scoring rules. A seven-shot adventure should potentially outscore an uneventful three-shot finish. Test for repetitive farming, excessive penalties and whether finishing remains worthwhile.

## 6. Give each landscape a memorable identity

| Concept | Defining feature |
|---|---|
| The Lily Lagoon | A sprawling pond with interconnected lily pads and small islands. |
| The Tiki Ruins | Ancient structures, drums, walls and chain reactions. |
| Mushroom Grove | Dense clusters of bouncing mushrooms and unpredictable launches. |
| Firefly Mountain | Elevated terrain, winding paths and glowing insects. |

These are original Glow Frog Golf inspiration concepts, not actual Ribbit King maps. Follow the approved visual rules: organic silhouettes, dark backgrounds, multicolored UV foliage, controlled texture and readable playable surfaces.

## 7. Next prototype: experimental sandbox

Before building many more levels or assets, test one landscape with:

- A broad, open environment rather than a narrow course.
- One large pond and one elevated area.
- Clusters of existing interactive obstacles.
- Fireflies that attract the frog autonomously.
- Chain reactions between encounters.
- Scoring that rewards exploration.

Move the tee and cup around the same landscape and compare runs. Observe whether players voluntarily detour, discover unexpected interactions, laugh at outcomes, understand why events happened, and want to replay. Compare the experience against a conventional corridor-style level.

## Open questions

- What is the actual obstacle density and distribution in Ribbit King's overhead maps?
- How much of its appeal comes from elevation versus autonomous frog behavior, scoring, presentation or encounter chains?
- How much uncertainty feels entertaining rather than unfair?
- How should exploration rewards compete with shot efficiency?
- Which mechanics are worth implementing before expanding the level library?

## Guiding principle

Design a landscape worth traveling through, not a puzzle that happens to have a golf hole.

## Export note

This document preserves the preceding discussion's research links, findings and design hypotheses in a project-reference format. The inline image galleries and conceptual SVG diagrams from chat are not embedded; their design distinctions are described in text. No actual Ribbit King overhead maps are included, and the reference claims have not been newly verified.
