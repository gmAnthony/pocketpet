# Pocket Pet 🐣

A Tamagotchi-style digital pet for **micro:bit V2** with a 1.8" colour screen,
built by a kids' STEM class (grades 2–7). The kids write prompts on paper,
Anthony runs them with Claude, and the code lands here.

![The seven pets in different worlds](docs/screen-preview.png)

*(Preview rendered from the code, not a photo of the real screen.)*

## What's in here

| Path | What it is | Who changes it |
|---|---|---|
| `pet-state.ts` | The shared pet numbers (`pet.hunger`, `pet.happiness`, `pet.energy`, `pet.mood`, `pet.age`, `pet.name`) | Everyone agrees first |
| `looks.ts` | The main screen, the Stats screen, choosing a world or pet | **Looks** group |
| `worlds.ts` | The seven landscapes and the weather | **Looks** group |
| `menu.ts` | The round menu buttons and the LED patterns | **Looks** group |
| `pets.ts` | Every pet's name, colours and small game picture | **Looks** group |
| `pet-pictures.ts` | The big pet pictures, as numbers | Claude, from drawings |
| `paint.ts` | Smooth painting tools | Claude |
| `brain.ts` | How the numbers change, and the mood | **Brain** group |
| `fun.ts` | Mini-games, sounds, shake/tilt | **Fun** group |
| `cactus-run.ts` | The Cactus Run game, started by `funPlay()` | **Fun** group |
| `chaos-game.ts` | The Game of Chaos: tilt to eat dots, started by `funPlay()` | **Fun** group |
| `race-game.ts` | Race to Win: tilt to change lanes, started by `funPlay()` | **Fun** group |
| `main.ts` | Wires buttons to the three groups | Anthony |
| `lcd/` | The screen driver, a separate MakeCode extension | Anthony |
| `guides/` | One-page prompt guides for each group + a shared cheat sheet | — |
| `TESTING.md` | Weekend test steps for MakeCode on the MacBook | — |

## How the groups hand off

```
 Buttons / shake ──► main.ts leaves a note ("feed", "play", "nap", "shake")
                         │
       ┌─────────────────┼──────────────────────┐
       ▼                 ▼                      ▼
   fun.ts           brain.ts               looks.ts
   funPlay() ──score──► brainPlay(score)    looksDrawEverything()
   funFeedSound()   brainFeed()            looksDrawStats()  (every 5 s)
   funOnShake()     brainTick() (5 s)      looksAnimate()    (10× a second)
                    brainNap()             looksDrawPetAt(x, y) ◄── Fun games
                         │
                         ▼
                   pet-state.ts  (only Brain writes; Looks & Fun read)
```

Rules that keep it simple:
1. **Only Brain changes the pet numbers.** Fun returns a score; Looks just reads.
2. **Don't rename the functions Main calls** (listed at the top of each group file).
3. Every meter is 0–100 and **100 is always good** (`hunger` 100 = full tummy).
4. Button handlers only set `nextAction`; the main loop does the work one thing
   at a time, so two groups never draw at once.

## Starter behaviour

- **B** (left) moves along the menu, **A** (right) picks. Top row: Stats, Food, Sleep, Games, Healing, Lights, World, Shop. Bottom row: LED lights, Avatar, and nine empty circles for new ideas.
- Healing and Shop only say "soon!": they need health and coins from the Brain group first.
- Seven pets drawn by the class (Avatar button), each with a face for every mood. Seven worlds (World button), each with its own weather that starts at random.
- The chosen pet and world go back to Duck and Grassland when the power goes off.
- Food / Happy / Energy meters are on the Stats screen and tick down every 5 seconds. The paw button turns red when one is low; age goes up every 2 minutes.
- **Food** feeds (+20 food, nom sound). **Games** opens **Pick a game** (B = next, A = play). Games add happiness and use energy:
  - **Cactus Run**: tap to jump, hold to fly, 1 point per obstacle.
  - **Game of Chaos**: tilt to eat dots, 1 point per dot. The pet grows, and the border ends the game.
  - **Race to Win**: tilt to change lanes. Happy face = faster, sad face = back to the start, swirly = game over. Reaching the finish line gives the best score.
- **Sleep** (or **A+B**) naps (night background, energy refills, wakes when full). **Shake** plays a silly sound.

## ⚠️ Battery safety

The **3.7 V LiPo must NOT be plugged straight into the micro:bit's battery
connector.** That connector expects 3 V max (e.g. 2×AAA); a charged LiPo is
up to 4.2 V and can damage the micro:bit. Use a LiPo charger/regulator board
(3.3 V output, with charging and protection) between the battery and the
micro:bit or expansion board. Pick this out before the case-design session,
since it changes the case size.

## Adding the screen driver to another project

MakeCode → Extensions → paste `https://github.com/gmAnthony/pocketpet/lcd`.
Pins and troubleshooting: [`lcd/README.md`](lcd/README.md).
