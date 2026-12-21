/**
 * ============================================================
 *  CACTUS RUN  (a Fun group game)
 * ============================================================
 *
 * The pet runs along a road and things get in the way.
 *   Tap A or B    the pet jumps
 *   Hold A or B   the pet flies for a moment before it comes down
 *   Get past something  = 1 point
 *   Bump into something = game over
 *
 * fun.ts starts the game with cactusRun(), which gives back the points.
 */

// ---------- Numbers you can change to make the game feel different ----------
const RUN_JUMP_POWER = 9        // bigger = higher jump
const RUN_GRAVITY = 1           // bigger = falls faster
const RUN_FLY_TIME = 15         // how long you can fly (25 = one second)
const RUN_START_SPEED = 5       // how fast the road moves at the start
const RUN_SPEED_UP = 0.25       // how much faster it gets after every point
const RUN_TOP_SPEED = 9         // it never goes faster than this

// ---------- Where things are on the screen ----------
const RUN_ROAD_Y = 100          // top of the road
const RUN_PET_X = 20            // the pet stays here, the road moves
const RUN_PET_SIZE = 32         // 16 picture squares x size 2
const RUN_PET_GROUND = RUN_ROAD_Y - RUN_PET_SIZE
const RUN_SCALE = 2             // every picture square is 2 x 2 pixels
const RUN_FRAME_MS = 40         // 25 pictures a second
const RUN_ROAD = 0x606060
const RUN_WORDS = 0x000000

// ---------- Things to jump over (add your own!) ----------
// Same picture letters as looks.ts. All the rows must be the same length.
const RUN_CACTUS = `
...gg...
...gg...
...gg.g.
g..gg.g.
g..gg.g.
g..gggg.
gggggg..
...gg...
...gg...
...gg...
...gg...
...gg...
`
const RUN_TWO_CACTI = `
..g......g..
..g......g..
..g.g..g.g..
g.g.g..g.g.g
g.ggg..ggg.g
ggg......ggg
..g......g..
..g......g..
..g......g..
..g......g..
`
const RUN_ROCK = `
...aaaa...
..aawaaa..
.aawaaaaa.
aaaaaaaaaa
aaaaaaakaa
aaakaaaaaa
`

const RUN_LETTERS = "kwroyglbcpinas"

/** A picture packed up small, so the screen can draw it quickly. */
class RunPicture {
    wide: number            // in picture squares
    tall: number
    dots: Buffer

    constructor(art: string) {
        const rows = art.split("\n").filter(row => row.length > 0)
        this.wide = rows[0].length
        this.tall = rows.length
        this.dots = pins.createBuffer(Math.idiv(this.wide * this.tall + 1, 2))
        this.addPart(art, 0, 0)
    }

    /** Put another picture on top of this one (like a face on a body). */
    addPart(art: string, left: number, top: number) {
        const rows = art.split("\n").filter(row => row.length > 0)
        for (let y = 0; y < rows.length; y++) {
            for (let x = 0; x < rows[y].length; x++) {
                const colour = RUN_LETTERS.indexOf(rows[y].charAt(x)) + 1
                if (colour == 0) continue       // "." is see-through
                const spot = (top + y) * this.wide + left + x
                const pair = this.dots[spot >> 1]
                this.dots[spot >> 1] = (spot & 1) ? ((pair & 0xF0) | colour) : ((pair & 0x0F) | (colour << 4))
            }
        }
    }

    /** Draw it. Any part past the left or right edge of the screen is left off. */
    draw(x: number, y: number, colours: number[]) {
        const from = Math.max(0, Math.idiv(-x, RUN_SCALE))
        const to = Math.min(this.wide, Math.idiv(lcd.WIDTH - x, RUN_SCALE))
        lcd.drawPackedPicture(this.dots, this.wide, x + from * RUN_SCALE, y, RUN_SCALE,
            0, this.tall, from, to, colours, LOOKS_SKY)
    }
}

function runButtonDown(): boolean {
    return input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B)
}

/** A quick sound that does not stop the game. */
function runBeep(note: number, ms: number) {
    music.play(music.tonePlayable(note, ms), music.PlaybackMode.InBackground)
}

function runShowPoints(points: number) {
    lcd.drawText("Points: " + points, 4, 2, RUN_WORDS, LOOKS_SKY)
}

function runWriteMiddle(words: string, y: number, size: number) {
    lcd.drawText(words, Math.idiv(lcd.WIDTH - lcd.textWidth(words, size), 2), y, RUN_WORDS, LOOKS_SKY, size)
}

/** Did the pet bump into it? The edges don't count, so a near miss is OK. */
function runBumped(petY: number, thingX: number, thing: RunPicture): boolean {
    const thingWidth = thing.wide * RUN_SCALE
    const thingTop = RUN_ROAD_Y - thing.tall * RUN_SCALE
    const sideBySide = thingX + 2 < RUN_PET_X + RUN_PET_SIZE - 6
        && thingX + thingWidth - 2 > RUN_PET_X + 6
    const tooLow = petY + RUN_PET_SIZE > thingTop + 3
    return sideBySide && tooLow
}

/** Play one game. Gives back how many points the player got. */
function cactusRun(): number {
    // Get the pictures ready
    const colours: number[] = []
    for (let i = 0; i < RUN_LETTERS.length; i++) colours.push(lcd.paletteColour(RUN_LETTERS.charAt(i)))
    const petPicture = new RunPicture(looksRecolour(PET_BODY))
    petPicture.addPart(looksRecolour(EYES_OPEN), 3, 4)
    petPicture.addPart(looksRecolour(MOUTH_HAPPY), 4, 8)
    const things = [new RunPicture(RUN_CACTUS), new RunPicture(RUN_TWO_CACTI), new RunPicture(RUN_ROCK)]

    // Start screen
    lcd.fillScreen(LOOKS_SKY)
    lcd.drawRect(0, RUN_ROAD_Y, lcd.WIDTH, lcd.HEIGHT - RUN_ROAD_Y, RUN_ROAD)
    petPicture.draw(RUN_PET_X, RUN_PET_GROUND, colours)
    runWriteMiddle("Cactus Run!", 20, 2)
    runWriteMiddle("Tap: jump  Hold: fly", 48, 1)
    basic.pause(2000)
    lcd.drawRect(0, 20, lcd.WIDTH, 40, LOOKS_SKY)
    runShowPoints(0)

    let points = 0
    let speed = RUN_START_SPEED
    let petY = RUN_PET_GROUND
    let goingUp = 0                 // more than 0 = rising, less than 0 = falling
    let flyLeft = 0
    let wasDown = runButtonDown()
    let thing = things[0]           // the first one is always a cactus
    let thingX = lcd.WIDTH
    let roadMoved = 0
    let frame = 0
    let drawnPetY = petY
    let playing = true

    while (playing) {
        const frameStart = control.millis()
        frame += 1

        // 1. Jump and fly
        const down = runButtonDown()
        const onRoad = petY >= RUN_PET_GROUND
        if (onRoad && down && !wasDown) {
            goingUp = RUN_JUMP_POWER
            flyLeft = RUN_FLY_TIME
            runBeep(660, 60)
        }
        wasDown = down
        if (goingUp <= 0 && !onRoad && down && flyLeft > 0) {
            flyLeft -= 1            // flying: stay up here
            goingUp = 0
        } else {
            petY -= goingUp
            goingUp -= RUN_GRAVITY
        }
        if (petY >= RUN_PET_GROUND) {
            petY = RUN_PET_GROUND
            goingUp = 0
        }

        // 2. Move the cactus (or rock) closer
        const oldX = Math.idiv(thingX, 2) * 2
        thingX -= speed
        const newX = Math.idiv(thingX, 2) * 2
        const thingWidth = thing.wide * RUN_SCALE
        const thingY = RUN_ROAD_Y - thing.tall * RUN_SCALE

        // 3. Draw the pet. It bobs up and down a little while it runs.
        const bob = petY == RUN_PET_GROUND && frame % 8 < 4 ? 2 : 0
        const showPetY = petY - bob
        if (showPetY != drawnPetY) {
            petPicture.draw(RUN_PET_X, showPetY, colours)
            // rub out the bit of the old pet that is still showing
            if (showPetY > drawnPetY) lcd.drawRect(RUN_PET_X, drawnPetY, RUN_PET_SIZE, showPetY - drawnPetY, LOOKS_SKY)
            else lcd.drawRect(RUN_PET_X, showPetY + RUN_PET_SIZE, RUN_PET_SIZE, drawnPetY - showPetY, LOOKS_SKY)
            drawnPetY = showPetY
        }

        // 4. Draw the cactus and rub out the trail behind it
        if (newX < lcd.WIDTH) {
            thing.draw(newX, thingY, colours)
            lcd.drawRect(newX + thingWidth, thingY, oldX - newX, thing.tall * RUN_SCALE, LOOKS_SKY)
        }

        // 5. Move the white lines on the road
        roadMoved = (roadMoved + speed) % 40
        for (let x = 0; x < 5; x++) {
            const lineX = x * 40 - roadMoved
            lcd.drawRect(lineX, 112, 20, 3, 0xFFFFFF)
            lcd.drawRect(lineX + 20, 112, 20, 3, RUN_ROAD)
        }

        // 6. Bumped into it? Game over. Got past it? One point!
        if (runBumped(petY, thingX, thing)) {
            playing = false
        } else if (thingX + thingWidth <= 0) {
            points += 1
            runShowPoints(points)
            runBeep(988, 80)
            speed = Math.min(RUN_TOP_SPEED, speed + RUN_SPEED_UP)
            thing = things[randint(0, things.length - 1)]
            thingX = lcd.WIDTH + randint(0, 80)     // a surprise gap
        }

        // Wait so that every picture lasts the same time
        basic.pause(Math.max(1, RUN_FRAME_MS - (control.millis() - frameStart)))
    }

    // Game over
    runWriteMiddle("Game over!", 18, 2)
    music.playTone(392, 150)
    music.playTone(330, 150)
    music.playTone(262, 300)
    basic.pause(1500)
    while (runButtonDown()) basic.pause(20)     // wait for the player to let go
    basic.pause(100)
    return points
}
