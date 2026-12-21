/**
 * ============================================================
 *  MAIN  (Anthony's file: this joins the three groups together)
 * ============================================================
 *
 *  Button B (left)   -> next picture in the menu
 *  Button A (right)  -> pick it
 *  Buttons A+B       -> nap time (a shortcut)
 *  Shake             -> Fun group decides
 *
 * We hold the micro:bit upside down (buttons below the screen), so
 * button B is on the LEFT and button A is on the RIGHT.
 *
 * Buttons only leave a note in "nextAction". The loop at the bottom
 * reads the note and does the work, one thing at a time, so two
 * groups never draw on the screen at the same moment.
 */

let nextAction = ""
const TICK_MS = 5000        // the pet's meters change every 5 seconds
let lastTick = control.millis()
let lastBothHeld = -10000   // when A and B were last held down together

// A and B on their own. Letting go of a two-button press can also count as a
// single A or B press, so those are ignored just after both were held.
input.onButtonPressed(Button.A, function () {
    if (control.millis() - lastBothHeld > 400) nextAction = "choose"
})
input.onButtonPressed(Button.B, function () {
    if (control.millis() - lastBothHeld > 400) nextAction = "next"
})
input.onGesture(Gesture.Shake, function () { nextAction = "shake" })

// A+B: checked 50 times a second, so a quick press of both buttons is caught
// even while the screen is busy drawing.
basic.forever(function () {
    if (input.buttonIsPressed(Button.A) && input.buttonIsPressed(Button.B)) {
        if (control.millis() - lastBothHeld > 400) nextAction = "nap"   // once per press
        lastBothHeld = control.millis()
    }
    basic.pause(20)
})

looksSetup()
brainWorkOutMood()
looksDrawEverything()

basic.forever(function () {
    let action = nextAction
    nextAction = ""

    // The menu belongs to Looks. If the kid picks a job for Brain or Fun,
    // looksChoose() gives us its word: "feed", "nap" or "play".
    if (action == "next") looksNext()
    if (action == "choose") action = looksChoose()

    if (action == "feed") {
        brainFeed()
        funFeedSound()
        looksDrawEverything()
    } else if (action == "play") {
        const score = funPlay()          // Fun runs a game and returns a score 0..100
        nextAction = ""                  // forget buttons pressed during the game
        brainPlay(score)
        looksDrawEverything()
    } else if (action == "nap") {
        brainNap()
        looksGoHome()
        looksDrawEverything()
    } else if (action == "shake") {
        looksGoHome()
        looksDrawEverything()
        funOnShake()
        looksDrawEverything()
    }

    if (control.millis() - lastTick >= TICK_MS) {
        lastTick = control.millis()
        brainTick()
        looksDrawStats()
    }

    looksAnimate()                       // little idle animation (blinking, weather)
    basic.pause(100)
})
