// Quick screen test: you should see colour bars, words, a box outline and a smiley.
// lcd.flip(true)   // un-comment to hold the board with the buttons below the screen
lcd.fillScreen(0x000040)
lcd.drawRect(0, 0, 40, 20, 0xFF0000)
lcd.drawRect(40, 0, 40, 20, 0x00FF00)
lcd.drawRect(80, 0, 40, 20, 0x0000FF)
lcd.drawRect(120, 0, 40, 20, 0xFFFFFF)
lcd.drawText("Red Green Blue White", 2, 24, 0xFFFF00)
lcd.drawText("Hi!", 4, 44, 0xFFFFFF, 0xFF00FF, 2)
lcd.drawOutline(0, 0, 160, 128, 0xFFFFFF)
lcd.drawLine(0, 127, 159, 70, 0x00FFFF)
lcd.drawCircle(130, 80, 15, 0xFFA500)
lcd.drawSprite(`
    .yyyy.
    ykyyky
    yyyyyy
    ykyyky
    yykkyy
    .yyyy.
`, 60, 60, 5)
