/**
 * ============================================================
 *  THE SHARED PET  (everyone reads this, nobody renames it!)
 * ============================================================
 *
 * These are the pet's numbers. All three groups use them.
 * Every meter goes from 0 to 100, and 100 is always GOOD:
 *
 *   pet.hunger     100 = full tummy,   0 = starving
 *   pet.happiness  100 = super happy,  0 = very sad
 *   pet.energy     100 = wide awake,   0 = worn out
 *   pet.mood       a word: "happy", "ok", "hungry", "sad", "sleepy" or "asleep"
 *   pet.age        how many pet-days old (goes up by 1 every 2 minutes)
 *   pet.name       the pet's name
 *
 * Only the Brain group changes these numbers.
 * Looks reads them to draw. Fun reads them and gives Brain a score.
 */
namespace pet {
    export let name = "Pip"
    export let hunger = 80
    export let happiness = 80
    export let energy = 80
    export let mood = "happy"
    export let age = 0

    /** Keep a meter between 0 and 100. */
    export function limit(value: number): number {
        return Math.max(0, Math.min(100, value))
    }
}
