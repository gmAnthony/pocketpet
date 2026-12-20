/**
 * ============================================================
 *  LOOKS GROUP  (what you see on the screen)
 * ============================================================
 *
 * Looks READS the pet numbers and draws them. Looks never changes them.
 *
 * Main calls these functions. Keep their names the same!
 *   looksSetup()             once, when the micro:bit turns on
 *   looksDrawEverything()    redraw the whole screen
 *   looksDrawStats()         every 5 seconds: redraw the meters
 *   looksAnimate()           10 times a second: little movements (blinking)
 *   looksDrawPetAt(x, y)     Fun uses this to draw the pet in games
 *
 * Screen size: 160 wide, 128 tall. (0, 0) is the top-left corner.
 *
 * Picture letters: k black, w white, r red, o orange, y yellow, g green,
 * l lime, b blue, c cyan, p purple, i pink, n brown, a gray, s peach,
 * . see-through
 */

// ---------- Colours and positions (change these to restyle) ----------
const LOOKS_SKY = 0x9ED8FF        // daytime background
const LOOKS_NIGHT = 0x101840      // background while asleep
const LOOKS_TOP_BAR = 0x203060
const LOOKS_PANEL = 0x202020      // behind the meters
const LOOKS_TEXT = 0xFFFFFF

const PET_SIZE = 64               // 16 picture squares x size 4
const PET_X = 48                  // left edge of the pet
const PET_Y = 20                  // top edge of the pet
const PET_SCALE = 4

// The micro:bit sits upside down so the buttons are BELOW the screen.
// Set to false if you ever hold it the other way.
const SCREEN_UPSIDE_DOWN = true

// TEMPORARY TEST: show Anthony's detailed cat (cat-test.ts) instead of the blob.
// Set to false to go back to the blob.
const USE_TEST_CAT = false

let petColour = "g"               // body colour letter. Try "p" for purple!

// ---------- The pet picture (16 x 16) ----------
// Body only. The eyes and mouth are drawn on top, so they can change.
const PET_BODY = `
.....gggggg.....
...gggggggggg...
..gggggggggggg..
.gggggggggggggg.
.gggggggggggggg.
gggggggggggggggg
gggggggggggggggg
gggggggggggggggg
gggggggggggggggg
gggggggggggggggg
gggggggggggggggg
.gggggggggggggg.
.gggggggggggggg.
..gggggggggggg..
...gg......gg...
...nn......nn...
`

// Eyes: 10 wide x 3 tall, drawn at picture square (3, 4)
const EYES_OPEN = `
gwwggggwwg
gwkggggwkg
gggggggggg
`
const EYES_SHUT = `
gggggggggg
gkkggggkkg
gggggggggg
`

// Mouths: 8 wide x 3 tall, drawn at picture square (4, 8)
const MOUTH_HAPPY = `
gkggggkg
ggkkkkgg
gggggggg
`
const MOUTH_OK = `
gggggggg
ggkkkkgg
gggggggg
`
const MOUTH_SAD = `
gggggggg
ggkkkkgg
gkggggkg
`
const MOUTH_HUNGRY = `
ggkkkkgg
ggkrrkgg
ggkkkkgg
`
const MOUTH_SLEEPY = `
gggggggg
gggkkggg
gggggggg
`

let lastMoodDrawn = ""
let animFrame = 0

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

function looksBackground(): number {
    return pet.mood == "asleep" ? LOOKS_NIGHT : LOOKS_SKY
}

function looksSetup() {
    lcd.flip(SCREEN_UPSIDE_DOWN)
    lcd.setBrightness(100)
    lcd.fillScreen(0x000000)
    lcd.drawText("Pocket Pet", 45, 58, LOOKS_TEXT)
    basic.pause(800)
    if (USE_TEST_CAT) catShowOff(LOOKS_SKY)
}

function looksDrawEverything() {
    lcd.drawRect(0, 16, 160, 72, looksBackground())
    looksDrawPetAt(PET_X, PET_Y)
    if (pet.mood == "asleep") lcd.drawText("Zz", PET_X + PET_SIZE + 4, PET_Y, LOOKS_TEXT, -1, 2)
    lcd.drawRect(0, 88, 160, 40, LOOKS_PANEL)
    lastMoodDrawn = ""
    looksDrawStats()
}

/** Draw the pet with the right eyes and mouth for its mood. */
function looksDrawPetAt(x: number, y: number) {
    if (USE_TEST_CAT) {
        catDraw(x, y, pet.mood == "asleep", looksBackground())
        return
    }
    lcd.drawSprite(looksRecolour(PET_BODY), x, y, PET_SCALE)
    looksDrawFace(x, y, pet.mood == "asleep")
}

function looksDrawFace(x: number, y: number, eyesShut: boolean) {
    if (USE_TEST_CAT) {
        if (pet.mood != "asleep") catDrawEyes(x, y, eyesShut, looksBackground())
        return
    }
    lcd.drawSprite(looksRecolour(eyesShut ? EYES_SHUT : EYES_OPEN), x + 3 * PET_SCALE, y + 4 * PET_SCALE, PET_SCALE)
    let mouth = MOUTH_OK
    if (pet.mood == "happy") mouth = MOUTH_HAPPY
    else if (pet.mood == "sad") mouth = MOUTH_SAD
    else if (pet.mood == "hungry") mouth = MOUTH_HUNGRY
    else if (pet.mood == "sleepy" || pet.mood == "asleep") mouth = MOUTH_SLEEPY
    lcd.drawSprite(looksRecolour(mouth), x + 4 * PET_SCALE, y + 8 * PET_SCALE, PET_SCALE)
}

/** Top bar (name, mood, age) and the three meters. */
function looksDrawStats() {
    // Going to sleep or waking up changes the background, so redraw it all.
    const wasAsleep = lastMoodDrawn == "asleep"
    const isAsleep = pet.mood == "asleep"
    if (lastMoodDrawn != "" && wasAsleep != isAsleep) {
        looksDrawEverything()
        return
    }
    if (pet.mood != lastMoodDrawn) {
        looksDrawFace(PET_X, PET_Y, isAsleep)
        lastMoodDrawn = pet.mood
    }

    lcd.drawRect(0, 0, 160, 16, LOOKS_TOP_BAR)
    lcd.drawText(pet.name, 4, 2, LOOKS_TEXT)
    lcd.drawText(pet.mood, 80 - Math.idiv(lcd.textWidth(pet.mood), 2), 2, 0xFFE070)
    const day = "Day " + pet.age
    lcd.drawText(day, 156 - lcd.textWidth(day), 2, LOOKS_TEXT)

    looksDrawMeter("Food", pet.hunger, 90)
    looksDrawMeter("Happy", pet.happiness, 103)
    looksDrawMeter("Energy", pet.energy, 116)
}

/** One meter: a label and a bar that is full at 100. */
function looksDrawMeter(label: string, value: number, y: number) {
    lcd.drawText(label, 4, y, LOOKS_TEXT, LOOKS_PANEL)
    let colour = 0x30D030                 // green
    if (value < 30) colour = 0xFF3030     // red
    else if (value < 60) colour = 0xFFD020 // yellow
    const full = value                    // bar is 100 pixels wide, so 1 pixel per point
    lcd.drawRect(52, y + 1, full, 9, colour)
    lcd.drawRect(52 + full, y + 1, 100 - full, 9, 0x505050)
}

/** Called 10 times a second. Blinks every 3 seconds. */
function looksAnimate() {
    animFrame += 1
    if (pet.mood == "asleep") return
    if (animFrame % 30 == 0) looksDrawFace(PET_X, PET_Y, true)
    if (animFrame % 30 == 2) looksDrawFace(PET_X, PET_Y, false)
}
