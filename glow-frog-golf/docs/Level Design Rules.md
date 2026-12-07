# Glow Frog Golf — Level Design Rules

Status: working design direction, December 3, 2026. The core premise is established; numerical tuning and proposed mechanics remain subject to playtesting.

Companion document: `Glow Frog Golf - Visual Rules.md`.

## 1. North star

Glow Frog Golf is full-length adventure golf with miniature golf elements and surprise events. Each level represents an entire golf hole, not a compact putting puzzle. The frog travels through a stylized blacklight night garden, encountering terrain, creatures, interactive props, rewards and setbacks along the way.

The central experience is the journey from tee to cup: aim, leap, land, discover what happens, adapt and continue. Reaching the hole is the destination; the events along the way are the entertainment.

- Build golf landscapes first, then populate them with playful interactions.
- Favor emergent adventures over prescribed sequences of correct shots.
- Allow players to explore, improvise, recover and occasionally get lucky.
- Do not require every obstacle to be a puzzle, shortcut or strategic decision. Some exist simply to create a delightful surprise.
- The game should feel like golf in a strange living garden, not an obstacle course with a cup at the end.

## 2. Scale and spatial structure

Design at the scale of a complete golf hole relative to the frog's movement range, not literal real-world yardage.

- A hole should usually require several meaningful launches to traverse.
- Provide enough lateral space for alternate landing positions, detours and accidental discoveries.
- Use portrait-friendly world layouts without forcing every hole into a straight vertical corridor.
- Include bends, broad open sections, narrow passages and occasional horizontal travel.
- Use the current maximum launch distance, bounce behavior and camera zoom to establish scale. Test actual reachable landing areas rather than assuming a fixed pixel distance.
- Long holes should contain distinct landscape sections, not merely more empty space.
- Preserve map exploration and camera readability; the player should be able to understand the overall direction of the cup.

## 3. Golf course anatomy

| Element | Design role |
| --- | --- |
| Tee / start | A readable opening with room to choose a direction. |
| Fairway | Broad, relatively reliable travel and landing space. |
| Rough | Organic borders and interior patches; may conceal creatures or other encounters. |
| Landing zones | Natural clearings where a frog can stop and choose its next shot. Not mandatory checkpoints. |
| Water | Landscape-defining ponds, inlets or channels that can be jumped over or entered. |
| Sand | Organic hazards that affect subsequent movement and scoring. |
| Green | A quieter final area around the cup where precision matters. |
| Cup | The clear destination, with sufficient space for a satisfying final approach. |
| Decorative vegetation | Frames the landscape, communicates terrain and creates atmosphere without obscuring gameplay. |

Fairways, rough, sand and ponds should have natural, irregular outlines. Avoid repeated identical blobs, evenly spaced props and rectangular obstacle grids. A pond should feel like part of the geography, not a water sticker placed on top of a field.

## 4. Reusable hole archetypes

Borrow concepts from traditional golf architecture, adapted to frog movement. These are starting points, not rigid templates.

| Archetype | Layout | Experience |
| --- | --- | --- |
| Open meadow | Wide fairway with scattered landscape features | Freedom, experimentation, gentle introduction |
| Dogleg | Fairway bends around rough or water | Changing direction and optional corner cutting |
| Cape | Fairway curves along a large pond | Choose how much water to cross |
| Split fairway | Two or more paths around a central feature | Different encounters on different routes |
| Narrows | Broad sections connected by a pinch point | A brief precision challenge |
| Island green | Cup on a landing area surrounded by water | Dramatic final approach |
| Hook / horseshoe | Landscape wraps around a central feature | Horizontal exploration and tempting shortcuts |
| Rolling adventure | Several connected clearings with distinct terrain and props | A long journey with varied discoveries |

Combine archetypes when appropriate. Avoid making every hole a narrow corridor, an island challenge or a forced trick-shot puzzle.

## 5. Route design and player agency

- Provide at least one reasonably forgiving route to the cup.
- A direct route may be possible, but should not always be the most interesting or reliable route.
- Reward exploration with optional targets, unusual encounters, useful props or scenic discoveries.
- Allow routes to merge, diverge and reconnect naturally.
- Use golf's strategic design philosophy most often: choices with trade-offs. Use heroic hazard crossings and penal precision sections selectively.
- Do not require a particular drum, net or other prop to be activated unless the hole is explicitly designed as a special challenge.
- A player who ignores optional encounters should still be able to finish.

## 6. Encounters and surprise events

Encounters are a core feature, not decoration. They can be beneficial, harmful, neutral or mixed depending on where the frog lands and what happens next.

### Encounter categories

- Helpful: boosts, bounces, convenient redirects, bonus targets.
- Harmful: reduced movement, point penalties, unwanted redirects.
- Mixed: a launch or displacement that could help or hurt depending on position.
- Ambient (proposed): harmless creature reactions, environmental animations and playful discoveries that add character without affecting the score.

### Placement rules

- Place encounters where they make environmental sense: snakes in rough, nets near suitable clearings, water interactions in ponds, tiki props in themed clusters.
- Mix visible opportunities with partially concealed surprises. Do not label every interaction or reveal every outcome in advance.
- Preserve readable terrain and give players enough feedback to understand what just happened.
- Surprise should come from discovery and interaction, not unexplained changes to the controls or arbitrary punishment.
- Include quiet stretches between encounters. Constant stimulation makes individual events less memorable.
- Use both deliberate encounters (the player aims for a prop) and incidental encounters (the player happens upon one).
- Prefer stable, authored terrain and encounter placement initially. Randomized encounters are a possible future extension, not an established requirement.

## 7. Existing gameplay elements

The following summarizes established prototype behavior and suggested placement. The implementation and latest tuning settings remain the authority for exact physics and scoring.

| Element | Existing role | Placement guidance |
| --- | --- | --- |
| Pond | Frog swims to shore after a water landing; swim strokes award points | Use irregular shorelines, inlets and broad water features; ensure recoverable exits |
| Sand trap | Point penalty, quarter-power exit, no hop on exit | Place near tempting landing areas or off the fairway; avoid trapping the player indefinitely |
| Snake | Emerges from grass, shakes and tosses frog; point penalty | Conceal within rough patches; leave other ways through |
| Land mine | Ragdoll launch and point reward | Use sparingly; allow amusing displacement and occasional beneficial outcomes |
| Tiki drum | Bounce and chain interactions | Cluster selectively where successive bounces could create interesting outcomes |
| Palm leaf | Flings the frog | Place near edges, bends or transitions where redirection is interesting |
| Fishing net | Trampoline-like bounce | Offer optional shortcuts, unusual landings or unexpected recovery |
| Target rings | Outer and inner scoring zones, once per launch | Place in optional clearings, near hazards or along alternative routes |

Do not introduce new scoring values, physics or encounter behavior solely because a layout calls for them. Treat new mechanics as separate proposals.

## 8. Emergent interactions

Design for interactions between existing systems, not just individual props.

Examples to explore in playtesting:

- A mine launches the frog into a pond, followed by a swim to an unexpected shore.
- A drum redirects the frog toward another drum or a bonus target.
- A net sends the frog across a water feature, potentially saving a shot.
- A snake tosses the frog into a different landing zone, sometimes accidentally helping.
- A player detours for a target and discovers an encounter they missed on a previous run.

These are possible outcomes, not scripted sequences or guaranteed mechanics. Verify that the actual physics and collision system support them. Avoid endless bounce chains, repeated scoring exploits, unavoidable repeated penalties and off-map landings.

## 9. Pacing and difficulty

A useful default rhythm is opening space, discovery, complication, recovery, final approach. Vary it between holes.

- Early holes: fewer encounter types, generous fairways and clear recoveries.
- Intermediate holes: more varied terrain, optional detours and combinations of familiar encounters.
- Advanced holes: longer journeys, more consequential route choices, complex interactions and tighter landing areas.
- Increase difficulty through layout and interactions before increasing obstacle density.
- Not every hole needs to be harder than the last. Include relaxed, scenic and comedic holes.
- Avoid stacking unavoidable negative events without a meaningful chance to recover.
- Let the final green provide a moment of precision and closure rather than another mandatory gauntlet.

## 10. Scoring and replayability

Reaching the cup is the primary objective. Existing encounter points and shot efficiency can support different play styles without forcing every player to optimize both.

- Make optional rewards worth discovering, but do not require collecting everything.
- A risky detour may yield points while costing additional shots.
- Preserve the distinction between an amusing setback and a frustrating failure.
- Ensure the player can understand score changes through clear feedback.
- Do not assume a final par system, star rating, leaderboard or scoring formula until approved.
- Replay value should come from different routes, landing positions and interactions, not merely memorizing a single correct solution.

## 11. Visual and mobile readability

Follow the companion visual rules: campy UV night garden, organic silhouettes, restrained glow, multicolor foliage and controlled retro carpet pattern.

- Keep playable surfaces visually distinct from decorative surroundings.
- Preserve clear silhouettes for the frog, cup, targets and interactive props at normal gameplay zoom.
- Use foliage to frame and guide, not to cover critical aiming or landing information.
- Concealed encounters may surprise the player, but terrain boundaries must remain readable.
- Test on a portrait phone at the actual gameplay zoom, not only in a zoomed-out editor.
- Use the explore-map view to evaluate the complete composition and overall navigation.

## 12. Level creation workflow

1. Choose a landscape identity, hole archetype and intended experience.
2. Establish the world bounds, tee, cup and approximate traversal length.
3. Sketch the fairway, rough, green and major natural features from a bird's-eye view.
4. Check plausible landing zones and routes using the current launch physics.
5. Add a small number of major encounter areas, then secondary discoveries and optional targets.
6. Consider how adjacent encounters might interact. Leave breathing room.
7. Add decorative foliage and environmental detail according to the visual rules.
8. Playtest conservative, aggressive, exploratory and deliberately inaccurate shots.
9. Adjust layout, density and recoverability before adding more mechanics.
10. Save the level definition, intended experience and playtest notes.

## 13. Playtest checklist

- [ ] Does this feel like an entire golf hole rather than a single putting puzzle?
- [ ] Is the landscape coherent and organic from above?
- [ ] Can players choose different routes or landing positions?
- [ ] Are there interesting things to discover along the way?
- [ ] Are there both pleasant and unpleasant surprises, with room for quiet travel?
- [ ] Can players recover from poor shots and negative encounters?
- [ ] Can all intended routes be traversed with the actual frog physics?
- [ ] Are there any softlocks, endless chains, unreachable areas or repeat-score exploits?
- [ ] Is the frog's position, aim and destination readable on a phone?
- [ ] Does the final approach feel satisfying?
- [ ] Would a second playthrough plausibly produce a different experience?
- [ ] Is the journey fun even when the player is not playing efficiently?

## 14. Level brief template

Copy this section when requesting or designing a new level.

```yaml
name:
landscape_theme:
hole_archetype:
intended_experience:
difficulty:
world_dimensions:
expected_traversal_shots: # estimate; verify in playtesting
tee_position:
cup_position:
major_terrain_features:
forgiving_route:
optional_routes:
encounter_areas:
bonus_opportunities:
possible_emergent_interactions:
quiet_areas:
final_approach:
visual_notes:
playtest_notes:
```

## 15. Still to decide

- Target shot counts, typical hole length and difficulty bands.
- Whether encounters are fixed, randomized or a mixture.
- Whether harmless ambient events become a dedicated mechanic.
- Whether par, points and shot count combine into a final rating.
- Encounter frequency, visibility cues and recovery limits.
- Whether holes have distinct biomes, signature events or progression unlocks.

Do not treat these open questions as approved implementation requirements.

## Design mantra

**Design a landscape worth traveling through, not a puzzle that happens to have a golf hole.**

## Addendum: mechanics in the build (December 4, 2026)

These are in the game now and available to any level. Add or remove them freely as testing goes.

| Element | Behaviour | Placement guidance |
| --- | --- | --- |
| Glow bugs (fireflies) | +1 each when passed; shared, so the first frog eats them. A resting frog hops to a swarm within ~170 on its own, up to twice per launch | Clusters near ponds, nets or rough so the pull can chain into something |
| Bounce mushroom | +3 and a short spring forward on landing | Small groves; where a spring leads somewhere interesting |
| Thorns | −3 and stops the frog | Edges of plantings and rough, near tempting lines |
| Gold ring | Worth 3 / 6 instead of 1 / 2 | Off the main line or behind danger |
| Whirlpool | Swirls the frog away and spits it out at a paired pond | A shortcut with a catch |
| Hawk | Carries the frog to one of its drop spots | Good or bad luck; drops must be on land |
| Croc, lily pads | Croc tosses a swimming frog; pads chain up to 4 hops | In ponds |
| Gila Monster Slide (desert) | Land anywhere on it (back, head or boulder, judged by where it looks like the frog is) or come down onto its back mid-hop, and the frog rides the rest of the slide down, +30 plus +10 per ~45 slid, then pops ~65 off the tail | Aim the tail at a ring or the next stretch; `gilas:[{x,y,tx,ty}]` is head (top) then tail |
| Scorpion (desert) | Land on it: +30, it pinches the frog, shakes it and flings it ~320 straight away from itself | Open fairway where a fling could help or hurt; `scorpions:[{x,y,angle}]` |
| Lip-in | A frog resting within ~30 of the cup drops in | All greens |
| Computer opponent | One CPU, Easy/Normal/Hard; misses on the meter in target mode | Validates routes: if it gets stuck, players will too |

Levels can now author encounter clusters (`extras: {swarms, shrooms, thorns}`) and several tee/cup `layouts` on one landscape. Lily Lagoon is the first sandbox built this way.
