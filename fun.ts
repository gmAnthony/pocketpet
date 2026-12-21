/**
 * ============================================================
 *  FUN GROUP  (mini-games, sounds, shake and tilt)
 * ============================================================
 *
 * Main calls these functions. Keep their names the same!
 *   funPlay()        the flag button. Run a mini-game, then RETURN a score 0..100.
 *   funFeedSound()   the cake button. A happy eating sound.
 *   funOnShake()     the micro:bit was shaken.
 *
 * Fun may draw on the screen DURING a game (use lcd.... blocks or
 * looksDrawPetAt). When the function ends, Main asks Looks to redraw
 * everything, so you do not need to tidy up the screen.
 *
 * Fun does NOT change pet.hunger / pet.happiness / pet.energy.
 * Give Brain a score instead.
 */

// The games on the "Pick a game!" screen. Each one has its own file.
const FUN_GAMES = ["Cactus Run", "Game of Chaos", "Race to Win"]

/** The flag button. Pick a game, play it, and turn the points into a score from 0 to 100. */
function funPlay(): number {
    const game = funPickGame()
    if (game == 0) return Math.min(100, cactusRun() * 10)   // 10 points or more = the best score
    if (game == 1) return Math.min(100, gameOfChaos() * 5)  // 20 dots or more = the best score
    return raceToWin()                                      // win the race = the best score
}

/** Show the games. Button B moves to the next one, button A plays it. */
function funPickGame(): number {
    let picked = 0
    lcd.fillScreen(CHAOS_FLOOR)
    chaosWriteMiddle("Pick a game!", 8, 1)
    lcd.drawText("B: next", 6, 112, CHAOS_WORDS, CHAOS_FLOOR)
    lcd.drawText("A: play", 105, 112, CHAOS_WORDS, CHAOS_FLOOR)
    funDrawGames(picked)
    while (runButtonDown()) basic.pause(20)     // wait for the player to let go of the button
    while (true) {
        if (input.buttonIsPressed(Button.A)) return picked
        if (input.buttonIsPressed(Button.B)) {
            picked = (picked + 1) % FUN_GAMES.length
            funDrawGames(picked)
            runBeep(660, 60)
            while (input.buttonIsPressed(Button.B)) basic.pause(20)
        }
        basic.pause(20)
    }
}

/** Write the name of every game, with a yellow box behind the picked one. */
function funDrawGames(picked: number) {
    for (let i = 0; i < FUN_GAMES.length; i++) {
        const y = 36 + i * 26
        const box = i == picked ? 0xFFE040 : CHAOS_FLOOR
        const words = i == picked ? 0x000000 : CHAOS_WORDS
        lcd.drawRect(16, y, 128, 20, box)
        lcd.drawText(FUN_GAMES[i], 26, y + 4, words, box)
    }
}

/** The cake button. Two quick "nom" notes. */
function funFeedSound() {
    music.playTone(330, 80)
    music.playTone(440, 120)
}

/** Shake: the pet wobbles side to side with a silly sound.
 *  (Brain is not told, so the meters don't change.) */
function funOnShake() {
    const tones = [880, 660, 990, 660]
    for (let i = 0; i < 4; i++) {
        const shift = i % 2 == 0 ? -8 : 8
        looksDrawPetAt(PET_X + shift, PET_Y)
        music.playTone(tones[i], 70)
    }
}
