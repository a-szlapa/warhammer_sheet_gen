import { describe, expect, it } from "vitest";
import { getAgeSkillMod } from "./ageSkillMods";

describe("getAgeSkillMod", () => {
  it("uses inclusive modifiers on both sides of every band boundary for every race", () => {
    const bands = [
      [16, 20, 0, 0, 0, 0],
      [21, 30, 1, 0, 0, 0],
      [31, 40, 2, 0, 0, 1],
      [41, 50, 1, 1, 1, 1],
      [51, 60, 0, 1, 1, 1],
      [61, 70, -1, 1, 1, 1],
      [71, 80, -2, 1, 2, 0],
      [81, 90, 0, 1, 2, 0],
      [91, 100, 0, 2, 2, 0],
      [101, 110, 0, 2, 1, -1],
      [111, 120, 0, 2, 1, -1],
      [121, 130, 0, 2, 1, -2],
      [131, 140, 0, 2, 0, -2],
      [141, 150, 0, 3, 0, 0],
      [151, 160, 0, 3, 0, 0],
      [161, 170, 0, 3, 0, 0],
      [171, 180, 0, 3, -1, 0],
      [181, 190, 0, 3, -1, 0],
      [191, 200, 0, 2, -2, 0],
      [201, 210, 0, 1, 0, 0],
    ] as const;
    const races = ["człowiek", "elf", "krasnolud", "halfling"] as const;

    for (const [min, max, ...modifiers] of bands) {
      for (const [index, race] of races.entries()) {
        expect(getAgeSkillMod(race, min), `${race} age ${min}`).toBe(
          modifiers[index],
        );
        expect(getAgeSkillMod(race, max), `${race} age ${max}`).toBe(
          modifiers[index],
        );
      }
    }
  });

  it("matches the rulebook examples and uses zero beyond each race's table", () => {
    expect(getAgeSkillMod("krasnolud", 70)).toBe(1);
    expect(getAgeSkillMod("krasnolud", 80)).toBe(2);
    expect(getAgeSkillMod("człowiek", 25)).toBe(1);
    expect(getAgeSkillMod("elf", 210)).toBe(1);

    for (const race of ["człowiek", "elf", "krasnolud", "halfling"] as const) {
      expect(getAgeSkillMod(race, 15)).toBe(0);
      expect(getAgeSkillMod(race, 211)).toBe(0);
      expect(getAgeSkillMod(race, 300)).toBe(0);
    }
  });
});
