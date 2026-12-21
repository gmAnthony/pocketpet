/**
 * ============================================================
 *  WORLDS  (the places a pet can live, for the Looks group)
 * ============================================================
 *
 * Each world is a list of painting steps. Things painted FIRST are at the
 * back, and things painted LAST are at the front, just like real paint.
 * The paint tools are explained at the top of paint.ts.
 *
 * To add a world: write a new paintSomething() function, then add it to
 * the WORLDS list at the bottom of this file.
 */

interface World {
    name: string
    paint: () => void
    weather: string         // "rain", "snow", "sand", "bubbles" or "stars"
}

function paintCloud(x: number, y: number) {
    paintOval(x, y, 15, 5, 0xFFFFFF)
    paintCircle(x - 5, y - 4, 6, 0xFFFFFF)
    paintCircle(x + 4, y - 5, 7, 0xFFFFFF)
}

function paintSpace() {
    paintSky(0x080820, 0x3A1C5C)
    for (let i = 0; i < 45; i++) {                      // lots of stars
        paintCircle(i * 97 % 160, 22 + (i * i * 7 + i * 13) % 70, 0.5 + i % 3 * 0.25, 0xFFFFFF)
    }
    paintCircle(132, 48, 13, 0xE89048)                  // planet with a ring
    paintOval(128, 43, 5, 3, 0xF8B878)
    paintLine(112, 54, 152, 42, 2.5, 0xF8DCA0)
    paintCircle(22, 38, 8, 0x58A8E8)                    // little blue planet
    paintOval(20, 36, 4, 2.5, 0x70D080)
    paintHills(0x9090A8, 98, 3, 110, 10)                // the moon we stand on
    paintOval(24, 105, 11, 3, 0x70708C)                 // craters
    paintOval(128, 104, 14, 3.5, 0x70708C)
    paintOval(76, 109, 9, 2, 0x70708C)
}

function paintPineTree(x: number, bottom: number, tall: number, colour: number) {
    paintLine(x, bottom - 5, x, bottom, 4, 0x6B4226)
    paintTriangle(x, bottom - tall * 0.55, tall * 0.62, bottom - 4, colour)
    paintTriangle(x, bottom - tall * 0.8, tall * 0.5, bottom - tall * 0.32, colour)
    paintTriangle(x, bottom - tall, tall * 0.36, bottom - tall * 0.6, colour)
}

function paintForest() {
    paintSky(0x8CD0F0, 0xE4F6E0)
    paintHills(0x9CCFA8, 72, 6, 90, 20)
    for (let i = 0; i < 9; i++) paintPineTree(i * 20, 86 + i % 2 * 3, 34 + i * 7 % 12, 0x5FA878)
    paintHills(0x4C9A50, 94, 3, 130, 0)
    paintPineTree(20, 102, 62, 0x2C7844)
    paintPineTree(142, 103, 66, 0x2C7844)
    paintPineTree(118, 98, 46, 0x388A50)
    paintPineTree(43, 97, 40, 0x388A50)
}

function paintMountain(x: number, top: number, wide: number, colour: number) {
    paintTriangle(x, top, wide, 100, colour)
    paintTriangle(x, top, wide * 0.3, top + (100 - top) * 0.3, 0xFFFFFF)    // snow
}

function paintMountains() {
    paintSky(0x70B8F0, 0xE8F4FF)
    paintCloud(82, 34)
    paintMountain(75, 46, 110, 0xA4B4D0)
    paintMountain(28, 32, 100, 0x7C90B4)
    paintMountain(132, 28, 110, 0x6A7EA6)
    paintHills(0x78B070, 95, 3, 120, 40)
    paintHills(0x5C9C58, 104, 2, 80, 0)
}

function paintPalmTree(x: number, bottom: number, lean: number) {
    const top = bottom - 50
    paintLine(x, bottom, x + lean * 0.3, bottom - 26, 5, 0x9C6C3C)
    paintLine(x + lean * 0.3, bottom - 26, x + lean, top, 4, 0x9C6C3C)
    for (let side = -1; side <= 1; side += 2) {         // leaves on both sides
        paintLine(x + lean, top, x + lean + side * 12, top - 8, 3.5, 0x2C9C50)
        paintLine(x + lean + side * 12, top - 8, x + lean + side * 21, top - 1, 3, 0x2C9C50)
        paintLine(x + lean, top, x + lean + side * 13, top, 3.5, 0x38B060)
        paintLine(x + lean + side * 13, top, x + lean + side * 18, top + 10, 3, 0x38B060)
    }
    paintCircle(x + lean - 3, top + 3, 2.5, 0x6B4226)   // coconuts
    paintCircle(x + lean + 3, top + 3, 2.5, 0x6B4226)
}

function paintTropical() {
    paintSky(0x48B8F0, 0xC8F0F8)
    paintCircle(110, 36, 9, 0xFFE860)
    paintHills(0x20A8C8, 74, 0, 100, 0)                 // the sea
    paintHills(0x48C8D8, 84, 1.5, 40, 0)
    paintHills(0xF8E4B0, 93, 3, 170, 100)               // the beach
    paintPalmTree(16, 104, 10)
    paintPalmTree(146, 106, -8)
}

function paintFlower(x: number, y: number, colour: number) {
    paintLine(x, y, x, y + 6, 1.2, 0x3C8C3C)
    paintCircle(x - 2, y, 1.7, colour)
    paintCircle(x + 2, y, 1.7, colour)
    paintCircle(x, y - 2, 1.7, colour)
    paintCircle(x, y + 2, 1.7, colour)
    paintCircle(x, y, 1.2, 0xFFE040)
}

function paintGrassland() {
    paintSky(0x70C4F8, 0xDCF4FF)
    paintCircle(138, 36, 10, 0xFFE060)
    paintCloud(30, 40)
    paintCloud(98, 32)
    paintHills(0xA8DC80, 78, 7, 120, 30)
    paintHills(0x84CC60, 88, 5, 150, 110)
    paintHills(0x64B848, 98, 2, 90, 0)
    paintFlower(14, 98, 0xFF80B0)
    paintFlower(34, 103, 0xFFFFFF)
    paintFlower(120, 101, 0xC080F0)
    paintFlower(146, 97, 0xFF80B0)
}

function paintCactus(x: number, bottom: number, tall: number) {
    paintLine(x, bottom, x, bottom - tall, 7, 0x3C9050)
    paintLine(x, bottom - tall * 0.35, x - 9, bottom - tall * 0.35, 4, 0x3C9050)
    paintLine(x - 9, bottom - tall * 0.35, x - 9, bottom - tall * 0.7, 4, 0x3C9050)
    paintLine(x, bottom - tall * 0.5, x + 9, bottom - tall * 0.5, 4, 0x3C9050)
    paintLine(x + 9, bottom - tall * 0.5, x + 9, bottom - tall * 0.8, 4, 0x3C9050)
}

function paintDesert() {
    paintSky(0xF8A860, 0xFFECC0)
    paintCircle(116, 40, 11, 0xFFF4B0)
    paintHills(0xF0C078, 80, 7, 140, 0)
    paintHills(0xE4AC60, 90, 5, 110, 60)
    paintCactus(24, 100, 42)
    paintCactus(140, 98, 34)
    paintHills(0xD89C50, 101, 2, 160, 20)
}

function paintFish(x: number, y: number, colour: number) {
    paintLine(x + 5, y, x + 9, y - 3, 2.5, colour)      // tail
    paintLine(x + 5, y, x + 9, y + 3, 2.5, colour)
    paintOval(x, y, 7, 4, colour)
    paintCircle(x - 3, y - 1, 0.9, 0x000000)
}

function paintSeaweed(x: number, tall: number) {
    for (let i = 0; i < tall; i += 6) {                 // zig-zag upwards
        const side = i % 12 == 0 ? 2 : -2
        paintLine(x + side, 106 - i, x - side, 100 - i, 3, 0x2C9C70)
    }
}

function paintOcean() {
    paintSky(0x48C0E8, 0x104890)
    paintFish(26, 40, 0xFF9040)
    paintFish(122, 34, 0xFFE050)
    paintFish(136, 64, 0xF070A0)
    paintSeaweed(12, 40)
    paintSeaweed(22, 24)
    paintSeaweed(148, 34)
    paintLine(126, 104, 126, 88, 4, 0xF06880)           // coral
    paintLine(126, 96, 118, 88, 3, 0xF06880)
    paintLine(126, 98, 133, 91, 3, 0xF06880)
    paintHills(0xE8D098, 102, 2, 100, 30)
}

// The list you scroll through in the World menu. The first one is home at the start.
const WORLDS: World[] = [
    { name: "Grassland", paint: paintGrassland, weather: "rain" },
    { name: "Forest", paint: paintForest, weather: "rain" },
    { name: "Mountains", paint: paintMountains, weather: "snow" },
    { name: "Tropical", paint: paintTropical, weather: "rain" },
    { name: "Desert", paint: paintDesert, weather: "sand" },
    { name: "Ocean", paint: paintOcean, weather: "bubbles" },
    { name: "Space", paint: paintSpace, weather: "stars" }
]

let paintedWorld = -1
let paintedNight = false

/** Paint a world into memory, unless it is already there. */
function worldPaint(which: number, night: boolean) {
    if (which == paintedWorld && night == paintedNight) return
    while (sceneRows.length < SCENE_TALL) sceneRows.push(pins.createBuffer(lcd.WIDTH * 2))
    paintNight = night
    WORLDS[which].paint()
    paintNight = false
    paintedWorld = which
    paintedNight = night
}

// ---------- Weather ----------
// Weather is made of drops. Each drop is a little box that keeps moving.

const WEATHER_DROPS = 14
const WEATHER_LASTS = 120           // 120 steps = about 12 seconds
const WEATHER_CHANCE = 200          // each step: a 1 in 200 chance that it starts

let weatherLeft = 0                 // how many steps of weather are left
let dropX: number[] = []
let dropY: number[] = []

function weatherStart() {
    weatherLeft = WEATHER_LASTS
    dropX = []
    dropY = []
    for (let i = 0; i < WEATHER_DROPS; i++) {
        dropX.push(randint(0, 159))
        dropY.push(randint(SCENE_TOP, SCENE_BOTTOM - 1))
    }
}

/** One step of weather. Rows above "from" are left alone. */
function weatherStep(kind: string, from: number) {
    if (weatherLeft == 0) {
        if (randint(1, WEATHER_CHANCE) == 1) weatherStart()
        return
    }
    weatherLeft -= 1
    let wide = 1, tall = 6, moveX = -1, moveY = 11, colour = 0x4080E0       // rain
    if (kind == "snow") { wide = 2; tall = 2; moveX = 1; moveY = 3; colour = 0xFFFFFF }
    else if (kind == "sand") { wide = 7; tall = 1; moveX = 13; moveY = 1; colour = 0xB87830 }
    else if (kind == "bubbles") { wide = 3; tall = 3; moveX = 0; moveY = -4; colour = 0xC8F0FF }
    else if (kind == "stars") { wide = 5; tall = 1; moveX = -12; moveY = 5; colour = 0xFFF8C0 }
    const count = kind == "stars" ? 3 : WEATHER_DROPS       // just a few shooting stars
    for (let i = 0; i < count; i++) {
        // rub out the old drop, move it, then draw it again
        if (dropY[i] >= from) sceneShow(dropX[i], dropY[i], wide, tall)
        dropX[i] = (dropX[i] + moveX + 160) % 160
        dropY[i] += moveY
        if (dropY[i] >= SCENE_BOTTOM) { dropY[i] = SCENE_TOP; dropX[i] = randint(0, 159) }
        if (dropY[i] < SCENE_TOP) { dropY[i] = SCENE_BOTTOM - 4; dropX[i] = randint(0, 159) }
        if (weatherLeft > 0 && dropY[i] >= from) {
            lcd.drawRect(dropX[i], dropY[i], wide, Math.min(tall, SCENE_BOTTOM - dropY[i]), colour)
        }
    }
}
