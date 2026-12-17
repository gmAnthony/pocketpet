/**
 * ============================================================
 *  BRAIN GROUP  (pet logic: how the pet feels and changes)
 * ============================================================
 *
 * The Brain is the ONLY group that changes pet.hunger, pet.happiness,
 * pet.energy, pet.mood and pet.age.
 *
 * Main calls these functions. Keep their names the same!
 *   brainTick()          every 5 seconds
 *   brainFeed()          when button A is pressed
 *   brainPlay(score)     after a Fun game; score is 0..100
 *   brainNap()           when A+B are pressed
 *   brainWorkOutMood()   picks the mood word from the numbers
 */

let ticksAlive = 0

/** Every 5 seconds: the pet gets a bit hungrier, sadder and more tired. */
function brainTick() {
    ticksAlive += 1
    if (pet.mood == "asleep") {
        pet.energy = pet.limit(pet.energy + 5)
        pet.hunger = pet.limit(pet.hunger - 1)
        if (pet.energy >= 100) pet.mood = "ok"   // wakes up by itself when rested
    } else {
        pet.hunger = pet.limit(pet.hunger - 2)
        pet.happiness = pet.limit(pet.happiness - 1)
        pet.energy = pet.limit(pet.energy - 1)
    }
    // 24 ticks x 5 seconds = 2 minutes = 1 pet-day
    if (ticksAlive % 24 == 0) pet.age += 1
    brainWorkOutMood()
}

/** Button A: a snack. */
function brainFeed() {
    if (pet.mood == "asleep") pet.mood = "ok"    // food wakes it up
    pet.hunger = pet.limit(pet.hunger + 20)
    brainWorkOutMood()
}

/** After a game. A better score makes the pet happier. Playing is tiring. */
function brainPlay(score: number) {
    if (pet.mood == "asleep") pet.mood = "ok"
    pet.happiness = pet.limit(pet.happiness + 10 + Math.idiv(score, 5))
    pet.energy = pet.limit(pet.energy - 5)
    pet.hunger = pet.limit(pet.hunger - 3)
    brainWorkOutMood()
}

/** Buttons A+B: go to sleep (or wake up if already asleep). */
function brainNap() {
    if (pet.mood == "asleep") pet.mood = "ok"
    else pet.mood = "asleep"
    brainWorkOutMood()
}

/** Look at the numbers and pick ONE mood word. Order matters: first match wins. */
function brainWorkOutMood() {
    if (pet.mood == "asleep") return
    if (pet.hunger < 30) pet.mood = "hungry"
    else if (pet.energy < 25) pet.mood = "sleepy"
    else if (pet.happiness < 30) pet.mood = "sad"
    else if (pet.hunger > 60 && pet.happiness > 60) pet.mood = "happy"
    else pet.mood = "ok"
}
