# pocketpet-lcd: Pet Screen blocks for micro:bit V2

A MakeCode extension for the plug-in **1.8" 160×128 colour LCD board for micro:bit**
(ST7735S chip, sold on eBay as "For Micro:bit Expansion Board 1.8 Colorful LCD").
It adds a **Pet Screen** category with simple blocks:

| Block | JavaScript |
|---|---|
| fill screen with colour | `lcd.fillScreen(0x000000)` |
| draw box x y width height colour | `lcd.drawRect(x, y, w, h, 0xFF0000)` |
| draw outline | `lcd.drawOutline(x, y, w, h, colour)` |
| draw pixel | `lcd.drawPixel(x, y, colour)` |
| draw line | `lcd.drawLine(x0, y0, x1, y1, colour)` |
| draw circle | `lcd.drawCircle(x, y, r, colour)` |
| write text (optional background, size 1–4) | `lcd.drawText("Hi", x, y, colour, background, size)` |
| draw picture (sprite from letters) | `lcd.drawSprite(art, x, y, size)` |
| set screen brightness 0–100 | `lcd.setBrightness(100)` |

Screen is landscape: x 0–159 left→right, y 0–127 top→bottom. Colours are
`0xRRGGBB`. Text is 7×12 pixels per letter at size 1.

Sprite letters: k black, w white, r red, o orange, y yellow, g green, l lime,
b blue, c cyan, p purple, i pink, n brown, a gray, s peach, `.` see-through.
Rows are separated by new lines (or spaces).

## Add it to a project

MakeCode → **Extensions** → paste `https://github.com/gmAnthony/pocketpet/lcd`.

## Pins this driver assumes

These match the published pinout of the Waveshare "1.8inch LCD for micro:bit",
which is what these eBay boards are (or copy).

| Signal | micro:bit pin |
|---|---|
| SPI clock (SCK) | P13 |
| SPI data out (MOSI) | P15 |
| SPI data in (MISO) | P14 |
| LCD chip select (CS) | P16 |
| LCD data/command (DC) | P12 |
| LCD reset (RST) | P8 |
| Backlight (BL, PWM) | P1 |
| Board's SRAM chip select | P2 (held high so the memory chip stays quiet) |

Those pins are busy, so **don't use P1, P2, P8, P12–P16 for anything else**.
Buttons A/B, the LED lights, speaker, microphone, accelerometer and touch logo all
still work.

## If the screen shows nothing (or looks wrong)

1. **Is the backlight on?** (Screen glows grey/white in a dark room.)
   - *No glow:* the backlight pin is probably not P1. Look at the board's printed
     labels for "BL" or "LED", then put this at the very top of `on start`:
     `lcd.setPins(DigitalPin.P16, DigitalPin.P12, DigitalPin.P8, AnalogPin.P1)`
     with the right pins swapped in (order: CS, DC, RST, backlight).
   - *Glow but no picture:* CS, DC or RST is probably different. Same fix,
     using the board's labels. Also check the micro:bit is pushed all the way in.
2. **A line of random coloured dots along one edge:** change the offset,
   e.g. `lcd.setOffset(0, 0)` (default is x 1, y 2).
3. **Red and blue are swapped:** `lcd.swapRedBlue(true)`.
4. **Upside down:** `lcd.flip(true)`. (The Pocket Pet project already does
   this so the buttons sit below the screen. If flipping adds a line of random
   dots on one edge, adjust `lcd.setOffset`.)
5. **Colours look like a photo negative** (white shows black, orange shows blue):
   `lcd.invertColours(false)` or `lcd.invertColours(true)`. Invert is **on** by
   default because Anthony's boards need it.

All the setup blocks are under **Pet Screen → more**.

## Notes

- No frame buffer (the full screen would need 40 KB of RAM). Every block draws
  straight to the screen, sending pixels in 512-byte chunks over 8 MHz SPI.
- The board's 23LC1024 SRAM chip isn't used.
- Font: 7×12 "Font12" from STMicroelectronics (BSD-3-Clause), via Waveshare's
  MIT-licensed PXT-WSLCD1in8 extension. Init values follow Waveshare's demo.

## Changing this driver

The Pocket Pet project (`../pxt.json`) pins this driver to an exact commit
(`github:gmAnthony/pocketpet/lcd#<commit>`). Without the pin, MakeCode can keep
using an old cached copy. After a driver change is merged, update that commit id.
