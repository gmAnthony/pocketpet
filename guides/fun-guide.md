# Fun Group Prompt Guide 🎮🎵

**Your job:** mini-games, sounds and music, and what happens when you
**shake** or **tilt** the micro:bit.

**Your file:** `fun.ts`

## The pet numbers (read them, don't change them)

`pet.hunger` · `pet.happiness` · `pet.energy` · `pet.mood` · `pet.age` · `pet.name`
(All meters: 0 = bad, 100 = good.)

Instead of changing numbers, your game **returns a score from 0 to 100**.
Brain turns the score into happiness.

## When your code runs

- `funPlay()` when **Games** is picked: run a game, then `return` a score
- `funFeedSound()` when **Food** is picked
- `funOnShake()` when the micro:bit is **shaken**

During a game you can draw anything on the screen. When the game ends,
the Looks group's screen comes back by itself.

## Things the micro:bit can do

Buttons A and B · shake · tilt left/right/forward/back · the little speaker ·
the 5×5 red lights · the touch logo · the microphone (how loud) ·
a timer · random numbers.

⚠️ The micro:bit is held **upside down**, so tilting left reads as "right" to
the micro:bit (and forward/back swap too). Just say which way the *player*
tilts in your prompt, and Claude will flip it.

## How to write a great prompt

1. Say **how the game starts** and **what the player does**.
2. Say **how you win or lose** and **how the score is worked out**.
3. Say **what you hear** (happy notes, sad notes, a tune).

## Starter prompts (copy one, then make it yours)

- "Make a catch game: a star falls from the top, tilt the micro:bit to move the pet. 5 stars. Score = 20 points per catch."
- "Make a reaction game: wait a random time, then show GO! Press A fast. Faster = higher score."
- "Make a Simon game with 3 coloured boxes and a note for each colour."
- "When I shake it, the pet gets dizzy: play a wobbly sound and show swirly eyes for 2 seconds."
- "Make the eating sound a crunchy 'nom nom nom' with three short notes."
- "Play a little birthday tune when `pet.age` goes up."
- "If the room is very loud (microphone), the pet covers its ears."

## Please don't…

- …rename `funPlay`, `funFeedSound`, `funOnShake`.
- …make a game longer than about 30 seconds (the pet gets hungry meanwhile!).
- …forget to `return` a score at the end of `funPlay`.

## Prompt slip

> **Group:** Fun **Name:** ________
> **Game / sound idea:** __________________________________
> **How you win / the score:** _____________________________
