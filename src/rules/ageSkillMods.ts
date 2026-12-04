import type { RaceKey } from "@/types";

export interface AgeSkillBand {
  min: number;
  max: number;
  mods: Record<RaceKey, number>;
}

export const AGE_SKILL_BANDS: AgeSkillBand[] = [
  { min: 16, max: 20, mods: { człowiek: 0, elf: 0, krasnolud: 0, halfling: 0 } },
  { min: 21, max: 30, mods: { człowiek: 1, elf: 0, krasnolud: 0, halfling: 0 } },
  { min: 31, max: 40, mods: { człowiek: 2, elf: 0, krasnolud: 0, halfling: 1 } },
  { min: 41, max: 50, mods: { człowiek: 1, elf: 1, krasnolud: 1, halfling: 1 } },
  { min: 51, max: 60, mods: { człowiek: 0, elf: 1, krasnolud: 1, halfling: 1 } },
  { min: 61, max: 70, mods: { człowiek: -1, elf: 1, krasnolud: 1, halfling: 1 } },
  { min: 71, max: 80, mods: { człowiek: -2, elf: 1, krasnolud: 2, halfling: 0 } },
  { min: 81, max: 90, mods: { człowiek: 0, elf: 1, krasnolud: 2, halfling: 0 } },
  { min: 91, max: 100, mods: { człowiek: 0, elf: 2, krasnolud: 2, halfling: 0 } },
  { min: 101, max: 110, mods: { człowiek: 0, elf: 2, krasnolud: 1, halfling: -1 } },
  { min: 111, max: 120, mods: { człowiek: 0, elf: 2, krasnolud: 1, halfling: -1 } },
  { min: 121, max: 130, mods: { człowiek: 0, elf: 2, krasnolud: 1, halfling: -2 } },
  { min: 131, max: 140, mods: { człowiek: 0, elf: 2, krasnolud: 0, halfling: -2 } },
  { min: 141, max: 150, mods: { człowiek: 0, elf: 3, krasnolud: 0, halfling: 0 } },
  { min: 151, max: 160, mods: { człowiek: 0, elf: 3, krasnolud: 0, halfling: 0 } },
  { min: 161, max: 170, mods: { człowiek: 0, elf: 3, krasnolud: 0, halfling: 0 } },
  { min: 171, max: 180, mods: { człowiek: 0, elf: 3, krasnolud: -1, halfling: 0 } },
  { min: 181, max: 190, mods: { człowiek: 0, elf: 3, krasnolud: -1, halfling: 0 } },
  { min: 191, max: 200, mods: { człowiek: 0, elf: 2, krasnolud: -2, halfling: 0 } },
  { min: 201, max: 210, mods: { człowiek: 0, elf: 1, krasnolud: 0, halfling: 0 } },
];

/** Returns the starting-skill-count modifier; ages beyond a race's last band intentionally use 0. */
export function getAgeSkillMod(race: RaceKey, age: number): number {
  return AGE_SKILL_BANDS.find((band) => age >= band.min && age <= band.max)
    ?.mods[race] ?? 0;
}
