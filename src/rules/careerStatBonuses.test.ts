import careerStatBonusConfig from "../../ref/career-stat-bonuses.json";
import { describe, expect, it } from "vitest";
import { allCareersFor } from "@/rules/engine";
import { CLASS_NAMES, RACE_KEYS, STAT_KEYS } from "@/rules/stats";
import { getCareerStatBonuses } from "./careerStatBonuses";

describe("career stat bonuses", () => {
  it("loads the configured bonuses by class and career", () => {
    expect(getCareerStatBonuses("Wojownik", "Zabijaka")).toEqual({
      ww: 10,
      s: 1,
      zw: 2,
      i: 10,
      a: 1,
      op: 20,
    });
    expect(getCareerStatBonuses("Ranger", "Zabijaka")).toEqual({});
  });

  it("uses career names and stat keys recognized by the app", () => {
    for (const [charClass, careers] of Object.entries(careerStatBonusConfig)) {
      const className = CLASS_NAMES.find((name) => name === charClass);
      expect(className).toBeDefined();
      if (!className) {
        continue;
      }

      for (const [career, bonuses] of Object.entries(careers)) {
        expect(
          RACE_KEYS.some((race) =>
            allCareersFor(race, className).includes(career),
          ),
        ).toBe(true);

        for (const key of Object.keys(bonuses)) {
          expect(STAT_KEYS.some((stat) => stat.key === key)).toBe(true);
        }
      }
    }
  });
});
