# Glow Frog Golf: Visual Rules

Status: style guide, December 5, 2026. It was drawn from Tiki Island's holes (1–4), Lily Lagoon and the world map as they are built now. It is the companion to `Level Design Rules.md`, which already points here.

**How to use it:** every level and every world follows the rules below. A new world may change the **colours** in its palette slots (section 3) and its **props** (section 7). It keeps the **way things are drawn**: projection, light, shapes, layering, object language, type and UI. Where a rule quotes a number, it's the value the game uses today. Change it here first, then in the code.

---

## 1. The look in one paragraph

A campy blacklight night garden, seen from a gentle 3/4 view on a portrait phone. The ground is dark and quiet. Neon only appears where something matters: the rail, the cup, things you can land on, and the frog. Shapes are flat, organic and hard-edged, like cut paper under UV light. Light is shown as flat translucent discs, not airbrushed gradients. Nothing is a grid, a row or a perfect circle unless it is a made object (a cup, a drum, a ring).

## 2. Camera and projection (never changes)

| Rule | Value |
| --- | --- |
| Orientation | Portrait. The tee is at the bottom of the hole and the cup at the top. |
| View | 3/4 top-down. Upright things (plants, props, frog) stand up out of the ground. |
| Ground circles | Squashed vertically by **OVAL = 0.62**. This covers rings, pools, cups, shadows, vents and pads. |
| Raised ground | Plateau outlines are squashed by **0.8** around their centre. Each level rises **LIFT = 34** units. |
| Things on raised ground | They are drawn lifted by the ground's height. This applies to the frog, items, cups, effects, point bubbles, the aim and labels. Nothing on a plateau is ever drawn at sea level. |
| Occlusion | Anything behind a higher plateau is hidden by it, including frogs, rings and targets. |
| Play zoom | 0.4 by default (player-adjustable 0.3–1.2). Judge every level at this zoom, on a phone. |

## 3. Colour: fixed roles, swappable palettes

Colour works by **roles**. Each world fills the same slots with its own values. Tiki Island's values are the reference.

### 3a. Slots each world sets

| Slot | What it paints | Tiki value | Rule |
| --- | --- | --- | --- |
| Rough | Base ground of the course | `#08110d` | Very dark and low-saturation. Everything else must read against it. |
| Fairway tint | The mowable meadow over the rough | mint at 6% alpha | A translucent lift of the rough, never a separate opaque colour. |
| Foliage dark / mid / light | Border plants, bushes, ferns | `#071a12` / `#0d2e20` / `#155038` | Three steps of one hue family, all dark. |
| UV tips | The lit edge on foliage | mint, lime, violet, pink, orange (mixed) | Multicolour. Each clump picks one tip colour. |
| Plateau wall / top / rim | Raised ground | `#261A48` / `#163029` / `#35544B` | Wall darker than top. The rim is a quiet lighter edge. |
| Water | Ponds | `#0d221a` edge, `#020304` deep | Near-black water with a darker inner drop. |
| Sand | Traps | `#c9a564` with `#7a5f36` lip | The only warm, light ground. Keep it small. |
| Outside | Beyond the rail | retro carpet `#110e3a` under 80% `#05040e` | A pattern dimmed to near-void, with light spilling near the rail. |
| Ambient accent | Light spill, pools, ripples | mint `#3dffb0` | One accent hue per world for ambient light. |

### 3b. Colours that never change, so players learn them

| Meaning | Colour |
| --- | --- |
| The cup and its glow | Pink `#ff4fa8` with a cream `#fff1d6` lip |
| Rail (course edge) | Mint `#3dffb0`, mint-hi `#c8ffe9`, mint-deep `#0b5a40` |
| Points you gain | Yellow `#ffd23f` text |
| Points you lose / hazards | Pink |
| Launchers, heat, coconuts | Orange `#ff7a1a` family |
| Gold / prize | Lime `#b6ff3b` with cream |
| Text and UI cream | `#fff1d6` on void `#07060f` |
| Your frog | The brightest, most saturated thing on screen (starter Glow: lime) |

**Rule of contrast:** ground is dark, props are mid, interactive things are bright. If a decoration is brighter than an interactive object near it, dim the decoration.

## 4. Light

- **Flat light only.** A glow on the ground is two or three hard-edged translucent discs stacked (`lightPool`, `groundPool`), not a soft radial gradient. Gradients are reserved for sky and ocean backdrops.
- **Glow is restrained.** Use blur glow (`shadowBlur`) only on things that are actually lit: neon rims, flames, the cup's sparks, a world's name on the map, active rings. Never glow a whole surface, and never glow plateau edges.
- **UV rim.** Foliage and props get one lit edge (`uvRim`: a thin line plus a wide faint one). One rim per leaf or prop, on the side facing the viewer.
- **Ground pools.** Anything you can land on and that does something gets a faint tinted pool under it. That covers point rings, coconut pads, nets, drums, leaves and geysers. Tint the pool with the object's colour family.
- **Lights off.** Locked or inactive areas drop all glow and saturation (see section 11).

## 5. Ground and terrain

- **Organic outlines everywhere.** Courses, fairways, ponds, sand and plateaus are smoothed curves (`shapePoints`, `roundCorners`). No hard corners, straight runs or repeated identical blobs.
- **Fairway is a meadow, not a stripe.** Pools and paths of varying width wander and merge where they overlap. Never draw mowing stripes or patterns on the fairway.
- **Grass marks** are sparse tiny tufts and dashes in the ground colour. They are texture, not decoration.
- **Edge shade:** a soft dark band just inside the course edge (about 50–70 wide, about 16–28% black) seats the ground into the rail.
- **Zones and terrain types meet with a change of colour only.** Never put outline strokes between grounds, zones or terrain types. The only lines on the ground are rims that belong to an object (rail, plateau rim, pond edge).
- **Plateaus** follow the sketch: one flat wall colour with straight vertical sides, a flat top, and a soft lighter rim inside the top edge. No rock strata, base lines or glow rings. The wall's foot follows the top outline shifted down.
- **Water** is near-black with an inner drop and slow mint ripple rings. Isles in ponds use the rough plus the fairway tint. Lily pads are mint discs with a notch and faint veins.
- **Sand** is flat tan with a darker lip on its lower edge. It is never textured with noise.

## 6. Boundaries

- **Holes:** the mint **rail** is three strokes (a faint wide halo, a mint-deep drop shadow 7 below, mint with a mint-hi core). Multicolour border foliage clumps sit along the outside. The carpet beyond is dimmed, with a mint light spill near the rail.
- **World map (exception):** the island is a raised plateau-style cliff rising out of an ocean. There's no rail and no border plants. Instead there's a cliff wall with a few cracks, glowing shallows, and a white surf line at the waterline.
- The playable surface must always read as different from what's around it.

## 7. Props and foliage

- **Upright and grounded.** Every prop stands up from a dark ellipse shadow. Props are drawn in front of or behind the frog by their base y.
- **Flat fills, few colours.** Use two or three tones per prop and one UV rim. No gradients or texture noise on props.
- **Organic placement.** Use odd-numbered clusters and varied scale (0.7–1.2). No rows, grids or even spacing. Frame the play area; don't fence it.
- **Never cover the play.** Props stay clear of the cup, the tee, landing zones and the aim line at play zoom. Tall props belong at edges and between routes.
- **Theme lives in props.** A world changes which props appear (palms and torches; cacti; lava rock; autumn trees and giant caps; igloos and ice; stone towers; skull rocks and chests), not how props are drawn.
- **Gentle life.** Sway, bob or flicker slowly (about 1–2 Hz) and out of phase between neighbours. Nothing spins unless spinning is its purpose. The Rai stone bobs but doesn't rotate.

## 8. Interactive objects: one visual language

| Kind | Look | Colour family |
| --- | --- | --- |
| **Point rings (30/60)** | Animated dashed outer ring with the small value above it, plus an inner solid ring with the big value inside | Yellow-orange outer, pink inner |
| **Gold rings (100/200)** | Same structure as point rings | Lime outer, cream inner |
| **Cup** | Cream lip, pink ring, black hole, orbiting pink sparks, three flat pink light discs | Pink (fixed) |
| **Rai stone** | Carved cream disc with visible thickness and a hole, floating and bobbing over the cup. When sealed, it lies flat over the cup in greys. | Cream / stone |
| **Bounce (nets, mushrooms)** | A made object with subtle depth (a hoop's side band, a shaded far rim) | Mint / pink |
| **Launchers (leaves, drums)** | Bold flat shapes | Orange |
| **Hazards (thorns, mines, snakes, crocs, sand)** | Readable silhouettes; danger shown with pink or red accents | Pink / red |
| **Rewards (orbs, coconuts, bugs)** | Round, bright, labelled with their value where possible | Value-coded |
| **Geysers** | Short lava-rock crater cone with glowing water in the mouth. The spout is a flat banded column with streaks, a puffy two-tone foam crown and arcing drops. | Cyan water, violet rock |

Rules:

- Every interactive object has a ground pool, a clear silhouette at play zoom and, where it scores, its value shown on or above it.
- New mechanics reuse an existing shape language before inventing a new one. A new ring is a ring.
- Depth on objects is **subtle**: a short side band or a shaded inner rim, never full 3D.

## 9. Characters

- **Frogs:** a flat body, darker limbs, lighter bumps and big eyes. A skin is a six-colour set (body, limb, limb-dark, bump, eye, dot).
- **Bosses:** a skin plus one signature accessory that reads in silhouette (hat, lei, flame, cap, beanie, bandana). On portraits and in play, the accessory is the identity.
- Your frog is the most saturated thing on screen. Opponents are slightly less bright than you.

### 3D frogs (added December 23, 2026)

- **Where 3D is used:** things you look at up close, one at a time: the frog on the Frogs screen, the results screen, the pass screen, and the planets of Deep Space. Courses, maps and the frog in play stay 2D.
- **Still flat:** each surface is a lit colour and a shade colour with a hard line between them, plus one thin lit edge. No gradients, soft shadows, textures or reflections. Colours come from the frog's own skin palette.
- **Always optional:** every 3D picture has a 2D version that shows if 3D can't run.

## 10. Effects and feedback

- **Flat cartoon effects:** small solid particles, splash rings, foam blobs, drops. No smoke gradients, motion blur or bloom.
- **Effects attach to the object.** They spawn at the object's drawn position, including plateau lift, and ride with it.
- **Point bubbles:** Fredoka 700 at about 18px, with a 4px void outline. Yellow for gains, pink for losses. They float up and fade.
- **Camera beats:** the shot cam zooms in on the frog and eases back out. The world map keeps a steady camera.
- **Aim cam:** while aiming, the camera zooms to fit the frog, the aim indicator, the landing spot and a straight run-out past it (never the real bounces, which flip near rails and rocks and made the zoom jump), with a small margin to the screen edges (and below the HUD). Sideways shots on a portrait phone zoom out further than shots up the screen. The aim indicator, target and CPU arc stay a fixed size on screen.
- **Sound follows sight:** every visible event has a matching sound from the SFX set. Same action, same pitch.

## 11. States

- **Locked / inactive:** flat grey ground (`#2a2a2f`). Everything inside is drained to greys with its lights off: no flames and no glow. Signs are greyed and say what unlocks the area. Sealed cups have the Rai stone lying over them.
- **Highlighted / selected:** a pulse in scale or alpha on the object's own colour, never a new colour.
- **Disabled UI:** lower opacity. It keeps its shape.

## 12. Type

| Use | Font | Style |
| --- | --- | --- |
| Logo, screen titles | **Shrikhand** | Lime with a 2–3px mint-deep offset shadow. "Glow" in mint with a soft mint glow. |
| UI, labels, buttons | **Fredoka** 500/600/700 | Cream on dark panels. Muted text `#a9a3c4`. |
| In-world labels (values, signs, bubbles) | Fredoka 700 | Always with a dark outline stroke so they read over any ground |

## 13. UI

- **Panels ("signs")** are dark `#0f0c22` cards with rounded corners and a thin mint edge. Each has a Shrikhand title, a cream body and a round × close.
- **Round plaque buttons** are 46px circles with line icons. They sit in screen corners: menu top-left, frogs bottom-left, map bottom-right.
- **Primary buttons** are mint with dark text and an optional small second line. **Ghost buttons** have a dark fill and cream text.
- **Toggles** are iOS-style switches in mint, with a muted one-line note under any that need explaining.
- Respect safe areas and keep thumb targets of at least 44px. Never put UI over the frog or the cup at play zoom.

## 14. Performance is part of the style (phone first)

- Cull anything off screen. Cache anything that doesn't move (zone geometry, meadow loops, map ground).
- Avoid per-frame gradients and canvas `filter`. Keep `shadowBlur` to small accents.
- Clip sparingly over large areas. Ponds and plateaus must not drop frames on a phone.
- If an effect needs a heavy technique to look right, redesign the effect.

## 15. Do / don't (from playtesting so far)

| Do | Don't |
| --- | --- |
| Wander and merge fairways; vary pool sizes | Stripes, rows or evenly spaced shapes |
| Hard colour edges between zones | Outline strokes between zones or terrain |
| Flat discs of light | Airbrushed radial glows on the ground |
| Plateau: flat wall, flat top, soft inner rim | Strata lines, base lines or glow rings on plateaus |
| Lift everything on raised ground, including effects | Anything drawn at sea level under a plateau item |
| Rai stone bobbing, upright | Spinning stones; strings on floating things |
| Same ring structure for every point value | One-off styles per value |
| Subtle depth on made objects | Full 3D shading |
| Cartoon water: banded column, puffy foam | Thin realistic water or noise textures |
| Keep the frog and cup the brightest things | Decorations out-glowing interactive objects |

## 16. New world checklist

1. **Palette sheet:** fill every slot in 3a (rough, fairway tint, three foliage tones, UV tips, plateau wall/top/rim, water, sand, outside, ambient accent). Leave 3b alone.
2. **Prop kit:** five to eight upright props in flat fills with one UV rim each, and a ground shadow. Include at least one tall edge prop and one low ground prop.
3. **Signature terrain:** one landscape idea that changes the shape of holes (cliffs, dunes, ice, forest canopy). Express it with the existing terrain tools first.
4. **Boss frog:** a skin plus one silhouette accessory.
5. **Readability pass:** at play zoom on a phone, check that the frog, cup, rings and hazards are the brightest and clearest things, and that terrain edges read.
6. **Locked look:** check the world's area on the map in its grey, lights-off state.
7. **Performance pass:** pan the full hole on a phone and watch for drops over water and plateaus.

## 17. World sheets

### Desert (Dune Desert): Wild West in daylight

- **Palette:** golden sand rough, a pale sunlit fairway tint, sun-bleached dunes with brown wind ripples, and red-rock mesas and boulders. Outside the course is warm brown felt printed with UV horseshoes, stars and geckos. The rail is lime.
- **Items:** point rings, pads and hazards use deep, saturated colours with dark outlines so they read on bright sand. Bubbles keep the same colours as every other world, so players learn one set of values.
- **No water patches.** The only exception is a hole marked as an oasis (`oasis:true`).
- **Swaps:**

  | Tiki item | Desert version |
  | --- | --- |
  | Land mines | TNT |
  | Drums | Barrel drums |
  | Leaf launchers | Springboards |
  | Bounce nets | Rope nets |
  | Thorns | Cholla cactus |
  | Coconuts | Money bags |
  | Planting beds | Sparse scrub |
- **Not in the desert:** bounce mushrooms, purple mushroom rings or geysers.
- **Desert-only:** dust devils, which drift around a spot, lift the frog and fling it in a random direction.
- **Dust devil ride:** the frog is drawn inside the funnel (back half of the dust behind it, front half over it), rides up to the very top, pops out of the mouth with a puff of dust, then is flung.
- **Mine / TNT blast:** a white flash, a ground shockwave ring, a fireball that cools from yellow to red into light smoke, flying debris and a scorch mark. The frog is blasted higher, longer and farther than other launchers.
- **Frog vs. plants:** small plants (cacti, shrubs) only cover the frog when it is well behind them; a frog at or just behind a plant's base is drawn in front, so it is never hidden in a cactus.
- **Desert-only:** the Gila Monster Slide (a beaded pink-orange and black Gila lying with its chin on a boulder, a cream chute with glowing amber rails down its back), and scorpions, which glow cyan under the UV moon the way real scorpions do under blacklight.

### First-pass world sheets (December 12, 2026)

Each new world fills the palette slots in `THEMES` and draws its border and bed props from a small kit (`drawKit`). These are first passes, to be refined like the desert.

- **Pirate Cove:** sandy rough, deep-sea felt outside, wooden plateaus with planks (ships and docks), palms, barrels and treasure chests. Item spots are spinning gold coins. Cannons sit on a dashed gold pad and point at where they fire.
- **Black Sand Beach:** black-sand rough, an ocean down the left side, glowing orange lava pools with drifting dark crust and bubbles, lava rocks with glowing cracks, palms. The sea is deep teal with slow cyan wave crests and a pink-white surf line. Sand castles are warm tan with bucket ridges, round corner towers, battlements and pink and cyan flags. Fire crabs are red with cracked shells and small flames; the whale is navy with a pale belly and a cyan rim; the volcano glows orange through the water.
- **Mushroom Forest:** autumn-brown rough, pine trees (for palms), giant red and orange mushrooms, leaf piles.
- **Polar Point:** snow-blue rough, white snow plateaus, pale-blue ice patches with shine streaks and cracks, snowy pines, ice crystals, snow mounds. Luge runs are ice chutes between snow banks with cyan and violet lane lights, white chevrons running toward the finish, flags at the start and a pink-edged ramp at the end. Penguins are navy with an orange beak; polar bears are white with a pink scarf and a cyan rim.
- **Emerald Cliffs (Cliffs of Moher):** green fields, cliff edges drop to a dark sea with a grey cliff face, stone castle ruins (plateaus with battlements), oaks, sheep, towers and stone walls.
- **Deep Space (hidden):** black starfield, nebula glows, slowly turning 3D planets in three flat tones (craters or bands, rings on some), pink-rimmed bumpers that flash when hit. The cup's planet has a pink rim. No border props.
