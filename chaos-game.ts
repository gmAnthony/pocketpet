/**
 * ============================================================
 *  GAME OF CHAOS  (a Fun group game)
 * ============================================================
 *
 * The screen is full of dots and the pet wants to eat them all.
 *   Tilt           the pet slides that way
 *   Eat a dot      = 1 point, and the pet gets BIGGER and faster
 *   Hit the border = game over
 *
 * fun.ts starts the game with gameOfChaos(), which gives back the points.
 */

// ---------- Numbers you can change to make the game feel different ----------
const CHAOS_DOTS = 24           // how many dots are on the screen
const CHAOS_START_SIZE = 16     // how big the pet is at the start
const CHAOS_GROW = 2            // how much bigger it gets for every dot (use 2, 4 or 6)
const CHAOS_BIGGEST = 64        // it stops growing here, so it still fits
const CHAOS_TILT_POWER = 6      // bigger = a small tilt goes faster
const CHAOS_SPEED_UP = 2        // how much faster every point makes it (2 = 2 percent)
const CHAOS_TOP_SPEED = 5       // it never goes faster than this

// ---------- Colours ----------
const CHAOS_FLOOR = 0x101840
const CHAOS_BORDER = 0xFF3030
const CHAOS_WORDS = 0xFFFFFF
const CHAOS_DOT_COLOURS = [0xFFE040, 0xFF70B0, 0x40E0FF, 0xFFA030, 0xFFFFFF, 0xC080FF]

// ---------- Where things are on the screen ----------
const CHAOS_LEFT = 3            // the inside edges of the border
const CHAOS_RIGHT = 157
const CHAOS_TOP = 19
const CHAOS_BOTTOM = 125
const CHAOS_DOT_SIZE = 4
const CHAOS_FRAME_MS = 40       // 25 pictures a second

// Dots sit in rows, like a sheet of dotty paper: 13 across and 9 down.
// Every place has a number, from 0 (top left) to 116 (bottom right).
const CHAOS_ACROSS = 13
const CHAOS_DOWN = 9

function chaosDotX(place: number): number {
    return 6 + (place % CHAOS_ACROSS) * 12
}

function chaosDotY(place: number): number {
    return 22 + Math.idiv(place, CHAOS_ACROSS) * 12
}

/** Is this dot touching the pet? "extra" counts dots that are only close to it. */
function chaosTouching(place: number, petX: number, petY: number, size: number, extra: number): boolean {
    const x = chaosDotX(place)
    const y = chaosDotY(place)
    return x + CHAOS_DOT_SIZE > petX - extra && x < petX + size + extra
        && y + CHAOS_DOT_SIZE > petY - extra && y < petY + size + extra
}

/** Find an empty place for a new dot, not too close to the pet. */
function chaosNewPlace(dots: number[], petX: number, petY: number, size: number): number {
    let place = 0
    do {
        place = randint(0, CHAOS_ACROSS * CHAOS_DOWN - 1)
    } while (dots.indexOf(place) >= 0 || chaosTouching(place, petX, petY, size, 10))
    return place
}

function chaosDrawDot(place: number, colour: number) {
    lcd.drawRect(chaosDotX(place), chaosDotY(place), CHAOS_DOT_SIZE, CHAOS_DOT_SIZE, colour)
}

/** Make a copy of the pet picture that is "size" pixels big. (Each picture square is 2 x 2 pixels.) */
function chaosStretch(picture: RunPicture, size: number): Buffer {
    const squares = Math.idiv(size, 2)
    const big = pins.createBuffer(Math.idiv(squares * squares + 1, 2))
    let spot = 0
    for (let y = 0; y < squares; y++) {
        const row = Math.idiv((y * 2 + 1) * picture.tall, squares * 2) * picture.wide
        for (let x = 0; x < squares; x++) {
            const from = row + Math.idiv((x * 2 + 1) * picture.wide, squares * 2)
            const pair = picture.dots[from >> 1]
            const colour = (from & 1) ? (pair & 0x0F) : (pair >> 4)
            big[spot >> 1] = big[spot >> 1] | ((spot & 1) ? colour : (colour << 4))
            spot++
        }
    }
    return big
}

/** Which way is the player tilting? The micro:bit may be upside down, so flip it to match. */
function chaosTilt(direction: Dimension): number {
    const tilt = input.acceleration(direction)
    return SCREEN_UPSIDE_DOWN ? -tilt : tilt
}

/** Turn a tilt into a speed. A tiny wobble of the hand doesn't count. */
function chaosSpeed(tilt: number, points: number): number {
    if (Math.abs(tilt) < 40) return 0
    const speed = tilt * CHAOS_TILT_POWER / 1000 * (100 + points * CHAOS_SPEED_UP) / 100
    return Math.max(-CHAOS_TOP_SPEED, Math.min(CHAOS_TOP_SPEED, speed))
}

function chaosWriteMiddle(words: string, y: number, size: number) {
    lcd.drawText(words, Math.idiv(lcd.WIDTH - lcd.textWidth(words, size), 2), y, CHAOS_WORDS, CHAOS_FLOOR, size)
}

/** Play one game. Gives back how many points the player got. */
function gameOfChaos(): number {
    // Get the pet picture ready
    const colours: number[] = []
    for (let i = 0; i < RUN_LETTERS.length; i++) colours.push(lcd.paletteColour(RUN_LETTERS.charAt(i)))
    const petPicture = new RunPicture(looksRecolour(PET_BODY))
    petPicture.addPart(looksRecolour(EYES_OPEN), 3, 4)
    petPicture.addPart(looksRecolour(MOUTH_HAPPY), 4, 8)

    // Start screen
    lcd.fillScreen(CHAOS_FLOOR)
    chaosWriteMiddle("Game of", 14, 2)
    chaosWriteMiddle("Chaos!", 40, 2)
    chaosWriteMiddle("Tilt to eat the dots", 74, 1)
    chaosWriteMiddle("Don't hit the border!", 90, 1)
    basic.pause(2500)

    // However you are holding it right now counts as "not tilted"
    const flatX = chaosTilt(Dimension.X)
    const flatY = chaosTilt(Dimension.Y)

    let points = 0
    let size = CHAOS_START_SIZE
    let look = chaosStretch(petPicture, size)
    let petX = 72                   // left edge of the pet
    let petY = 64                   // top edge of the pet
    let speedX = 0
    let speedY = 0
    let drawnX = petX               // where the pet is on the screen
    let drawnY = petY
    let drawnSize = size

    // Draw the border, the dots and the pet
    lcd.fillScreen(CHAOS_FLOOR)
    lcd.drawRect(0, CHAOS_TOP - 3, lcd.WIDTH, lcd.HEIGHT - CHAOS_TOP + 3, CHAOS_BORDER)
    lcd.drawRect(CHAOS_LEFT, CHAOS_TOP, CHAOS_RIGHT - CHAOS_LEFT, CHAOS_BOTTOM - CHAOS_TOP, CHAOS_FLOOR)
    lcd.drawText("Points: 0", 4, 2, CHAOS_WORDS, CHAOS_FLOOR)
    const dots: number[] = []       // the place number of every dot
    for (let i = 0; i < CHAOS_DOTS; i++) {
        dots.push(chaosNewPlace(dots, petX, petY, size))
        chaosDrawDot(dots[i], CHAOS_DOT_COLOURS[i % CHAOS_DOT_COLOURS.length])
    }
    lcd.drawPackedPicture(look, size / 2, petX, petY, 2, 0, size / 2, 0, size / 2, colours, CHAOS_FLOOR)

    while (true) {
        const frameStart = control.millis()

        // 1. Tilt to move. The pet slides, so it takes a moment to turn around.
        speedX += (chaosSpeed(chaosTilt(Dimension.X) - flatX, points) - speedX) / 4
        speedY += (chaosSpeed(chaosTilt(Dimension.Y) - flatY, points) - speedY) / 4
        petX += speedX
        petY += speedY

        // 2. Hit the border? Game over!
        if (petX < CHAOS_LEFT || petX + size > CHAOS_RIGHT
            || petY < CHAOS_TOP || petY + size > CHAOS_BOTTOM) break

        // 3. Eat every dot the pet touches
        let newX = Math.round(petX)
        let newY = Math.round(petY)
        let ate = false
        let i = 0
        while (i < dots.length) {
            if (!chaosTouching(dots[i], newX, newY, size, 0)) {
                i++
                continue
            }
            ate = true
            points += 1
            chaosDrawDot(dots[i], CHAOS_FLOOR)      // rub out the dot
            if (size < CHAOS_BIGGEST) {
                size += CHAOS_GROW
                // Grow from the middle, but never let growing push the pet into the border
                petX = Math.max(CHAOS_LEFT, Math.min(CHAOS_RIGHT - size, petX - CHAOS_GROW / 2))
                petY = Math.max(CHAOS_TOP, Math.min(CHAOS_BOTTOM - size, petY - CHAOS_GROW / 2))
                newX = Math.round(petX)
                newY = Math.round(petY)
            }
            dots[i] = chaosNewPlace(dots, newX, newY, size)
            chaosDrawDot(dots[i], CHAOS_DOT_COLOURS[i % CHAOS_DOT_COLOURS.length])
            i = 0       // the pet is bigger now, so check all the dots again
        }
        if (ate) {
            lcd.drawText("Points: " + points, 4, 2, CHAOS_WORDS, CHAOS_FLOOR)
            runBeep(500 + Math.min(points, 40) * 20, 60)    // the note gets higher and higher
            if (size != drawnSize) look = chaosStretch(petPicture, size)
        }

        // 4. Draw the pet, then rub out the bits of the old pet that still show
        if (ate || newX != drawnX || newY != drawnY) {
            lcd.drawPackedPicture(look, size / 2, newX, newY, 2, 0, size / 2, 0, size / 2, colours, CHAOS_FLOOR)
            lcd.drawRect(drawnX, drawnY, newX - drawnX, drawnSize, CHAOS_FLOOR)
            lcd.drawRect(newX + size, drawnY, drawnX + drawnSize - newX - size, drawnSize, CHAOS_FLOOR)
            lcd.drawRect(drawnX, drawnY, drawnSize, newY - drawnY, CHAOS_FLOOR)
            lcd.drawRect(drawnX, newY + size, drawnSize, drawnY + drawnSize - newY - size, CHAOS_FLOOR)
            drawnX = newX
            drawnY = newY
            drawnSize = size
        }

        // Wait so that every picture lasts the same time
        basic.pause(Math.max(1, CHAOS_FRAME_MS - (control.millis() - frameStart)))
    }

    // Game over
    lcd.drawRect(CHAOS_LEFT, CHAOS_TOP, CHAOS_RIGHT - CHAOS_LEFT, CHAOS_BOTTOM - CHAOS_TOP, CHAOS_FLOOR)
    chaosWriteMiddle("Game over!", 48, 2)
    chaosWriteMiddle("You ate " + points + (points == 1 ? " dot" : " dots"), 77, 1)
    music.playTone(392, 150)
    music.playTone(330, 150)
    music.playTone(262, 300)
    basic.pause(2000)
    return points
}
