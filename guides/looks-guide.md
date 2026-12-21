# Looks Group Prompt Guide 🎨

**Your job:** everything you SEE on the screen: the pet, its faces, the
meters, the colours and little animations.

**Your files:** `worlds.ts` (landscapes, weather), `pets.ts` (pets and colours),
`menu.ts` (round buttons), `looks.ts` (the screens)

## The pet numbers (read them, don't change them)

`pet.hunger` · `pet.happiness` · `pet.energy` · `pet.mood` · `pet.age` · `pet.name`
(All meters: 0 = bad, 100 = good. Mood words: happy, ok, hungry, sad, sleepy, asleep.)

## Screen facts

- 160 wide × 128 tall. (0, 0) is the **top-left**.
- The picture behind the pet goes from y = 20 to y = 111. The menu is above and below it.
- Big pets are up to about 76 dots tall. Small game pets are 16 × 16.
- Picture letters: **k** black, **w** white, **r** red, **o** orange, **y** yellow,
  **g** green, **l** lime, **b** blue, **c** cyan, **p** purple, **i** pink,
  **n** brown, **a** gray, **s** peach, **.** see-through.

## How to write a great prompt

1. Say **what** should change. ("Make the pet purple.")
2. Say **when**. ("…only when it is hungry.")
3. Say **where** on the screen, if it matters. ("…in the top-right corner.")
4. Draw it! You can draw a picture on grid paper with colour letters.

## Starter prompts (copy one, then make it yours)

- "In pets.ts, make the duck purple instead of yellow."
- "When `pet.mood` is "sad", draw a blue tear under the pet's left eye."
- "Give the pet a party hat. Here is my 16 by 16 drawing: …"
- "Make the background dark blue with yellow stars when the pet is asleep."
- "Change the Food meter colour to orange, and show the number next to the bar."
- "When `pet.hunger` is below 20, make the word 'hungry' flash."
- "Make the pet bounce up and down a little every few seconds."
- "Add a second idle animation: the pet looks left, then right."

## Please don't…

- …rename the functions Main uses: `looksSetup`, `looksDrawEverything`,
  `looksDrawStats`, `looksAnimate`, `looksNext`, `looksChoose`, `looksGoHome`, `looksDrawPetAt`.
- …change the pet numbers. That's Brain's job. Ask them!

## Prompt slip

> **Group:** Looks **Name:** ________
> **I want:** ____________________________________________
> **When:** ______________________________________________
> **Drawing (optional):** on the back ⟶
