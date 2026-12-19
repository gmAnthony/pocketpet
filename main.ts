/**
 * ============================================================
 *  MAIN  (Anthony's file: this joins the three groups together)
 * ============================================================
 *
 *  Button A      -> feed the pet
 *  Button B      -> play with the pet
 *  Buttons A+B   -> nap time
 *  Shake         -> Fun group decides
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

input.onButtonPressed(Button.A, function () { nextAction = "feed" })
input.onButtonPressed(Button.B, function () { nextAction = "play" })
input.onButtonPressed(Button.AB, function () { nextAction = "nap" })
input.onGesture(Gesture.Shake, function () { nextAction = "shake" })

looksSetup()
brainWorkOutMood()
looksDrawEverything()

basic.forever(function () {
    const action = nextAction
    nextAction = ""

    if (action == "feed") {
        brainFeed()
        funFeedSound()
        looksDrawEverything()
    } else if (action == "play") {
        const score = funPlay()          // Fun runs a game and returns a score 0..100
        brainPlay(score)
        looksDrawEverything()
    } else if (action == "nap") {
        brainNap()
        looksDrawEverything()
    } else if (action == "shake") {
        funOnShake()
        looksDrawEverything()
    }

    if (control.millis() - lastTick >= TICK_MS) {
        lastTick = control.millis()
        brainTick()
        looksDrawStats()
    }

    looksAnimate()                       // little idle animation (blinking)
    basic.pause(100)
})
