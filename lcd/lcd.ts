/**
 * Pocket Pet screen driver
 * For the plug-in 1.8" 160x128 colour LCD board for micro:bit (ST7735S chip).
 *
 * Screen is used sideways (landscape): x goes 0..159 left to right,
 * y goes 0..127 top to bottom. (0, 0) is the top-left corner.
 *
 * Colours are normal web colours like 0xFF0000 (red). The driver turns them
 * into the screen's own 16-bit colour format for you.
 *
 * Nothing is buffered: every block draws straight onto the screen.
 */

//% color="#FF7A00" icon="\uf108" block="Pet Screen" weight=95
//% groups='["Draw", "Words", "Pictures", "Colours", "Setup"]'
namespace lcd {
    export const WIDTH = 160
    export const HEIGHT = 128

    // ---- Pins (defaults match the common plug-in board; see lcd/README.md) ----
    let pinCS = DigitalPin.P16
    let pinDC = DigitalPin.P12
    let pinRST = DigitalPin.P8
    let pinBL = AnalogPin.P1
    let pinSRAM = DigitalPin.P2 // the board's extra memory chip; we keep it switched off

    // Some copies of the board shift the picture by a pixel or two.
    let offsetX = 1
    let offsetY = 2
    let madctl = 0xA0 // landscape, RGB order
    let brightness = 1023
    // Anthony's boards show a photo negative without the ST7735 "invert" command,
    // so it is on by default. lcd.invertColours(false) turns it off for other boards.
    let inverted = true

    let started = false
    let chunk: Buffer = null
    let chunkColour = -1
    const CHUNK_PIXELS = 256
    let windowArgs: Buffer = null

    // ------------------------------------------------------------------
    // Low level
    // ------------------------------------------------------------------

    function command(c: number) {
        pins.digitalWritePin(pinDC, 0)
        pins.digitalWritePin(pinCS, 0)
        pins.spiWrite(c)
        pins.digitalWritePin(pinCS, 1)
    }

    function data(d: number) {
        pins.digitalWritePin(pinDC, 1)
        pins.digitalWritePin(pinCS, 0)
        pins.spiWrite(d)
        pins.digitalWritePin(pinCS, 1)
    }

    function commandWith(c: number, args: number[]) {
        command(c)
        for (let i = 0; i < args.length; i++) data(args[i])
    }

    /**
     * Pick the rectangle of pixels the next pixel data goes into.
     * This runs before every box, so it is kept short: chip-select goes low
     * once and each set of 4 numbers is sent as one buffer.
     */
    function setWindow(x0: number, y0: number, x1: number, y1: number) {
        if (!windowArgs) windowArgs = pins.createBuffer(4)
        x0 += offsetX; x1 += offsetX
        y0 += offsetY; y1 += offsetY
        pins.digitalWritePin(pinCS, 0)
        pins.digitalWritePin(pinDC, 0)
        pins.spiWrite(0x2A)
        windowArgs[0] = x0 >> 8; windowArgs[1] = x0 & 0xff
        windowArgs[2] = x1 >> 8; windowArgs[3] = x1 & 0xff
        pins.digitalWritePin(pinDC, 1)
        pins.spiTransfer(windowArgs, null)
        pins.digitalWritePin(pinDC, 0)
        pins.spiWrite(0x2B)
        windowArgs[0] = y0 >> 8; windowArgs[1] = y0 & 0xff
        windowArgs[2] = y1 >> 8; windowArgs[3] = y1 & 0xff
        pins.digitalWritePin(pinDC, 1)
        pins.spiTransfer(windowArgs, null)
        pins.digitalWritePin(pinDC, 0)
        pins.spiWrite(0x2C)
        pins.digitalWritePin(pinCS, 1)
    }

    /** Send a buffer of pixel bytes in one go (much faster than byte by byte). */
    function sendPixels(buf: Buffer) {
        pins.digitalWritePin(pinDC, 1)
        pins.digitalWritePin(pinCS, 0)
        pins.spiTransfer(buf, null)
        pins.digitalWritePin(pinCS, 1)
    }

    /** Turn 0xRRGGBB into the screen's 16-bit RGB565 colour. */
    export function to565(rgb: number): number {
        const r = (rgb >> 16) & 0xff
        const g = (rgb >> 8) & 0xff
        const b = rgb & 0xff
        return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)
    }

    function fillChunk(c565: number) {
        if (!chunk) chunk = pins.createBuffer(CHUNK_PIXELS * 2)
        if (chunkColour == c565) return
        const hi = c565 >> 8
        const lo = c565 & 0xff
        for (let i = 0; i < CHUNK_PIXELS; i++) {
            chunk[i * 2] = hi
            chunk[i * 2 + 1] = lo
        }
        chunkColour = c565
    }

    // ------------------------------------------------------------------
    // Setup
    // ------------------------------------------------------------------

    /**
     * Wake up the screen. Every drawing block calls this for you,
     * so you normally never need it.
     */
    //% blockId=pet_lcd_init block="start pet screen"
    //% group="Setup" weight=10 advanced=true
    export function init() {
        if (started) return
        started = true
        pins.spiPins(DigitalPin.P15, DigitalPin.P14, DigitalPin.P13) // MOSI, MISO, SCK
        pins.spiFormat(8, 0)
        pins.spiFrequency(8000000)
        pins.digitalWritePin(pinSRAM, 1) // keep the memory chip quiet
        pins.digitalWritePin(pinCS, 1)

        // hardware reset
        pins.digitalWritePin(pinRST, 1)
        basic.pause(5)
        pins.digitalWritePin(pinRST, 0)
        basic.pause(20)
        pins.digitalWritePin(pinRST, 1)
        basic.pause(120)

        command(0x01) // software reset
        basic.pause(150)
        command(0x11) // sleep out
        basic.pause(120)

        // Frame rate + power + gamma: same values as the board maker's demo
        commandWith(0xB1, [0x01, 0x2C, 0x2D])
        commandWith(0xB2, [0x01, 0x2C, 0x2D])
        commandWith(0xB3, [0x01, 0x2C, 0x2D, 0x01, 0x2C, 0x2D])
        commandWith(0xB4, [0x07])
        commandWith(0xC0, [0xA2, 0x02, 0x84])
        commandWith(0xC1, [0xC5])
        commandWith(0xC2, [0x0A, 0x00])
        commandWith(0xC3, [0x8A, 0x2A])
        commandWith(0xC4, [0x8A, 0xEE])
        commandWith(0xC5, [0x0E])
        commandWith(0xE0, [0x0f, 0x1a, 0x0f, 0x18, 0x2f, 0x28, 0x20, 0x22,
            0x1f, 0x1b, 0x23, 0x37, 0x00, 0x07, 0x02, 0x10])
        commandWith(0xE1, [0x0f, 0x1b, 0x0f, 0x17, 0x33, 0x2c, 0x29, 0x2e,
            0x30, 0x30, 0x39, 0x3f, 0x00, 0x07, 0x03, 0x10])
        commandWith(0x3A, [0x05])   // 16-bit colour
        commandWith(0x36, [madctl]) // rotation + colour order
        command(inverted ? 0x21 : 0x20) // colour invert on/off (see invertColours)

        clearScreenRaw(0)
        command(0x29) // display on
        pins.analogWritePin(pinBL, brightness)
    }

    function clearScreenRaw(c565: number) {
        setWindow(0, 0, WIDTH - 1, HEIGHT - 1)
        fillChunk(c565)
        let n = WIDTH * HEIGHT
        while (n >= CHUNK_PIXELS) {
            sendPixels(chunk)
            n -= CHUNK_PIXELS
        }
        if (n > 0) sendPixels(chunk.slice(0, n * 2))
    }

    /**
     * Change which micro:bit pins the screen uses. Only needed if the screen
     * stays blank. Put this block at the very top of "on start".
     */
    //% blockId=pet_lcd_set_pins block="screen pins CS %cs DC %dc reset %rst backlight %bl"
    //% cs.defl=DigitalPin.P16 dc.defl=DigitalPin.P12 rst.defl=DigitalPin.P8 bl.defl=AnalogPin.P1
    //% group="Setup" weight=9 advanced=true
    export function setPins(cs: DigitalPin, dc: DigitalPin, rst: DigitalPin, bl: AnalogPin) {
        pinCS = cs; pinDC = dc; pinRST = rst; pinBL = bl
        started = false
    }

    /**
     * Nudge the picture if there is a line of rubbish pixels along one edge.
     */
    //% blockId=pet_lcd_offset block="screen offset x %x y %y"
    //% x.defl=1 y.defl=2
    //% group="Setup" weight=8 advanced=true
    export function setOffset(x: number, y: number) {
        offsetX = x; offsetY = y
    }

    /**
     * Use this if red things look blue and blue things look red.
     */
    //% blockId=pet_lcd_swap_rb block="swap red and blue %on"
    //% on.shadow=toggleOnOff
    //% group="Setup" weight=7 advanced=true
    export function swapRedBlue(on: boolean) {
        madctl = on ? (madctl | 0x08) : (madctl & ~0x08)
        if (started) commandWith(0x36, [madctl])
    }

    /**
     * Use this if colours look like a photo negative (white shows as black,
     * orange shows as blue). Anthony's boards need it on, which is the default.
     */
    //% blockId=pet_lcd_invert block="invert colours %on"
    //% on.shadow=toggleOnOff
    //% group="Setup" weight=7 advanced=true
    export function invertColours(on: boolean) {
        inverted = on
        if (started) command(on ? 0x21 : 0x20)
    }

    /**
     * Turn the picture upside down (if the board is mounted the other way up).
     */
    //% blockId=pet_lcd_flip block="flip screen upside down %on"
    //% on.shadow=toggleOnOff
    //% group="Setup" weight=6 advanced=true
    export function flip(on: boolean) {
        // landscape = MY|MV (0xA0); upside-down landscape = MX|MV (0x60). Keep the red/blue bit.
        madctl = (on ? 0x60 : 0xA0) | (madctl & 0x08)
        if (started) commandWith(0x36, [madctl])
    }

    /**
     * Set how bright the screen light is, from 0 (off) to 100 (brightest).
     */
    //% blockId=pet_lcd_brightness block="set screen brightness to %level"
    //% level.min=0 level.max=100 level.defl=100
    //% group="Setup" weight=5
    export function setBrightness(level: number) {
        level = Math.max(0, Math.min(100, level))
        brightness = Math.idiv(level * 1023, 100)
        if (started) pins.analogWritePin(pinBL, brightness)
    }

    // ------------------------------------------------------------------
    // Colours
    // ------------------------------------------------------------------

    /**
     * Mix your own colour from red, green and blue (each 0 to 255).
     */
    //% blockId=pet_lcd_rgb block="red %r green %g blue %b"
    //% r.min=0 r.max=255 g.min=0 g.max=255 b.min=0 b.max=255
    //% group="Colours" weight=10
    export function rgb(r: number, g: number, b: number): number {
        return ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)
    }

    /**
     * Pick a colour.
     */
    //% blockId=pet_lcd_colour block="%colour"
    //% colour.shadow="colorNumberPicker"
    //% group="Colours" weight=9
    export function colour(colour: number): number {
        return colour
    }

    // ------------------------------------------------------------------
    // Drawing
    // ------------------------------------------------------------------

    /**
     * Paint the whole screen one colour.
     */
    //% blockId=pet_lcd_fill block="fill screen with %colour"
    //% colour.shadow="colorNumberPicker" colour.defl=0x000000
    //% group="Draw" weight=100
    export function fillScreen(colour: number) {
        init()
        clearScreenRaw(to565(colour))
    }

    /**
     * Draw a filled box. x, y is the top-left corner.
     */
    //% blockId=pet_lcd_rect block="draw box x %x y %y width %w height %h colour %colour"
    //% x.defl=10 y.defl=10 w.defl=40 h.defl=30
    //% colour.shadow="colorNumberPicker" colour.defl=0xff0000
    //% group="Draw" weight=90
    //% inlineInputMode=inline
    export function drawRect(x: number, y: number, w: number, h: number, colour: number) {
        fillRect565(x, y, w, h, to565(colour))
    }

    /** Same as drawRect but takes a ready-made 565 colour. */
    function fillRect565(x: number, y: number, w: number, h: number, c565: number) {
        x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h)
        // clip to the screen
        if (x < 0) { w += x; x = 0 }
        if (y < 0) { h += y; y = 0 }
        if (x + w > WIDTH) w = WIDTH - x
        if (y + h > HEIGHT) h = HEIGHT - y
        if (w <= 0 || h <= 0) return
        init()
        setWindow(x, y, x + w - 1, y + h - 1)
        fillChunk(c565)
        let n = w * h
        while (n >= CHUNK_PIXELS) {
            sendPixels(chunk)
            n -= CHUNK_PIXELS
        }
        if (n > 0) sendPixels(chunk.slice(0, n * 2))
    }

    /**
     * Draw just the outline of a box.
     */
    //% blockId=pet_lcd_outline block="draw outline x %x y %y width %w height %h colour %colour"
    //% x.defl=10 y.defl=10 w.defl=40 h.defl=30
    //% colour.shadow="colorNumberPicker" colour.defl=0xffffff
    //% group="Draw" weight=85
    //% inlineInputMode=inline
    export function drawOutline(x: number, y: number, w: number, h: number, colour: number) {
        const c = to565(colour)
        fillRect565(x, y, w, 1, c)
        fillRect565(x, y + h - 1, w, 1, c)
        fillRect565(x, y, 1, h, c)
        fillRect565(x + w - 1, y, 1, h, c)
    }

    /**
     * Colour in one single dot (pixel).
     */
    //% blockId=pet_lcd_pixel block="draw pixel x %x y %y colour %colour"
    //% colour.shadow="colorNumberPicker" colour.defl=0xffffff
    //% group="Draw" weight=80
    export function drawPixel(x: number, y: number, colour: number) {
        fillRect565(x, y, 1, 1, to565(colour))
    }

    /**
     * Draw a straight line between two points.
     */
    //% blockId=pet_lcd_line block="draw line from x %x0 y %y0 to x %x1 y %y1 colour %colour"
    //% colour.shadow="colorNumberPicker" colour.defl=0xffffff
    //% group="Draw" weight=75
    //% inlineInputMode=inline
    export function drawLine(x0: number, y0: number, x1: number, y1: number, colour: number) {
        const c = to565(colour)
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1)
        if (y0 == y1) { fillRect565(Math.min(x0, x1), y0, Math.abs(x1 - x0) + 1, 1, c); return }
        if (x0 == x1) { fillRect565(x0, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1, c); return }
        const dx = Math.abs(x1 - x0)
        const dy = -Math.abs(y1 - y0)
        const sx = x0 < x1 ? 1 : -1
        const sy = y0 < y1 ? 1 : -1
        let err = dx + dy
        while (true) {
            fillRect565(x0, y0, 1, 1, c)
            if (x0 == x1 && y0 == y1) break
            const e2 = 2 * err
            if (e2 >= dy) { err += dy; x0 += sx }
            if (e2 <= dx) { err += dx; y0 += sy }
        }
    }

    /**
     * Draw a filled circle. x, y is the middle.
     */
    //% blockId=pet_lcd_circle block="draw circle x %x y %y radius %r colour %colour"
    //% x.defl=80 y.defl=64 r.defl=20
    //% colour.shadow="colorNumberPicker" colour.defl=0xffff00
    //% group="Draw" weight=70
    export function drawCircle(x: number, y: number, r: number, colour: number) {
        const c = to565(colour)
        x = Math.round(x); y = Math.round(y); r = Math.round(r)
        for (let dy = -r; dy <= r; dy++) {
            const dx = Math.round(Math.sqrt(r * r - dy * dy))
            fillRect565(x - dx, y + dy, dx * 2 + 1, 1, c)
        }
    }

    // ------------------------------------------------------------------
    // Words
    // ------------------------------------------------------------------

    /**
     * Write words on the screen. Each letter is 7 wide and 12 tall
     * (times the size). If you give a background colour, the old
     * words underneath get rubbed out first.
     */
    //% blockId=pet_lcd_text block="write %text at x %x y %y colour %colour||background %background size %size"
    //% text.defl="Hello!"
    //% colour.shadow="colorNumberPicker" colour.defl=0xffffff
    //% background.shadow="colorNumberPicker"
    //% size.min=1 size.max=4 size.defl=1
    //% group="Words" weight=60
    //% inlineInputMode=inline expandableArgumentMode="toggle"
    export function drawText(text: string, x: number, y: number, colour: number, background?: number, size: number = 1) {
        // MakeCode only allows plain numbers as defaults, so "no background" is
        // undefined (left out) or any negative number such as -1.
        init()
        size = Math.max(1, Math.round(size))
        const fg = to565(colour)
        const opaque = background !== undefined && background !== null && background >= 0
        const bg = opaque ? to565(background) : 0
        let cx = Math.round(x)
        const cy = Math.round(y)
        for (let i = 0; i < text.length; i++) {
            let code = text.charCodeAt(i)
            if (code < 32 || code > 126) code = 63 // '?'
            if (opaque) drawCharOpaque(code, cx, cy, fg, bg, size)
            else drawCharClear(code, cx, cy, fg, size)
            cx += FONT_W * size
        }
    }

    /** How many pixels wide some words will be. Handy for centring. */
    //% blockId=pet_lcd_text_width block="width of words %text||size %size"
    //% size.defl=1
    //% group="Words" weight=50
    export function textWidth(text: string, size: number = 1): number {
        return text.length * FONT_W * Math.max(1, size)
    }

    function drawCharClear(code: number, x: number, y: number, fg: number, size: number) {
        const base = (code - 32) * FONT_H
        for (let row = 0; row < FONT_H; row++) {
            const bits = FONT[base + row]
            if (!bits) continue
            // draw runs of lit pixels as single boxes
            let col = 0
            while (col < FONT_W) {
                if (bits & (0x80 >> col)) {
                    let end = col
                    while (end + 1 < FONT_W && (bits & (0x80 >> (end + 1)))) end++
                    fillRect565(x + col * size, y + row * size, (end - col + 1) * size, size, fg)
                    col = end + 1
                } else col++
            }
        }
    }

    function drawCharOpaque(code: number, x: number, y: number, fg: number, bg: number, size: number) {
        const w = FONT_W * size
        const h = FONT_H * size
        // fully on screen? then send the whole letter in one go
        if (x < 0 || y < 0 || x + w > WIDTH || y + h > HEIGHT) {
            fillRect565(x, y, w, h, bg)
            drawCharClear(code, x, y, fg, size)
            return
        }
        const base = (code - 32) * FONT_H
        const buf = pins.createBuffer(w * h * 2)
        const fh = fg >> 8, fl = fg & 0xff, bh = bg >> 8, bl = bg & 0xff
        let p = 0
        for (let row = 0; row < h; row++) {
            const bits = FONT[base + Math.idiv(row, size)]
            for (let col = 0; col < w; col++) {
                if (bits & (0x80 >> Math.idiv(col, size))) { buf[p++] = fh; buf[p++] = fl }
                else { buf[p++] = bh; buf[p++] = bl }
            }
        }
        setWindow(x, y, x + w - 1, y + h - 1)
        sendPixels(buf)
    }

    // ------------------------------------------------------------------
    // Pictures (sprites)
    // ------------------------------------------------------------------

    /**
     * Turn a picture letter into a colour. "." means see-through (returns -1).
     */
    export function paletteColour(ch: string): number {
        switch (ch) {
            case "k": return 0x000000 // blacK
            case "w": return 0xFFFFFF // White
            case "r": return 0xFF2020 // Red
            case "o": return 0xFF8C00 // Orange
            case "y": return 0xFFE000 // Yellow
            case "g": return 0x30C030 // Green
            case "l": return 0x90EE60 // Lime (light green)
            case "b": return 0x2060FF // Blue
            case "c": return 0x40E0FF // Cyan (light blue)
            case "p": return 0xA040E0 // Purple
            case "i": return 0xFF80C0 // pInk
            case "n": return 0x8B5A2B // browN
            case "a": return 0x808080 // grAy
            case "s": return 0xFFD0A0 // Skin / peach
            default: return -1        // "." or anything else = see-through
        }
    }

    /**
     * Draw a little picture made of letters, one row per line.
     * Letters: k black, w white, r red, o orange, y yellow, g green,
     * l lime, b blue, c cyan, p purple, i pink, n brown, a gray, s peach,
     * and . for see-through.
     * Size makes each letter a bigger square (size 4 = 4x4 pixels).
     */
    //% blockId=pet_lcd_sprite block="draw picture %art at x %x y %y||size %size"
    //% art.defl=".y.y. yyyyy y.y.y yyyyy .y.y."
    //% size.min=1 size.max=8 size.defl=4
    //% group="Pictures" weight=40
    //% inlineInputMode=inline
    export function drawSprite(art: string, x: number, y: number, size: number = 4) {
        init()
        size = Math.max(1, Math.round(size))
        let row = 0
        let col = 0
        let runStart = -1
        let runChar = ""
        // Walk through the picture. New line or space = next row.
        // Same letters next to each other are drawn as one box (faster).
        for (let i = 0; i <= art.length; i++) {
            const ch = i < art.length ? art.charAt(i) : "\n"
            const rowBreak = ch == "\n" || ch == " " || ch == "\r" || ch == "\t" || ch == "|"
            if (runStart >= 0 && (rowBreak || ch != runChar)) {
                const c = paletteColour(runChar)
                if (c >= 0) fillRect565(x + runStart * size, y + row * size, (col - runStart) * size, size, to565(c))
                runStart = -1
            }
            if (rowBreak) {
                if (col > 0) row++
                col = 0
                continue
            }
            if (runStart < 0) { runStart = col; runChar = ch }
            col++
        }
    }

    /**
     * Draw a picture stored as packed 4-bit colour numbers (two pixels per
     * byte, high half first, rows of imgWidth pixels). 0 = see-through, which
     * is filled with the background colour; 1, 2, 3 ... pick palette[0], [1], [2] ...
     * Only rows rowFrom..rowTo-1 and columns colFrom..colTo-1 are drawn.
     * The whole box goes to the screen in one go, so this is much faster
     * than drawing lots of little boxes.
     */
    export function drawPackedPicture(img: Buffer, imgWidth: number, x: number, y: number, scale: number,
        rowFrom: number, rowTo: number, colFrom: number, colTo: number,
        palette: number[], background: number) {
        init()
        scale = Math.max(1, Math.round(scale))
        x = Math.round(x); y = Math.round(y)
        const cols = colTo - colFrom
        const rows = rowTo - rowFrom
        if (cols <= 0 || rows <= 0) return
        // colour number -> two bytes for the screen
        const hi: number[] = [], lo: number[] = []
        const bg = to565(background)
        hi.push(bg >> 8); lo.push(bg & 0xff)
        for (let i = 0; i < palette.length; i++) {
            const c = to565(palette[i])
            hi.push(c >> 8); lo.push(c & 0xff)
        }
        const w = cols * scale
        const h = rows * scale
        if (x < 0 || y < 0 || x + w > WIDTH || y + h > HEIGHT) {
            // partly off the screen: slower box-by-box drawing, which clips
            for (let r = rowFrom; r < rowTo; r++) {
                for (let c = colFrom; c < colTo; c++) {
                    const p = r * imgWidth + c
                    const b = img[p >> 1]
                    let v = (p & 1) ? (b & 0x0F) : (b >> 4)
                    if (v >= hi.length) v = 0
                    fillRect565(x + (c - colFrom) * scale, y + (r - rowFrom) * scale, scale, scale, (hi[v] << 8) | lo[v])
                }
            }
            return
        }
        const line = pins.createBuffer(w * 2)
        setWindow(x, y, x + w - 1, y + h - 1)
        for (let r = rowFrom; r < rowTo; r++) {
            let k = 0
            let p = r * imgWidth + colFrom
            for (let c = 0; c < cols; c++) {
                const b = img[p >> 1]
                let v = (p & 1) ? (b & 0x0F) : (b >> 4)
                if (v >= hi.length) v = 0
                const vh = hi[v], vl = lo[v]
                for (let s2 = 0; s2 < scale; s2++) {
                    line[k++] = vh
                    line[k++] = vl
                }
                p++
            }
            for (let s2 = 0; s2 < scale; s2++) sendPixels(line)
        }
    }

    /**
     * Send ready-made pixels straight to a box on the screen. Each pixel is two
     * bytes in the screen's own colour format (see to565), high byte first, row
     * by row. The box must fit on the screen. This is the fastest way to draw.
     */
    export function drawPixels(x: number, y: number, w: number, h: number, pixels: Buffer) {
        if (w <= 0 || h <= 0 || x < 0 || y < 0 || x + w > WIDTH || y + h > HEIGHT) return
        init()
        setWindow(x, y, x + w - 1, y + h - 1)
        sendPixels(pixels)
    }
}
