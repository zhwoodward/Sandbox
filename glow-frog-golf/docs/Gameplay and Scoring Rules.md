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
| Cup decay per round after first finish | 100 |
| Maximum shots per player per hole | 8 |
| Holes per match | 4 |

Multiplayer: alternate turns; a turn consists of one player-initiated shot plus all resulting hops, swimming and encounter chains. Resolve all events before passing control. A finished player takes no further shots.

### Settled rules (decided December 7, 2026)

**Cup decay.** Rounds are counted by shot number, shared by all players. The cup holds 1000 until the first frog-in, then drops 100 for every later round, starting with the next round (a player finishing later in the same round still gets the full 1000). Any frog-in on shot 1 is a hole-in-one worth 1500 in total, even if someone else already finished. The cup is clamped at zero.

**Solo.** A simulated rival frogs in on shot 3 (`SOLO_RIVAL` in game.js). Cup rewards by shot: 1500, 1000, 1000, 900, 800, 700, 600, 500. A toast announces the rival's frog-in. This stands in for opponent pressure and is not a Ribbit King rule. Never describe it as par.

**Eight-shot limit.** Eight shots is a hard limit. A player who has not frogged in after shot 8 is out of the hole: they keep their encounter points and get no cup points. A toast warns before the last shot.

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
| Polar Point | Frostbite | Grips the ice where players slide further | Planned |
| Black Sand Beach | Ember | Lava burns players (penalty) and bounces them out; the boss swims through it like water | Planned |

Rounds now play the holes of the world you picked. Dune Desert's round is currently one hole, Dusty Gulch.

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
