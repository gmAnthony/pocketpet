# Brain Group Prompt Guide 🧠

**Your job:** how the pet THINKS and FEELS. You decide how fast it gets
hungry, what makes it happy, when it gets sleepy, and how it grows up.

**Your file:** `brain.ts`

## The pet numbers (you are the only group that changes them!)

| Name | Means | Range |
|---|---|---|
| `pet.hunger` | tummy | 0 = starving, 100 = full |
| `pet.happiness` | happy | 0 = very sad, 100 = super happy |
| `pet.energy` | awake | 0 = worn out, 100 = wide awake |
| `pet.mood` | one word | happy, ok, hungry, sad, sleepy, asleep |
| `pet.age` | pet-days | +1 every 2 minutes |

## When your code runs

- `brainTick()` every **5 seconds**
- `brainFeed()` when **Food** is picked
- `brainPlay(score)` after a Fun game (score 0 to 100)
- `brainNap()` when **Sleep** is picked (or **A + B**)
- `brainWorkOutMood()` picks the mood word

## How to write a great prompt

1. Say **which number** changes. ("hunger")
2. Say **by how much** and **when**. ("goes down by 3 every tick")
3. Say **what happens** at the edges. ("If it reaches 0, the pet gets sad.")

## Starter prompts (copy one, then make it yours)

- "Make the pet get hungry twice as fast."
- "If the pet is fed when `pet.hunger` is already above 90, it gets a tummy ache and `pet.happiness` goes down by 10."
- "Add a new mood called "bored" when happiness is below 40 but food and energy are fine."
- "The pet can't play if `pet.energy` is below 15. It should stay sleepy instead."
- "When `pet.age` reaches 5, the pet grows up. Add `pet.stage` with baby, kid, grown-up."
- "At night (asleep) the pet gets hungry slower."
- "Give the pet a favourite food: every third snack is worth double."

## Please don't…

- …rename `brainTick`, `brainFeed`, `brainPlay`, `brainNap`, `brainWorkOutMood`.
- …draw on the screen. Tell the Looks group what new mood or number you added!

## Prompt slip

> **Group:** Brain **Name:** ________
> **Number(s) that change:** ______________________________
> **How much / when:** ____________________________________
