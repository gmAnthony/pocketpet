/**
 * ============================================================
 *  LOOKS GROUP  (what you see on the screen)
 * ============================================================
 *
 * Looks READS the pet numbers and draws them. Looks never changes them.
 *
 * Looks has more files that help this one:
 *   worlds.ts   the seven places to live, and the weather
 *   menu.ts     the two rows of round buttons
 *   pets.ts     all the pets and their colours
 *   paint.ts    the smooth painting tools
 *
 * Main calls these functions. Keep their names the same!
 *   looksSetup()             once, when the micro:bit turns on
 *   looksDrawEverything()    redraw the whole screen
 *   looksDrawStats()         every 5 seconds: show what changed
 *   looksAnimate()           10 times a second: blinking and weather
 *   looksNext()              left button: move along
 *   looksChoose()            right button: pick. Gives Main a job word
 *   looksGoHome()            leave the Stats, World or Avatar screen
 *   looksDrawPetAt(x, y)     Fun uses this to move the pet
 *
 * Screen size: 160 wide, 128 tall. (0, 0) is the top-left corner.
 */

// ---------- Colours and positions (change these to restyle) ----------
const LOOKS_SKY = 0x9ED8FF        // the sky in games
const LOOKS_PANEL = 0x202020      // behind the meters
const LOOKS_TEXT = 0xFFFFFF
const LOOKS_WORDS_BOX = 0x203060  // behind words that pop up

const PET_FEET = 109              // the pet stands here
let PET_X = 54                    // left edge of the pet (looksUsePet sets these)
let PET_Y = 41                    // top edge of the pet
const LIGHTS_ON = 100             // screen brightness
const LIGHTS_OFF = 15

// The micro:bit sits upside down so the buttons are BELOW the screen.
// Set to false if you ever hold it the other way.
const SCREEN_UPSIDE_DOWN = true

// ---------- The little pet for games (16 x 16) ----------
let PET_BODY = ""                 // the small picture of the pet you chose
let petColour = "g"               // change this to swap the "g" squares for another colour

// Games can put eyes at picture square (3, 4) and a mouth at (4, 8).
// Our small pictures already have faces, so these are empty.
const EYES_OPEN = `
..........
..........
..........
`
const MOUTH_HAPPY = `
........
........
........
`

let looksScreen = "home"          // "home", "stats", "worlds" or "pets"
let homeWorld = 0                 // where the pet lives (a place in the WORLDS list)
let lookingAt = 0                 // the world we are looking at in the World menu
let myPet = 0                     // the pet you chose (a place in the PETS list)
let showingPet = 0                // the pet we are looking at in the Avatar menu
let lightsOn = true
let lastMoodDrawn = ""
let animFrame = 0
let wordsLeft = 0                 // how much longer the pop-up words stay

/** Swap the "g" in a picture for the pet's colour letter. */
function looksRecolour(art: string): string {
    if (petColour == "g") return art
    let out = ""
    for (let i = 0; i < art.length; i++) {
        const ch = art.charAt(i)
        out += ch == "g" ? petColour : ch
    }
    return out
}

function looksSetup() {
    lcd.flip(SCREEN_UPSIDE_DOWN)
    lcd.setBrightness(LIGHTS_ON)
    lcd.fillScreen(0x000000)
    lcd.drawText("Pocket Pet", 45, 58, LOOKS_TEXT)
    looksUsePet(0)
    basic.pause(800)
}

/** Get a pet ready to draw. */
function looksUsePet(which: number) {
    petLook = PETS[which]
    petColours = petMixColours(petLook)
    petFace = looksFace()
    PET_BODY = petLook.small
    PET_X = 80 - Math.idiv(petLook.wide, 2)
    PET_Y = PET_FEET - petLook.tall
}

/** Which face goes with the pet's mood? */
function looksFace(): Buffer {
    if (pet.mood == "happy") return petLook.happy
    if (pet.mood == "sad") return petLook.sad
    if (pet.mood == "hungry") return petLook.hungry
    if (pet.mood == "sleepy" || pet.mood == "asleep") return petLook.sleepy
    return petLook.ok
}

function looksDrawEverything() {
    if (looksScreen == "stats") {
        looksDrawStatsScreen()
        return
    }
    const asleep = pet.mood == "asleep"
    petFace = looksFace()
    petLeft = PET_X
    petTop = PET_Y
    wordsLeft = 0
    worldPaint(looksScreen == "worlds" ? lookingAt : homeWorld, asleep)
    sceneShow(0, SCENE_TOP, 160, SCENE_TALL)
    if (asleep) lcd.drawText("Zz", Math.min(130, PET_X + petLook.wide), 36, LOOKS_TEXT, -1, 2)
    if (looksScreen == "worlds") looksDrawChooser(WORLDS[lookingAt].name, "live here >")
    else if (looksScreen == "pets") looksDrawChooser(PETS[showingPet].name, "pick me! >")
    else menuDraw()
    lastMoodDrawn = pet.mood
}

/** Move the pet to a new place on the picture, and tidy up where it was. */
function looksDrawPetAt(x: number, y: number) {
    const left = Math.min(x, petLeft), right = Math.max(x, petLeft) + petLook.wide
    const top = Math.min(y, petTop), bottom = Math.max(y, petTop) + petLook.tall
    petLeft = x
    petTop = y
    sceneShow(left, top, right - left, bottom - top)
}

/** Change the face without redrawing the rest of the pet. */
function looksDrawFace(face: Buffer) {
    petFace = face
    sceneShow(petLeft + petLook.faceX, petTop + petLook.faceY, petLook.faceWide, petLook.faceTall)
}

/** Pop up some words at the top for a few seconds. */
function looksSay(words: string) {
    looksHideWords()
    const wide = lcd.textWidth(words)
    const x = Math.idiv(160 - wide, 2)
    lcd.drawRect(x - 4, SCENE_TOP, wide + 8, 15, LOOKS_WORDS_BOX)
    lcd.drawText(words, x, SCENE_TOP + 1, LOOKS_TEXT, LOOKS_WORDS_BOX)
    wordsLeft = 25
}

function looksHideWords() {
    if (wordsLeft > 0) sceneShow(0, SCENE_TOP, 160, 15)
    wordsLeft = 0
}

/** Every 5 seconds the numbers change. Show it! */
function looksDrawStats() {
    if (looksScreen == "stats") {
        looksDrawMeters()
        return
    }
    if (pet.mood != lastMoodDrawn) {
        // Going to sleep or waking up changes day to night, so redraw it all.
        if (pet.mood == "asleep" || lastMoodDrawn == "asleep") {
            looksDrawEverything()
            return
        }
        looksDrawFace(looksFace())
        lastMoodDrawn = pet.mood
    }
    if (looksScreen == "home") menuDrawButton(0)     // the paw turns red if a meter is low
}

/** Called 10 times a second. Blinks every 3 seconds and moves the weather. */
function looksAnimate() {
    animFrame += 1
    if (looksScreen == "stats" || pet.mood == "asleep") return
    if (animFrame % 30 == 0) looksDrawFace(petLook.sleepy)
    if (animFrame % 30 == 2) looksDrawFace(looksFace())
    if (looksScreen != "home") return
    if (wordsLeft == 1) looksHideWords()
    else if (wordsLeft > 1) wordsLeft -= 1
    weatherStep(WORLDS[homeWorld].weather, wordsLeft > 0 ? SCENE_TOP + 15 : SCENE_TOP)
}

// ---------- Buttons ----------

/** Left button: go to the next picture in the menu, the next world, or the next pet. */
function looksNext() {
    if (looksScreen == "stats") {
        looksGoHome()
        looksDrawEverything()
    } else if (looksScreen == "worlds") {
        lookingAt = (lookingAt + 1) % WORLDS.length
        looksDrawEverything()
    } else if (looksScreen == "pets") {
        showingPet = (showingPet + 1) % PETS.length
        looksUsePet(showingPet)
        looksDrawEverything()
    } else {
        menuNext()
        looksSay(menuButton(menuAt).name)
    }
}

/**
 * Right button: pick the thing we are on.
 * If it is a job for Brain or Fun ("feed", "nap" or "play"), give Main that
 * word. If Looks can do it alone, give back "".
 */
function looksChoose(): string {
    if (looksScreen == "stats") {
        looksGoHome()
        looksDrawEverything()
        return ""
    }
    if (looksScreen == "worlds") {
        homeWorld = lookingAt               // move in!
        weatherLeft = 0
        looksGoHome()
        looksDrawEverything()
        looksSay("Home: " + WORLDS[homeWorld].name)
        return ""
    }
    if (looksScreen == "pets") {
        myPet = showingPet
        looksGoHome()
        looksDrawEverything()
        looksSay("Hi, " + PETS[myPet].name + "!")
        return ""
    }
    const button = menuButton(menuAt)
    if (button.does == "stats") {
        looksScreen = "stats"
        looksDrawEverything()
    } else if (button.does == "world") {
        looksScreen = "worlds"
        lookingAt = homeWorld
        looksDrawEverything()
    } else if (button.does == "pets") {
        looksScreen = "pets"
        showingPet = myPet
        looksDrawEverything()
    } else if (button.does == "lights") {
        lightsOn = !lightsOn
        lcd.setBrightness(lightsOn ? LIGHTS_ON : LIGHTS_OFF)
    } else if (button.does == "leds") {
        ledsNext()
    } else if (button.does == "soon") {
        looksSay(button.name + ": soon!")
    } else {
        return button.does
    }
    return ""
}

/** Leave the Stats, World or Avatar screen. If no new pet was picked, the old one comes back. */
function looksGoHome() {
    if (looksScreen == "pets") looksUsePet(myPet)
    looksScreen = "home"
}

// ---------- The World, Avatar and Stats screens ----------

/** The words above and below when you choose a world or a pet. */
function looksDrawChooser(name: string, pick: string) {
    lcd.drawRect(0, 0, 160, 20, LOOKS_WORDS_BOX)
    lcd.drawText(name, 80 - Math.idiv(lcd.textWidth(name), 2), 4, 0xFFE070)
    lcd.drawRect(0, 112, 160, 16, LOOKS_WORDS_BOX)
    lcd.drawText("< next", 4, 114, LOOKS_TEXT)
    lcd.drawText(pick, 156 - lcd.textWidth(pick), 114, LOOKS_TEXT)
}

function looksDrawStatsScreen() {
    lcd.fillScreen(LOOKS_PANEL)
    looksDrawMeters()
    lcd.drawText("Press to go back", 24, 112, 0xA0A0A0)
}

function looksDrawMeters() {
    lcd.drawRect(0, 0, 160, 20, LOOKS_WORDS_BOX)
    lcd.drawText(pet.name, 4, 4, LOOKS_TEXT)
    lcd.drawText(pet.mood, 80 - Math.idiv(lcd.textWidth(pet.mood), 2), 4, 0xFFE070)
    const day = "Day " + pet.age
    lcd.drawText(day, 156 - lcd.textWidth(day), 4, LOOKS_TEXT)
    looksDrawMeter("Food", pet.hunger, 32)
    looksDrawMeter("Happy", pet.happiness, 56)
    looksDrawMeter("Energy", pet.energy, 80)
}

/** One meter: a label and a bar that is full at 100. */
function looksDrawMeter(label: string, value: number, y: number) {
    lcd.drawText(label, 4, y, LOOKS_TEXT, LOOKS_PANEL)
    let colour = 0x30D030                 // green
    if (value < 30) colour = 0xFF3030     // red
    else if (value < 60) colour = 0xFFD020 // yellow
    const full = value                    // bar is 100 pixels wide, so 1 pixel per point
    lcd.drawRect(52, y, full, 12, colour)
    lcd.drawRect(52 + full, y, 100 - full, 12, 0x505050)
}
