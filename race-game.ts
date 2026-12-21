/**
 * ============================================================
 *  RACE TO WIN  (a Fun group game)
 * ============================================================
 *
 * You have a car on a road with two lanes. Get to the finish line!
 *   Tilt left or right   the car changes lane
 *   Hit a happy face     = go faster
 *   Hit a sad face       = go back to the start
 *   Hit a swirly         = game over
 *
 * fun.ts starts the game with raceToWin(), which gives back how much of
 * the race you finished, from 0 to 100. (100 = you won!)
 */

// ---------- Numbers you can change to make the game feel different ----------
const RACE_LENGTH = 2400        // how long the race is
const RACE_START_SPEED = 3      // how fast the car goes at the start
const RACE_SPEED_UP = 0.25      // how much faster a happy face makes it
const RACE_TOP_SPEED = 5        // it never goes faster than this
const RACE_TILT = 200           // how far to tilt to change lane (1000 = all the way on its side)
const RACE_SLIDE = 8            // how fast the car slides across to the other lane

// Each face is picked from this list, so more copies of a word = more of that face.
const RACE_FACES = ["happy", "happy", "happy", "happy", "happy", "sad", "sad", "sad", "swirly", "swirly"]

// ---------- Colours ----------
const RACE_GRASS = 0x309040
const RACE_ROAD = 0x505058
const RACE_LINES = 0xFFFFFF
const RACE_WORDS = 0xFFFFFF

// ---------- Where things are on the screen ----------
const RACE_ROAD_LEFT = 38       // the road goes from here...
const RACE_ROAD_WIDE = 84       // ...and is this wide
const RACE_LANES = [58, 102]    // the middle of the left lane and the right lane
const RACE_CAR_WIDE = 28
const RACE_CAR_TALL = 32
const RACE_CAR_Y = 92           // the car stays here, the road moves
const RACE_FACE_SIZE = 24
const RACE_BAR_X = 138          // the bar that shows how far you have gone
const RACE_BAR_TOP = 12
const RACE_BAR_TALL = 100
const RACE_FRAME_MS = 40        // 25 pictures a second

// ---------- Pictures ----------
// Same picture letters as cactus-run.ts. All the rows must be the same length.
const RACE_CAR = `
....rrrrrr....
...rrrrrrrr...
..yrrrrrrrry..
..rrrrrrrrrr..
kkrrrrrrrrrrkk
kkrrrrrrrrrrkk
kkrcccccccckkk
..rccccccccr..
..rrrrrrrrrr..
..rrrwwwwrrr..
..rrrwwwwrrr..
kkrrrrrrrrrrkk
kkrkkkkkkkkrkk
kkrkkkkkkkkrkk
..rrrrrrrrrr..
..oorrrrrroo..
`
const RACE_HAPPY = `
....yyyy....
..yyyyyyyy..
.yyyyyyyyyy.
.yykyyyykyy.
yyykyyyykyyy
yyyyyyyyyyyy
yykyyyyyykyy
yyykyyyykyyy
.yyykkkkyyy.
.yyyyyyyyyy.
..yyyyyyyy..
....yyyy....
`
const RACE_SAD = `
....cccc....
..cccccccc..
.cccccccccc.
.cckcccckcc.
ccckcccckccc
cccccccccccc
cccccccccccc
cccckkkkcccc
.cckcccckcc.
.cccccccccc.
..cccccccc..
....cccc....
`
const RACE_SWIRLY = `
....pppp....
..pppppppp..
.ppwwwwwppp.
.pwpppppwpp.
ppwppwwppwpp
ppwpwppwpwpp
ppwpwpwwpwpp
ppwpwppppwpp
.ppppwwwwpp.
.pppppppppp.
..pppppppp..
....pppp....
`

/** One face on the road. */
class RaceFace {
    kind: string        // "happy", "sad" or "swirly"
    lane: number        // 0 = left lane, 1 = right lane
    place: number       // how far along the race it is

    constructor(kind: string, lane: number, place: number) {
        this.kind = kind
        this.lane = lane
        this.place = place
    }
}

/** Which picture goes with this kind of face? */
function racePicture(kind: string, pictures: RunPicture[]): RunPicture {
    if (kind == "happy") return pictures[0]
    if (kind == "sad") return pictures[1]
    return pictures[2]
}

/** Draw a picture on the road. Any part above or below the screen is left off. */
function raceDraw(picture: RunPicture, x: number, y: number, colours: number[]) {
    const from = Math.max(0, Math.idiv(-y, RUN_SCALE))
    const to = Math.min(picture.tall, Math.idiv(lcd.HEIGHT - y, RUN_SCALE))
    lcd.drawPackedPicture(picture.dots, picture.wide, x, y + from * RUN_SCALE, RUN_SCALE,
        from, to, 0, picture.wide, colours, RACE_ROAD)
}

/** Which lane does the player want? Holding it flat stays in the same lane. */
function raceSteer(lane: number): number {
    const tilt = chaosTilt(Dimension.X)
    if (tilt < -RACE_TILT) return 0     // tilted left
    if (tilt > RACE_TILT) return 1      // tilted right
    return lane
}

/** Is the car touching a face? The edges don't count, so a near miss is OK. */
function raceTouching(carX: number, faceX: number, faceY: number): boolean {
    const sideBySide = faceX + RACE_FACE_SIZE - 4 > carX && faceX + 4 < carX + RACE_CAR_WIDE
    const upAndDown = faceY + RACE_FACE_SIZE - 4 > RACE_CAR_Y && faceY + 4 < RACE_CAR_Y + RACE_CAR_TALL
    return sideBySide && upAndDown
}

/** Write words across the middle of the screen. */
function raceWriteMiddle(words: string, y: number, size: number) {
    lcd.drawText(words, Math.idiv(lcd.WIDTH - lcd.textWidth(words, size), 2), y, RACE_WORDS, RACE_ROAD, size)
}

/** Draw the grass, the empty road and the bar that shows how far you have gone. */
function raceDrawTrack() {
    lcd.fillScreen(RACE_GRASS)
    lcd.drawRect(RACE_ROAD_LEFT - 2, 0, RACE_ROAD_WIDE + 4, lcd.HEIGHT, RACE_LINES)
    lcd.drawRect(RACE_ROAD_LEFT, 0, RACE_ROAD_WIDE, lcd.HEIGHT, RACE_ROAD)
    lcd.drawText("Speed", 0, 8, RACE_WORDS, RACE_GRASS)
    lcd.drawRect(RACE_BAR_X, RACE_BAR_TOP, 8, RACE_BAR_TALL, RACE_ROAD)
    lcd.drawRect(RACE_BAR_X - 4, RACE_BAR_TOP - 4, 16, 4, RACE_LINES)       // the finish
}

/** Show the speed as 1, 2, 3... It goes up by 1 for every happy face. */
function raceShowSpeed(speed: number) {
    const level = Math.round((speed - RACE_START_SPEED) / RACE_SPEED_UP) + 1
    lcd.drawText("" + level, 11, 22, 0xFFE040, RACE_GRASS, 2)
}

/** Play one game. Gives back how much of the race was finished, from 0 to 100. */
function raceToWin(): number {
    // Get the pictures ready
    const colours: number[] = []
    for (let i = 0; i < RUN_LETTERS.length; i++) colours.push(lcd.paletteColour(RUN_LETTERS.charAt(i)))
    const car = new RunPicture(RACE_CAR)
    const pictures = [new RunPicture(RACE_HAPPY), new RunPicture(RACE_SAD), new RunPicture(RACE_SWIRLY)]
    let squares = ""                // the finish line: black and white squares
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < RACE_ROAD_WIDE / RUN_SCALE; x++) {
            squares += (Math.idiv(x, 4) + Math.idiv(y, 4)) % 2 == 0 ? "w" : "k"
        }
        squares += "\n"
    }
    const finish = new RunPicture(squares)

    // Start screen: what every face does
    lcd.fillScreen(RACE_ROAD)
    raceWriteMiddle("Race to Win", 4, 2)
    const rules = ["go faster", "back to the start", "game over"]
    for (let i = 0; i < rules.length; i++) {
        raceDraw(pictures[i], 6, 32 + i * 26, colours)
        lcd.drawText(rules[i], 38, 38 + i * 26, RACE_WORDS, RACE_ROAD)
    }
    raceWriteMiddle("Tilt! Press A to go", 113, 1)
    while (runButtonDown()) basic.pause(20)     // wait for the player to let go of the button
    while (!runButtonDown()) basic.pause(20)

    let speed = RACE_START_SPEED
    let gone = 0                    // how far the car has gone
    let lane = 0
    let carX = RACE_LANES[lane] - RACE_CAR_WIDE / 2
    let faces: RaceFace[] = []      // the faces on the screen now
    let nextFace = 120              // where the next face will be
    let shownGone = 0               // how far the road on the screen has moved
    let won = false
    const startTime = control.millis()

    raceDrawTrack()
    raceShowSpeed(speed)
    raceDraw(car, carX, RACE_CAR_Y, colours)

    while (true) {
        const frameStart = control.millis()

        // 1. Drive. Everything on the road moves down by "step".
        gone += speed
        const newGone = Math.idiv(gone, 2) * 2
        const step = newGone - shownGone
        shownGone = newGone

        // 2. Tilt to change lane. The car slides across.
        lane = raceSteer(lane)
        const goalX = RACE_LANES[lane] - RACE_CAR_WIDE / 2
        const oldCarX = carX
        if (carX < goalX) carX = Math.min(goalX, carX + RACE_SLIDE)
        else carX = Math.max(goalX, carX - RACE_SLIDE)
        // rub out the bit of the old car that is still showing
        if (carX > oldCarX) lcd.drawRect(oldCarX, RACE_CAR_Y, carX - oldCarX, RACE_CAR_TALL, RACE_ROAD)
        else lcd.drawRect(carX + RACE_CAR_WIDE, RACE_CAR_Y, oldCarX - carX, RACE_CAR_TALL, RACE_ROAD)

        // 3. Move the white lines between the lanes
        for (let y = shownGone % 32 - 32; y < lcd.HEIGHT; y += 32) {
            lcd.drawRect(79, y, 2, 16, RACE_LINES)
            lcd.drawRect(79, y + 16, 2, 16, RACE_ROAD)
        }

        // 4. Time for a new face? There is only ever one at a time to dodge, so you can always win.
        if (nextFace - shownGone < RACE_CAR_Y + RACE_FACE_SIZE && nextFace < RACE_LENGTH - 60) {
            const kind = nextFace == 120 ? "happy" : RACE_FACES[randint(0, RACE_FACES.length - 1)]
            faces.push(new RaceFace(kind, randint(0, 1), nextFace))
            nextFace += randint(45, 60) * 2     // a surprise gap
        }

        // 5. Move the faces, and see if the car hit one
        let hit = ""
        const still: RaceFace[] = []            // the faces that are still on the road
        for (const face of faces) {
            const faceX = RACE_LANES[face.lane] - RACE_FACE_SIZE / 2
            const faceY = RACE_CAR_Y - (face.place - shownGone)
            if (raceTouching(carX, faceX, faceY)) {
                hit = face.kind
                lcd.drawRect(faceX, faceY - step, RACE_FACE_SIZE, RACE_FACE_SIZE + step, RACE_ROAD)
            } else {
                raceDraw(racePicture(face.kind, pictures), faceX, faceY, colours)
                lcd.drawRect(faceX, faceY - step, RACE_FACE_SIZE, step, RACE_ROAD)
                if (faceY < lcd.HEIGHT) still.push(face)
            }
        }
        faces = still

        // 6. Move the finish line, then draw the car on top of everything
        const finishY = RACE_CAR_Y - (RACE_LENGTH - shownGone)
        if (finishY > -16) {
            raceDraw(finish, RACE_ROAD_LEFT, finishY, colours)
            lcd.drawRect(RACE_ROAD_LEFT, finishY - step, RACE_ROAD_WIDE, step, RACE_ROAD)
        }
        raceDraw(car, carX, RACE_CAR_Y, colours)

        // 7. What did the car hit?
        if (hit == "happy") {
            speed = Math.min(RACE_TOP_SPEED, speed + RACE_SPEED_UP)
            raceShowSpeed(speed)
            runBeep(988, 80)
        } else if (hit == "sad") {
            lcd.fillScreen(RACE_ROAD)
            raceWriteMiddle("Oh no!", 40, 2)
            raceWriteMiddle("Back to the start", 72, 1)
            music.playTone(330, 200)
            music.playTone(262, 300)
            basic.pause(700)
            gone = 0
            shownGone = 0
            speed = RACE_START_SPEED
            faces = []
            nextFace = 120
            raceDrawTrack()
            raceShowSpeed(speed)
            raceDraw(car, carX, RACE_CAR_Y, colours)
        } else if (hit == "swirly") {
            break
        }

        // 8. Fill up the bar. At the top? You win!
        const bar = Math.min(RACE_BAR_TALL, Math.idiv(gone * RACE_BAR_TALL, RACE_LENGTH))
        lcd.drawRect(RACE_BAR_X, RACE_BAR_TOP + RACE_BAR_TALL - bar, 8, bar, 0xFFE040)
        if (gone >= RACE_LENGTH) {
            won = true
            break
        }

        // Wait so that every picture lasts the same time
        basic.pause(Math.max(1, RACE_FRAME_MS - (control.millis() - frameStart)))
    }

    // The end
    const seconds = Math.idiv(control.millis() - startTime, 1000)
    const finished = won ? 100 : Math.idiv(gone * 100, RACE_LENGTH)
    lcd.fillScreen(RACE_ROAD)
    if (won) {
        raceWriteMiddle("You win!", 40, 2)
        raceWriteMiddle("It took " + seconds + " seconds", 72, 1)
        music.playTone(523, 150)
        music.playTone(659, 150)
        music.playTone(784, 150)
        music.playTone(1047, 400)
    } else {
        raceWriteMiddle("Game over!", 40, 2)
        raceWriteMiddle("You got " + finished + "% there", 72, 1)
        music.playTone(392, 150)
        music.playTone(330, 150)
        music.playTone(262, 300)
    }
    basic.pause(2000)
    while (runButtonDown()) basic.pause(20)     // wait for the player to let go
    return finished
}
