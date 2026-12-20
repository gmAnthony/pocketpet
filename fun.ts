/**
 * ============================================================
 *  FUN GROUP  (mini-games, sounds, shake and tilt)
 * ============================================================
 *
 * Main calls these functions. Keep their names the same!
 *   funPlay()        button B. Run a mini-game, then RETURN a score 0..100.
 *   funFeedSound()   button A. A happy eating sound.
 *   funOnShake()     the micro:bit was shaken.
 *
 * Fun may draw on the screen DURING a game (use lcd.... blocks or
 * looksDrawPetAt). When the function ends, Main asks Looks to redraw
 * everything, so you do not need to tidy up the screen.
 *
 * Fun does NOT change pet.hunger / pet.happiness / pet.energy.
 * Give Brain a score instead.
 */

/** Button B. Placeholder game: the pet does three jumps. */
function funPlay(): number {
    lcd.fillScreen(LOOKS_SKY)
    lcd.drawText("Jump!", 62, 4, 0x000000)
    for (let jump = 0; jump < 3; jump++) {
        lcd.drawRect(PET_X, PET_Y - 12, PET_SIZE, PET_SIZE + 12, LOOKS_SKY)
        looksDrawPetAt(PET_X, PET_Y - 12)
        music.playTone(523, 120)
        lcd.drawRect(PET_X, PET_Y - 12, PET_SIZE, PET_SIZE + 12, LOOKS_SKY)
        looksDrawPetAt(PET_X, PET_Y)
        music.playTone(392, 120)
    }
    return 50   // a real game would work out a score here
}

/** Button A. Two quick "nom" notes. */
function funFeedSound() {
    music.playTone(330, 80)
    music.playTone(440, 120)
}

/** Shake: the pet wobbles side to side with a silly sound.
 *  (Brain is not told, so the meters don't change.) */
function funOnShake() {
    const bg = looksBackground()
    const tones = [880, 660, 990, 660]
    for (let i = 0; i < 4; i++) {
        const shift = i % 2 == 0 ? -8 : 8
        lcd.drawRect(PET_X - 8, PET_Y, PET_SIZE + 16, PET_SIZE, bg)
        looksDrawPetAt(PET_X + shift, PET_Y)
        music.playTone(tones[i], 70)
    }
}
