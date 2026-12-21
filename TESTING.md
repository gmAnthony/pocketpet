# Weekend test steps (MacBook + MakeCode)

About 20 minutes. Use **Chrome** (or Edge): it can send code straight to the
micro:bit over USB. Safari works too, but you drag the downloaded `.hex` file
onto the **MICROBIT** drive yourself.

Power everything from the USB cable for now. Leave the LiPo unplugged.

## 0. Merge the pull request first

The pet project loads the screen driver from the `lcd/` folder on the main branch,
so it has to be merged before step 2 will find it.

## 1. Screen test (5 min)

1. Plug the micro:bit into the screen board, then USB into the Mac.
2. Go to <https://makecode.microbit.org> → **New Project** → name it "screen test".
3. Click **Extensions** (in the gear menu or the toolbox), paste
   `https://github.com/gmAnthony/pocketpet/lcd`, press Enter, and pick it.
   A new orange **Pet Screen** category should appear.
4. Switch to **JavaScript** at the top, delete what's there, and paste the
   contents of [`lcd/test.ts`](lcd/test.ts).
5. Click **Download** (pair the micro:bit if Chrome asks).

You should see colour bars (red, green, blue, white), yellow words, a pink
"Hi!" box, a cyan line, an orange circle and a yellow smiley.

- **Nothing at all / no glow:** see "If the screen shows nothing" in
  [`lcd/README.md`](lcd/README.md). Most likely the board uses different pins.
- **Glow but black/white:** same section (CS/DC/RST pins).
- **Edge of random dots, swapped red/blue, upside down:** one-line fixes in the same section.

Please note what you saw. If anything is off, a phone photo of the screen and
the board's back (pin labels) is enough for Claude to fix the driver.

## 2. Pet test (10 min)

1. MakeCode home page → **Import** → **Import URL** → paste
   `https://github.com/gmAnthony/pocketpet` → **Go ahead!**
2. Click **Download**.

Check:

- [ ] "Pocket Pet" splash, then the duck in Grassland, with two rows of round buttons
- [ ] The pet blinks about every 3 seconds
- [ ] On Stats, meters shrink a little every 5 seconds (Food fastest)
- [ ] **B** (left) moves the yellow circle and pops up its name; **A** (right) picks
- [ ] **Stats**: name, mood, "Day 0" and three meters. Any button goes back
- [ ] **Food**: two "nom" notes, and the Food meter on Stats grows
- [ ] **World**: B shows the next landscape (count how long each takes to appear), A moves in
- [ ] **Avatar**: B shows the next pet, A picks it. The picked pet is also in the games
- [ ] **Lights**: the screen gets dim, then bright again
- [ ] **LED lights**: a heart shows the right way up on the micro:bit's red lights
- [ ] Wait about a minute: weather starts by itself, with no trails left behind
- [ ] **Games**: "Pick a game!" shows. **B** moves the yellow box, **A** plays
- [ ] **Game of Chaos**: hold it still until the dots show, then tilt. The pet slides the way you tilt, each dot is 1 point and makes it bigger, and the red border ends the game
- [ ] **Race to Win**: press A to go, then tilt left or right. The car moves to that lane and stays there. A happy face goes faster, a sad face goes back to the start, a swirly ends the game, and the finish line wins
- [ ] **Cactus Run**: Tap jumps, holding flies, each obstacle passed is 1 point, a bump ends it. Then the screen comes back and Happy grows, Energy shrinks
- [ ] **A+B**: dark background, eyes shut, "Zz"; press again to wake
- [ ] **Shake**: pet wobbles side to side with a silly sound
- [ ] Leave it ~2 min: Day goes up; ignore it longer and the mood changes to "hungry" with an open mouth

The on-screen simulator in MakeCode shows the buttons and sounds but **not the
colour screen**, so test on the real hardware.

## 3. Before Monday

- Load the pet onto all 8 micro:bits (same `.hex`), so each group can see it.
- Print the guides in [`guides/`](guides/): one per group plus the shared cheat sheet.
- When Claude changes the driver later, update it in a project with
  **Explorer → pocketpet-lcd → refresh** (the little circle arrow).
