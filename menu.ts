/**
 * ============================================================
 *  MENU  (the two rows of round buttons, for the Looks group)
 * ============================================================
 *
 * The left micro:bit button (B) moves to the next picture.
 * The right button (A) picks it.
 *
 * Each picture has a "does" word. looksChoose() in looks.ts looks at that
 * word to decide what happens.
 */

interface MenuButton {
    name: string            // the word that pops up
    does: string            // what happens when you pick it
    icon: Buffer            // the little picture (just below)
    colour: number          // the colour of the lines
}

const MENU_BAR = 0x203060
const MENU_CIRCLE = 0xF0F0F0
const MENU_PICKED = 0xFFD840        // the circle you are on
const MENU_ALARM = 0xFF7070         // the paw turns red when a meter is low

const ICON_STATS = hex`
0000002333320000000000234444443200000003444444444430000034449b65aa544300024448ffcbffa44420034448
ffdbffa44430244664ab65bb567442348ff74444446ffa4334bffa4455448ffd43346dc58effe84bd743344447ffffff
74444324444cffffffc4444203444bffffffb44430024446effffe6444200034446bddb6444300000344444444443000
000023444444320000000000233332000000
`
const ICON_FOOD = hex`
00000023333200000000002344444432000000034444664444300000344448ff844443000244444affa4444420034444
46dd644444302444444448bb4444423444447befffd5444334448bbbbbbbbb54433446999999999964433448ffffffff
ff84432445666666666654420348eeeeeeeeee84300248dddddddddd8420003444444444444300000344444444443000
000023444444320000000000233332000000
`
const ICON_SLEEP = hex`
0000002333320000000000234444443200000003444444444430000034444444446ffe100244444444444af720034444
444bbbcfb430247eeeeeaeefeff742346bbcfd44de65544334444cf64bf74444433444af848feb6444433447fb45deee
644443245ed544444444444203cfeddb444444443003ccccca4444444420003444444444444300000344444444443000
000023444444320000000000233332000000
`
const ICON_GAMES = hex`
0000002333320000000000234444443200000003444444444430000034587ab84444430002448fefffb545642003448f
efffffde543024448feffffff7444234448feffffff7444334448feffffffe544334448fa647cfff944334448f544447
87444324448f54444444444203448f54444444443002448f54444444442000348f544444444300000345444444443000
000023444444320000000000233332000000
`
const ICON_HEALING = hex`
0000002333320000000000234444443200000003444abba44430000034444dffd44443000244444acca4444420034444
6abba6444430244445effffe544442344449ffffff94444334444bffccffb4444334444bff55ffb4444334444bc5445c
b4444324444bc8448cb4444203444bff55ffb4443002444bffccffb4442000344bffffffb44300000347999999743000
000023444444320000000000233332000000
`
const ICON_LIGHTS = hex`
00000023333200000000002344554432000000034444bb44443000003744448844447300024ec54455445ce4200345b4
5cffc54b5430244444cffffc444442344445ffffff54444336ff46ffffff64ff63357744dffffd4477533444446effe6
4444432444444bffb444444203444448bb8444443002444447cc7444442000344449ee94444300000344444444443000
000023444444320000000000233332000000
`
const ICON_WORLD = hex`
00000023333200000000002358944432000000034afff8444430000035dffffd44444300024cffffc544444420038fff
fc44447bb43024dffffe444bfff94236fffffd546ffffe4335fffc74447effff6334dffc444445cfff73348fff644444
dfff73244cfe64444afffd520345c6444448ffe630024444446944bf84200034444aff4448430000034447ff74443000
000023449854320000000000233332000000
`
const ICON_SHOP = hex`
00000023333200000000002344444432000000034444bb4444300000344444cc444443000244449effea544420034448
fdddcf84443024444bf4cc4744444234444afacc44444443344444bffe7444444334444447effc54444334444444ccaf
b4444324444464cc4dd4444203444bfbddcf944430024446cffffa44442000344445dd5444430000034444bb44443000
000023444444320000000000233332000000
`
const ICON_LEDS = hex`
0000133331000000134444443100013444444443100349c5555c9430144cf6886fc44134456444465443345c74aa47c5
43348fb4fe4bf8433447546645744314444488444441034444ff44443001344488444310001344444431000000133331
0000
`
const ICON_AVATAR = hex`
0000133331000000134444443100013444444443100345c9559c5430149effffffe94138ffffffffff8334dffffffffd
433468dffffd86433444dffffd44431444dffffd44410344dffffd443001348999984310001344444431000000133331
0000
`
const ICON_EMPTY = hex`
000013333100000013444444310001344444444310034444444444301444444444444134444444444443344444444444
433444444444444334444444444443144444444444410344444444443001344444444310001344444431000000133331
0000
`

const MENU_TOP: MenuButton[] = [
    { name: "Stats", does: "stats", icon: ICON_STATS, colour: 0x7A4A20 },
    { name: "Food", does: "feed", icon: ICON_FOOD, colour: 0xD03870 },
    { name: "Sleep", does: "nap", icon: ICON_SLEEP, colour: 0x3040B0 },
    { name: "Games", does: "play", icon: ICON_GAMES, colour: 0xD02020 },
    { name: "Healing", does: "soon", icon: ICON_HEALING, colour: 0x108060 },
    { name: "Lights", does: "lights", icon: ICON_LIGHTS, colour: 0xB06000 },
    { name: "World", does: "world", icon: ICON_WORLD, colour: 0x1868C0 },
    { name: "Shop", does: "soon", icon: ICON_SHOP, colour: 0x187818 }
]

const MENU_BOTTOM: MenuButton[] = [
    { name: "LED lights", does: "leds", icon: ICON_LEDS, colour: 0xC02020 },
    { name: "Avatar", does: "pets", icon: ICON_AVATAR, colour: 0x7030A0 }
]
const MENU_BOTTOM_CIRCLES = 11      // the ones without a button yet are empty

let menuAt = 1                      // which button we are on (1 = Food)

function menuButton(which: number): MenuButton {
    return which < MENU_TOP.length ? MENU_TOP[which] : MENU_BOTTOM[which - MENU_TOP.length]
}

/** The 15 shades that go from the bar, to the circle, to the lines. */
function menuShades(circle: number, lines: number): number[] {
    const shades: number[] = []
    for (let i = 1; i <= 3; i++) shades.push(paintMix(MENU_BAR, circle, i / 4))
    for (let i = 0; i <= 11; i++) shades.push(paintMix(circle, lines, i / 11))
    return shades
}

function menuDrawButton(which: number) {
    const button = menuButton(which)
    let circle = MENU_CIRCLE
    if (button.does == "stats" && Math.min(pet.hunger, Math.min(pet.happiness, pet.energy)) < 30) circle = MENU_ALARM
    if (which == menuAt) circle = MENU_PICKED
    const shades = menuShades(circle, button.colour)
    if (which < MENU_TOP.length) {
        lcd.drawPackedPicture(button.icon, 18, 1 + which * 20, 1, 1, 0, 18, 0, 18, shades, MENU_BAR)
    } else {
        menuDrawBottom(button.icon, which - MENU_TOP.length, shades)
    }
}

function menuDrawBottom(icon: Buffer, spot: number, shades: number[]) {
    lcd.drawPackedPicture(icon, 14, 4 + Math.idiv(spot * 138, 10), 113, 1, 0, 14, 0, 14, shades, MENU_BAR)
}

function menuDraw() {
    lcd.drawRect(0, 0, 160, 20, MENU_BAR)
    lcd.drawRect(0, 112, 160, 16, MENU_BAR)
    for (let i = 0; i < MENU_TOP.length + MENU_BOTTOM.length; i++) menuDrawButton(i)
    const plain = menuShades(0x6878A0, 0)
    for (let i = MENU_BOTTOM.length; i < MENU_BOTTOM_CIRCLES; i++) menuDrawBottom(ICON_EMPTY, i, plain)
}

/** Move to the next button. After the last one, go back to the first. */
function menuNext() {
    const old = menuAt
    menuAt = (menuAt + 1) % (MENU_TOP.length + MENU_BOTTOM.length)
    menuDrawButton(old)
    menuDrawButton(menuAt)
}

// ---------- Patterns for the micro:bit's own 25 red lights ----------
// Draw your own! # is on and . is off.
const LED_PATTERNS = [
    "..... ..... ..... ..... .....",       // all off
    ".#.#. ##### ##### .###. ..#..",       // heart
    ".#.#. .#.#. ..... #...# .###.",       // smile
    "..#.. .###. ##### .###. ..#..",       // diamond
    "#.#.# .#.#. #.#.# .#.#. #.#.#"        // checkers
]
let ledPattern = 0

function ledsNext() {
    ledPattern = (ledPattern + 1) % LED_PATTERNS.length
    const picture = LED_PATTERNS[ledPattern]
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
            // the micro:bit is upside down, so turn the picture around
            if (picture.charAt(y * 6 + x) == "#") led.plot(4 - x, 4 - y)
            else led.unplot(4 - x, 4 - y)
        }
    }
}
