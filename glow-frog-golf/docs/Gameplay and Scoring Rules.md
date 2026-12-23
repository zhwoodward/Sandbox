# Glow Frog Golf — Gameplay and Scoring Rules

Status: Ribbit King-inspired direction approved by the user; individual tuning values and implementation details remain provisional. This document supersedes earlier assumptions that par, minimum strokes, or distance to the cup should dominate level design. It complements the visual rules and level design study.

## 1. Core philosophy

Build a frog adventure with golf rules. The objective is to maximize points while reaching the cup within a limited number of turns. The cup is a cash-out opportunity, not necessarily the immediate destination. Players should willingly shoot away from it to pursue rewarding encounters. The highest score wins, not the fewest strokes.

## 2. Ribbit King reference rules

The following are the working reference rules reported in the preceding research discussion. They have not been independently reverified for this document; exact timing, multiplayer edge cases and multiplier formulas require verification against the original game.

- Hole-in-one: 1,500 points.
- Normal first frog-in: 1,000 points.
- Normal cup value remains 1,000 until a player finishes; no traditional par triggers decay.
- After the first player finishes, the remaining cup reward declines by 100 per additional turn. Verify whether the first reduction occurs immediately or at the next round boundary.
- Eight-turn limit: reach the cup by turn eight to earn a completion reward. Verify exact handling of unfinished players and final-round ordering.
- A standard match comprises four holes; highest cumulative score wins.
- Environmental points and special performance awards contribute to the score.

### Illustrative two-player hole

| Turn | Player | Opponent | Available cup reward |
|---|---|---|---:|
| 1 | Collect 200 | Collect 100 | 1,000 |
| 2 | Collect 350 | Approach cup | 1,000 |
| 3 | Collect 150 | Frog-in | 1,000 |
| 4 | Collect 300 | Finished | 900 |
| 5 | Collect 200 | Finished | 800 |
| 6 | Frog-in | Finished | 700 |

Player total: 1,900. Opponent total: 1,100. This example assumes decay begins on the next round; it is illustrative, not a verified replay.

## 3. Proposed Glow Frog Golf rules

Use the original game's scoring scale as the initial prototype rather than the earlier small +1/-1 economy. Do not add a stroke penalty or traditional par. Turns are a scarce resource in their own right.

| Parameter | Initial prototype |
|---|---:|
| Hole-in-one | 1500 |
| Normal cup | 1000 |
| Cup decay per shot after shot 8 | 100 |
| Shots at full cup value | 8 |
| Holes per match | 4 |

Multiplayer: alternate turns; a turn consists of one player-initiated shot plus all resulting hops, swimming and encounter chains. Resolve all events before passing control. A finished player takes no further shots.

### Settled rules (decided December 7, 2026)

**Cup value (replaces the Ribbit King first-finish decay).** A frog-in on shot 1 is a hole-in-one worth 1500 in total, for any player. Shots 2 to 8 are worth 1000, whether or not anyone else has finished, in solo and versus alike. There is no simulated solo rival.

**After shot 8.** Play continues. The cup drops 100 for every shot after the 8th (shot 9 is worth 900, shot 17 is worth 100). When the next shot would be worth nothing, the player is out of the hole with no cup points (after 17 shots). Encounter points still count during these extra shots. A toast announces the drop after shot 8.

**Ties.** The highest round total wins. A tie goes to the player with fewer total shots across the round. If still level, it is a shared win, and a shared win counts as beating the world's boss (you win their frog).

## 4. Encounter economy

Reference values reported in the previous discussion (not independently verified):

| Ribbit King encounter | Reported base points |
|---|---:|
| Swimming | +1/sec |
| Regular fly | +30 |
| Golden fly | +50 |
| Poison fly | +10 |
| Spider web | +30 |
| Web with spider | +60 |
| Lily pad | +30 |
| Bonus bubbles | +10 to +200 |
| Mystery spaces | +10 to +100 |
| Whirlpool | +30 |
| Snake, successful escape | +5 |
| Snake, failed escape | -50 |
| Mammoth | -30 to +150 |
| Flower field | +10 |

Use these as scale references, not a requirement to reproduce every creature. Rebalance existing Glow Frog Golf mechanics: ponds/swimming, bonus rings, land mines, tiki drums, palm leaves, fishing nets, snakes and sand. Exact new values are undecided. Preserve the existing physical behavior unless separately changed. Reward meaningful interactions, not just proximity or idle time. Negative encounters may have useful physical outcomes, such as launching the frog toward another reward.

**Added in play-testing — water geysers.** Geysers sit on open ground in clusters of 1, 2 or 3. Landing on one blasts the frog up on a column of water and holds it there for a random 2–7 seconds, scoring +10 for every second up. The frog then drops back onto the vent and the shot ends there (or carries on to snacks). Geyser seconds don't raise or ride the chain multiplier, and the same vent can't be retriggered until the next launch.

## 5. Multipliers and chains

Ribbit King reportedly increases scoring multipliers through successful interactions. Exact increment/reset rules remain unverified.

**Settled chain rule (December 7, 2026).** The chain lives for one launch and resets on the next player-initiated shot. Every positive encounter raises it one step: ×1, ×1.5, ×2, ×2.5, capped at ×3 (`CHAIN_MAX` = 5 steps). Values are rounded to the nearest 5. Penalties are not multiplied and do not break the chain. Bugs are multiplied but do not raise the chain. Swim strokes, totems, geysers and the cup are never multiplied. The cap bounds farming.

Illustrative chain (not a verified original-game formula): fly 30 x1, web 30 x2, bubble 100 x3, another bubble 100 x3 = 690 points. The purpose is to make clusters of interacting objects valuable.

A single shot might attract the frog toward a fly, send it into water, trigger swimming, bounce it off a net, then land in grass where a snake tosses it onward. Autonomous behavior and proximity triggers are experimental. Resolve the chain as one turn and keep the player informed of points earned.

## 6. Performance awards

Reported original-game examples: Swim King (100), Drive King (100), Crash King (200). Verify award conditions and values. Consider equivalent end-of-match awards for swimming, longest jump, collisions and chains. These are optional prototype features; they should reward memorable play without overwhelming core scoring.

## 7. Level design implications

- Build broad landscapes, not narrow obstacle tracks. The cup can be close enough for a hole-in-one or a short direct route.
- Expand laterally and beyond the cup. Provide reasons to travel away from the destination.
- Create distinct encounter clusters with clear opportunities, mixed risks and useful chain reactions.
- Make the direct route a legitimate choice, but not automatically the highest-scoring one.
- Give players enough information to estimate whether another detour is worth the lost cup value and remaining turn budget.
- Design environments first, then test alternate starting positions and cup placements.
- Preserve mobile readability and organic terrain. Elevation and autonomous frog behavior remain experimental.

## 8. UI and feedback

Show total score, current shot/round out of eight, current cup reward, and opponent score/status when applicable. Show the chain multiplier and floating encounter points during action. Clearly announce the first frog-in and subsequent cup decay. At the end of each hole, separate encounter points from cup points; at match end, show awards and cumulative standings. Provide an overhead exploration view.

## 9. Playtesting checklist

- Can a direct route finish quickly, while a skilled detour can outscore it?
- Is a hole-in-one attractive but not always optimal?
- Does the declining cup reward create a meaningful decision rather than an arbitrary punishment?
- Are eight shots sufficient to explore and return?
- Can encounters chain without infinite loops or repetitive farming?
- Does each landscape offer multiple worthwhile routes?
- Can players understand why they earned or lost points?
- Are the opponent and round-boundary rules consistent, including simultaneous round finishes and turn eight?

## 10. References and verification backlog

Links carried forward from the preceding discussion; not reopened for this export:

- Original strategy guide: https://gamefaqs.gamespot.com/gamecube/919992-ribbit-king/faqs/31334
- Tutorial: https://the-ribbit-king.fandom.com/wiki/Tutorial
- Gimmicks: https://the-ribbit-king.fandom.com/wiki/Gimmicks
- Course guide: https://www.speedrun.com/ribbit_king/guides/09tqr
- Longplay: https://www.youtube.com/watch?v=kpZgcaWnO6A

Verify cup decay timing, eight-turn handling, multiplier formula, repeatable rewards, award values and match/tie rules before calling this an exact recreation. The goal is faithful gameplay incentives, not a claim of exact mechanical equivalence.

**Guiding principle: The challenge is not necessarily getting to the hole. It is deciding when to get to the hole.**


## Boss powers (added December 5, 2026)

Each world after Tiki Island has a boss frog with one signature power that bends a rule of that world in its favour. Powers only apply to the boss, and only in a round of its own world. The world card shows the power before you play.

| World | Boss | Power | Status |
| --- | --- | --- | --- |
| Tiki Island | King Kahuna | none | Live |
| Dune Desert | Sheriff Sandy | Sand traps don't affect it: no −30, no stop, no quarter-power shot out. Its shot planning knows this. | Live |
| Polar Point | Frostbite | Lands on ice patches like normal ground (no slide) | Live |
| Black Sand Beach | Ember | Swims through lava like water (no burn, no bounce) | Live |
| Mushroom Forest | Old Morel | Not decided yet | — |
| Emerald Cliffs | Fergus | Not decided yet | — |
| Pirate Cove | Cap’n Croak | none | — |

Rounds now play the holes of the world you picked. Dune Desert's round is four holes: Dusty Gulch, Minefield Wash, Mesa Climb and Gila Run.

## Power-ups

Arm a power-up from the bolt button (bottom-left during play). Its icon rides on the frog's back, and your next shot uses it up. You can arm one at a time; tap Cancel to put it back.

| Power-up | Price | Effect |
|---|---|---|
| Rocket | 30 coins | Next shot reaches 35% farther, with matching power. Sparks trail the frog. |
| Slow-mo clock | 20 coins | The shot meter swings at half speed for that shot. |
| Crazy shot | 40 coins | Next shot goes 25% farther and the perfect zone grows (top 18% instead of 5%). After landing you're dizzy (circling stars, wobble): the following shot is half power. |

- **Reduced power is shown on the target, not the meter.** When you only have part of your power (sand: ¼, dizzy: ½), a dashed ring marks the shorter reach, labelled "¼ power" or "½ power", and the target can't go past it.
- **Item spots** (coconuts on Tiki, money bags in the desert): about 25% chance of a power-up (rocket 40%, clock 40%, crazy 20%), 45% coins (5–25), otherwise points as before. The computer only takes points.
- **Shop:** the Shop tab on the frog screen, reached from the world map. You can't buy during play.
- Dizzy and an armed power-up clear at the start of each hole.

## World mechanics (added December 12, 2026)

Every world now has its own four-hole round, plus a hidden space round.

- **Pirate Cove · cannons.** Land on a cannon (+100): it loads the frog, then fires it across the hole to a set landing spot. Ship decks and docks are raised wooden plateaus in the water. Item spots are gold coins.
- **Black Sand Beach · lava.** The ocean runs down the left side. Touch lava: −30 (same as sand) and the frog is bounced a short way (90–140) in a random direction; it keeps bouncing, −30 each touch, until it lands on ground. A big pool takes several bounces. After six bounces the bounces lean toward the nearest shore so it can't go on forever. Ember swims lava like water.
- **Black Sand Beach · animals and sea (December 23, 2026).** *Fire crabs* scuttle sideways: land on one and it grabs the frog and flings it about 360 away (+30). *Whales* float in the ocean: land on or swim into one (+50) and the spout holds the frog up for 2 to 5 seconds, +10 a second, then throws it to a set spot up the beach. The *underwater volcano* (+60) erupts and blows the frog 430 to 690 onto open beach.
- **Black Sand Beach · river (Lava Flats only).** It winds from the top right corner to the low end of the ocean, across every route. Land in it and the current carries you all the way down and out to sea. Bubbles worth 50 and 100 float in it, and richer ones (100 to 250) sit on its banks. The computer avoids it.
- **Black Sand Beach · sand castles.** Raised mesas, one or two steps, that work like the ruins on the Emerald Cliffs. Every step has a front door and a back door: land on the doorstep, or bounce in low, and the frog runs through and hops out of the other side for **+50**. A high hop still lands on top.
- **Mushroom Forest.** Giant bounce mushrooms (1.7× size and hit area) and pine stands that block like palm trunks.
- **Polar Point · ice patches.** Land on ice and the frog stops hopping and slides on at 62% of its landing speed, losing only 170 a second, until it stops or runs off the ice (where it stops quickly). Rings on the ice score only where the frog comes to rest. Bubbles pop as you slide through them. Frostbite lands on ice like normal ground.
- **Polar Point · luge runs (December 23, 2026).** Land anywhere on a run and the frog rides the rest of it, speeding up, then flies off the ramp 150–250 past the end (farther after a longer ride). Worth 30 plus 10 for every 150 of track ridden, with bubbles strung along the ice. One ride per run per shot. On Glacier Steps the ramp throws you onto the first step; on Frozen Lake one run goes up the shore to the green and the other shoots you onto the lake. The computer plans shots around them.
- **Polar Point · penguins.** Racks of six, set like bowling pins. Hop low or slide through them: +10 each, +50 for knocking down a whole rack in one shot. They waddle back after about five seconds.
- **Polar Point · polar bears.** They pace back and forth. Land beside one, or slide into it, and it swats the frog about 400 away: +40. They walk around a frog that is sitting in their way, and never touch one between shots.
- **Emerald Cliffs (Cliffs of Moher) · cliff edges.** Land past an edge and the frog falls to the sea, then goes back to where that shot was taken. The shot still counts. Castle ruins (plateaus with battlements) are scattered on the clifftops.
- **Deep Space (hidden).** Reached by hopping off the world map's island and swimming north. Once you launch you never stop until you land on a planet; the speed is set by the target distance (240–800). The rail and bumpers bounce you without slowing you (+10 per bumper). The cup is on a small planet that's hard to reach by accident. A flight that hasn't landed after 30 seconds goes back to where the shot was taken. The aim line shows the start of the flight. No boss.

## Multiplayer (added December 20, 2026)

Pass-and-play is built (one device, handed round). Play by link and party mode come next and reuse the same rules in `mp-rules.js`.

- **Entry:** hop into a world's cup on the map, then tap **Multiplayer** on the world card.
- **Modes:** *Co-op* (everyone vs the computer, to win frogs) or *Just play* (computer optional).
- **Holes:** 1 hole or 4 holes, from one world or random holes. Co-op offers only worlds the owner has unlocked; Just play offers every map world (not hidden Deep Space).
- **Players:** 1 to 4 people, each with a name and a unique frog: the main frog in Lime, Pink, Orange or Blue, or a boss frog the owner has won. The computer's boss frog can't be picked, and on random holes no boss of those holes' worlds can be picked. Frogs don't change between holes.
- **Computer:** co-op plays each hole's own world boss. Just play on one world plays that world's boss; on random holes one boss, drawn at random, plays the whole round. Boss powers apply only on holes of the boss's own world. The computer shoots fast; tap during its turn to fast-forward.
- **Turns:** one shot each, with a pass screen between people. Hole 1: owner, then join order, computer last. From hole 2: lowest points on the previous hole shoots first (computer included); on a points tie the player with fewer shots goes first; still level keeps the previous order. The order holds for the whole hole.
- **Shared course:** bugs, orbs and coconuts one frog takes are gone for everyone. Frogs pass through each other.
- **Winning frogs:** only in a full 4-hole co-op round of one world, when any player's total beats the computer's (a points tie goes to fewer shots; still level counts as a win). The frog goes to the device owner (player 1).
- **Saving:** the round saves after every shot and resumes mid-hole from **Continue round** on the map.
