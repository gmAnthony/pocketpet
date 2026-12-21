/**
 * ============================================================
 *  PAINT TOOLS  (smooth shapes for the Looks group)
 * ============================================================
 *
 * These tools paint the picture behind the pet. They paint into the
 * micro:bit's memory first. When the picture is finished, sceneShow()
 * sends it to the screen, so you never see it half done.
 *
 *   paintSky(top, bottom)                       one colour fading into another
 *   paintCircle(x, y, size, colour)             size is from the middle to the edge
 *   paintOval(x, y, wide, tall, colour)         a squashed circle
 *   paintHills(colour, y, height, width, shift) wavy land, filled to the bottom
 *   paintTriangle(x, top, wide, bottom, colour) x is the point at the top
 *   paintLine(x1, y1, x2, y2, thick, colour)    a line with round ends
 *
 * How do they look smooth? The dots on the EDGE of a shape are a mix of
 * the shape's colour and the colour behind it. That hides the little stairs.
 *
 * The picture goes from y = 20 (top) to y = 111 (bottom), and x = 0 to 159.
 */

const SCENE_TOP = 20
const SCENE_TALL = 92
const SCENE_BOTTOM = SCENE_TOP + SCENE_TALL

let paintNight = false              // true = every colour comes out dark
let sceneRows: Buffer[] = []        // the picture: one buffer for each row of dots
let paintStrip: Buffer = null       // a row of all one colour, for fast filling
let paintStripColour = -1

/** Mix two colours. amount 0 = all a, 1 = all b, 0.5 = half and half. */
function paintMix(a: number, b: number, amount: number): number {
    const t = Math.round(amount * 256)
    const r = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t / 256
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t / 256
    const u = (a & 255) + ((b & 255) - (a & 255)) * t / 256
    return lcd.rgb(Math.round(r), Math.round(g), Math.round(u))
}

/** The screen's version of a colour (darker and bluer at night). */
function paintColour(colour: number): number {
    if (paintNight) colour = paintMix(colour, 0x080C30, 0.68)
    return lcd.to565(colour)
}

/** Fill part of one row, from dot x0 up to (not including) x1. */
function paintRun(y: number, x0: number, x1: number, c: number) {
    x0 = Math.max(0, x0)
    x1 = Math.min(lcd.WIDTH, x1)
    if (y < SCENE_TOP || y >= SCENE_BOTTOM || x1 <= x0) return
    if (c != paintStripColour) {
        if (!paintStrip) paintStrip = pins.createBuffer(lcd.WIDTH * 2)
        for (let i = 0; i < lcd.WIDTH * 2; i += 2) {
            paintStrip[i] = c >> 8
            paintStrip[i + 1] = c & 255
        }
        paintStripColour = c
    }
    sceneRows[y - SCENE_TOP].write(x0 * 2, x1 - x0 == lcd.WIDTH ? paintStrip : paintStrip.slice(0, (x1 - x0) * 2))
}

/** Mix colour c into a dot. amount goes from 0 (nothing) to 16 (all of it). */
function paintBlend(row: Buffer, at: number, c: number, amount: number) {
    if (amount <= 0) return
    if (amount < 16) {
        const old = (row[at] << 8) | row[at + 1]
        const r = (old >> 11) + (((c >> 11) - (old >> 11)) * amount >> 4)
        const g = (old >> 5 & 63) + (((c >> 5 & 63) - (old >> 5 & 63)) * amount >> 4)
        const b = (old & 31) + (((c & 31) - (old & 31)) * amount >> 4)
        c = (r << 11) | (g << 5) | b
    }
    row[at] = c >> 8
    row[at + 1] = c & 255
}

/** One dot of the picture. cover is how much of it the shape covers, 0 to 1. */
function paintDot(x: number, y: number, c: number, cover: number) {
    if (x < 0 || x >= lcd.WIDTH || y < SCENE_TOP || y >= SCENE_BOTTOM) return
    paintBlend(sceneRows[y - SCENE_TOP], x * 2, c, Math.min(16, Math.round(cover * 16)))
}

/** Fade from the top colour to the bottom colour. */
function paintSky(top: number, bottom: number) {
    for (let y = 0; y < SCENE_TALL; y++) {
        paintRun(SCENE_TOP + y, 0, lcd.WIDTH, paintColour(paintMix(top, bottom, y / SCENE_TALL)))
    }
}

function paintCircle(x: number, y: number, size: number, colour: number) {
    paintOval(x, y, size, size, colour)
}

function paintOval(x: number, y: number, wide: number, tall: number, colour: number) {
    const c = paintColour(colour)
    const from = Math.max(SCENE_TOP, Math.floor(y - tall - 1))
    const to = Math.min(SCENE_BOTTOM - 1, Math.ceil(y + tall + 1))
    const w2 = wide * wide, t2 = tall * tall
    const inWide = wide - 1, inTall = tall - 1
    for (let py = from; py <= to; py++) {
        const dy = py - y
        const outer = 1 - dy * dy / ((tall + 1) * (tall + 1))
        if (outer <= 0) continue
        const reach = Math.ceil((wide + 1) * Math.sqrt(outer))
        // the middle of the row is all one colour
        let solid = -1
        if (inTall > 0 && inWide > 0) {
            const inner = 1 - dy * dy / (inTall * inTall)
            if (inner > 0) solid = Math.floor(inWide * Math.sqrt(inner))
        }
        const mid = Math.round(x)
        if (solid > 0) paintRun(py, mid - solid + 1, mid + solid, c)
        // the edges get mixed
        for (let px = mid - reach; px <= mid + reach; px++) {
            if (solid > 0 && px == mid - solid + 1) px = mid + solid
            const dx = px - x
            const f = dx * dx / w2 + dy * dy / t2
            const slope = 2 * Math.sqrt(dx * dx / (w2 * w2) + dy * dy / (t2 * t2))
            const cover = slope == 0 ? 1 : 0.5 + (1 - f) / slope
            if (cover > 0) paintDot(px, py, c, cover)
        }
    }
}

/** Wavy land. y is the middle of the waves; everything below is filled in. */
function paintHills(colour: number, y: number, height: number, width: number, shift: number) {
    const c = paintColour(colour)
    const lowest = Math.ceil(y + height + 1)
    for (let x = 0; x < lcd.WIDTH; x++) {
        const angle = (x + shift) * 6.283 / width
        const top = y - height * Math.sin(angle)
        // steep land needs a softer edge
        const soft = 1 + Math.abs(height * 6.283 / width * Math.cos(angle))
        const first = Math.floor(top - soft / 2)
        const solid = Math.ceil(top + soft / 2)
        for (let py = first; py < solid; py++) paintDot(x, py, c, (py + 0.5 - top) / soft + 0.5)
        for (let py = solid; py < lowest; py++) paintDot(x, py, c, 1)
    }
    // below the waves the land goes all the way across
    for (let py = lowest; py < SCENE_BOTTOM; py++) paintRun(py, 0, lcd.WIDTH, c)
}

function paintTriangle(x: number, top: number, wide: number, bottom: number, colour: number) {
    const c = paintColour(colour)
    const slope = wide / 2 / (bottom - top)
    const soft = Math.max(1, slope)
    for (let py = Math.floor(top); py < bottom; py++) {
        const half = (py + 0.5 - top) * slope
        if (half <= 0) continue
        const left = x - half, right = x + half
        const solidFrom = Math.ceil(left + soft / 2), solidTo = Math.floor(right - soft / 2)
        if (solidTo > solidFrom) paintRun(py, solidFrom, solidTo, c)
        for (let px = Math.floor(left - soft / 2); px <= right + soft / 2; px++) {
            if (solidTo > solidFrom && px == solidFrom) px = solidTo
            const middle = px + 0.5
            const cover = Math.min((middle - left) / soft, (right - middle) / soft) + 0.5
            if (cover > 0) paintDot(px, py, c, Math.min(cover, half * 2))
        }
    }
}

function paintLine(x1: number, y1: number, x2: number, y2: number, thick: number, colour: number) {
    const c = paintColour(colour)
    const r = thick / 2
    const dx = x2 - x1, dy = y2 - y1
    const long2 = Math.max(0.01, dx * dx + dy * dy)
    for (let py = Math.floor(Math.min(y1, y2) - r - 1); py <= Math.max(y1, y2) + r + 1; py++) {
        for (let px = Math.floor(Math.min(x1, x2) - r - 1); px <= Math.max(x1, x2) + r + 1; px++) {
            // how far is this dot from the nearest part of the line?
            const along = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / long2))
            const ax = px - x1 - along * dx, ay = py - y1 - along * dy
            const away = ax * ax + ay * ay
            if (away < (r + 0.5) * (r + 0.5)) paintDot(px, py, c, r + 0.5 - Math.sqrt(away))
        }
    }
}

// ---------- Showing the picture, with the pet on top ----------

let petLook: PetLook = null         // the pet we are drawing (see pets.ts)
let petFace: Buffer = null          // the face that goes on its body
let petColours: number[] = []       // the screen's version of the pet's colours
let petLeft = 48
let petTop = 41

/** Send a box of the picture (and the pet, if it is there) to the screen. */
function sceneShow(x: number, y: number, w: number, h: number) {
    if (x < 0) { w += x; x = 0 }
    if (y < SCENE_TOP) { h += y - SCENE_TOP; y = SCENE_TOP }
    w = Math.min(w, lcd.WIDTH - x)
    h = Math.min(h, SCENE_BOTTOM - y)
    if (w <= 0 || h <= 0) return
    const line = pins.createBuffer(w * 2)
    const look = petLook
    const from = Math.max(x, petLeft), to = Math.min(x + w, petLeft + look.wide)
    for (let py = y; py < y + h; py++) {
        const row = sceneRows[py - SCENE_TOP]
        line.write(0, w == lcd.WIDTH ? row : row.slice(x * 2, w * 2))
        const v = py - petTop
        if (v >= 0 && v < look.tall) {
            const faceRow = v >= look.faceY && v < look.faceY + look.faceTall
            for (let px = from; px < to; px++) {
                const u = px - petLeft
                let spot = v * look.wide + u
                let pic = look.body
                if (faceRow && u >= look.faceX && u < look.faceX + look.faceWide) {
                    pic = petFace
                    spot = (v - look.faceY) * look.faceWide + u - look.faceX
                }
                const dot = (spot & 1) ? pic[spot >> 1] & 15 : pic[spot >> 1] >> 4
                if (dot == 0) continue                      // see-through
                const at = (px - x) * 2
                if (dot == 1) paintBlend(line, at, petColours[3], 5)        // soft edge
                else if (dot == 2) paintBlend(line, at, petColours[3], 11)
                else {
                    const c = petColours[dot]
                    line[at] = c >> 8
                    line[at + 1] = c & 255
                }
            }
        }
        lcd.drawPixels(x, py, w, 1, line)
    }
}
