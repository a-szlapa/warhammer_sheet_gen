import { afterEach, describe, expect, it } from "vitest";
import type { AgeGroup, ClassName, RaceKey, StatKey, Stats } from "@/types";
import { getAgeSkillMod } from "@/rules/ageSkillMods";
import { CLASSES } from "@/rules/classes";
import { RACES } from "@/rules/races";
import { CLASS_NAMES, RACE_KEYS, STAT_KEYS } from "@/rules/stats";
import {
  allCareersFor,
  ageFormulaLabel,
  checkClassEligibility,
  describeMinimum,
  generateAge,
  generateCharacter,
  generateSkills,
  getEligibility,
  getStatMinimums,
  lookupTable,
  normalizeGender,
  normalizeRace,
  resetRng,
  rollCareer,
  rollDice,
  rollFormula,
  formulaRange,
  rollStatWithMin,
  rollStats,
  rollStatsForClass,
  setRng,
} from "./engine";

afterEach(() => {
  resetRng();
});

function makeStats(value: number): Stats {
  return Object.fromEntries(STAT_KEYS.map(({ key }) => [key, value])) as Stats;
}

function sequenceRng(values: number[]): () => number {
  let index = 0;
  return () => values[index++] ?? 0;
}

describe("dice", () => {
  it("rolls the minimum and maximum possible die values", () => {
    setRng(() => 0);
    expect(rollDice(4, 8)).toBe(4);

    setRng(() => 0.999999);
    expect(rollDice(4, 8)).toBe(32);
  });

  it("rolls a K6 from 1 through 6", () => {
    setRng(() => 0);
    expect(rollDice(1, 6)).toBe(1);

    setRng(() => 0.999999);
    expect(rollDice(1, 6)).toBe(6);
  });

  it.each([
    ["K3+2", 3],
    ["2K10+20", 22],
    ["K3-1", 0],
    ["K4", 1],
    ["1", 1],
    ["k3+2", 3],
    [" 2k10+20 ", 22],
  ])("evaluates the formula %s", (formula, expected) => {
    setRng(() => 0);
    expect(rollFormula(formula)).toBe(expected);
  });

  it.each([
    ["2K10+20", { min: 22, max: 40 }],
    ["K3-1", { min: 0, max: 2 }],
    ["1", { min: 1, max: 1 }],
    ["K4", { min: 1, max: 4 }],
  ])("returns the range for %s", (formula, expected) => {
    expect(formulaRange(formula)).toEqual(expected);
  });

  it.each(["abc", "2D6"])("rejects invalid formula %s", (formula) => {
    expect(() => rollFormula(formula)).toThrowError(
      /^Nieznany wzór rzutu/,
    );
    expect(() => formulaRange(formula)).toThrowError(
      `Nieznany wzór rzutu: ${formula}`,
    );
  });
});

describe("normalization", () => {
  it.each([
    ["Elf", "elf"],
    ["  NIZIOŁEK ", "halfling"],
    ["lesny elf", "elf"],
    ["ludzie", "człowiek"],
    ["czlowiek", "człowiek"],
    ["orc", null],
  ])("normalizes race input %s", (text, expected) => {
    expect(normalizeRace(text)).toBe(expected);
  });

  it.each([
    ["M", "mężczyzna"],
    ["Kobieta", "kobieta"],
    ["facet", "mężczyzna"],
    ["baba", "kobieta"],
    ["xyz", null],
  ])("normalizes gender input %s", (text, expected) => {
    expect(normalizeGender(text)).toBe(expected);
  });
});

describe("table lookup", () => {
  const table = [
    [5, "pierwszy"],
    [10, "drugi"],
    [100, "ostatni"],
  ] as const;

  it("uses inclusive upper bounds and falls back to the last result", () => {
    expect(lookupTable(table, 1)).toBe("pierwszy");
    expect(lookupTable(table, 5)).toBe("pierwszy");
    expect(lookupTable(table, 6)).toBe("drugi");
    expect(lookupTable(table, 101)).toBe("ostatni");
  });
});

describe("class eligibility", () => {
  it("returns class stat minimums for each class and race-specific rogue minimum", () => {
    expect(getStatMinimums("człowiek", "Wojownik")).toEqual({ ww: 30 });
    expect(getStatMinimums("człowiek", "Ranger")).toEqual({ us: 30 });
    expect(getStatMinimums("człowiek", "Łotr")).toEqual({ i: 30 });
    expect(getStatMinimums("elf", "Łotr")).toEqual({ i: 65 });
    expect(getStatMinimums("człowiek", "Uczony")).toEqual({
      intStat: 30,
      sw: 30,
    });
  });

  it("describes minimums using the stat display names", () => {
    expect(describeMinimum("Ranger", "człowiek")).toBe("US ≥ 30");
    expect(describeMinimum("Uczony", "człowiek")).toBe(
      "Int ≥ 30, SW ≥ 30",
    );
    expect(describeMinimum("Łotr", "elf")).toBe("I ≥ 65");
  });

  it("checks all class thresholds and always returns the requirement reason", () => {
    const stats = makeStats(29);
    expect(checkClassEligibility("człowiek", stats, "Wojownik")).toEqual({
      ok: false,
      reason: "Wymaga WW >= 30",
    });
    stats.ww = 30;
    expect(checkClassEligibility("człowiek", stats, "Wojownik")).toEqual({
      ok: true,
      reason: "Wymaga WW >= 30",
    });

    stats.us = 29;
    expect(checkClassEligibility("człowiek", stats, "Ranger").ok).toBe(false);
    stats.us = 30;
    expect(checkClassEligibility("człowiek", stats, "Ranger")).toEqual({
      ok: true,
      reason: "Wymaga US >= 30",
    });

    stats.i = 29;
    expect(checkClassEligibility("człowiek", stats, "Łotr").ok).toBe(false);
    stats.i = 30;
    expect(checkClassEligibility("człowiek", stats, "Łotr")).toEqual({
      ok: true,
      reason: "Wymaga I >= 30",
    });
    stats.i = 64;
    expect(checkClassEligibility("elf", stats, "Łotr").ok).toBe(false);
    stats.i = 65;
    expect(checkClassEligibility("elf", stats, "Łotr")).toEqual({
      ok: true,
      reason: "Wymaga I >= 65",
    });

    stats.intStat = 30;
    stats.sw = 29;
    expect(checkClassEligibility("człowiek", stats, "Uczony").ok).toBe(false);
    stats.intStat = 29;
    stats.sw = 30;
    expect(checkClassEligibility("człowiek", stats, "Uczony").ok).toBe(false);
    stats.intStat = 30;
    expect(checkClassEligibility("człowiek", stats, "Uczony")).toEqual({
      ok: true,
      reason: "Wymaga Int >= 30 i SW >= 30",
    });
  });

  it("lists eligible and ineligible classes in configured order", () => {
    const result = getEligibility("człowiek", makeStats(30));
    expect(result.eligible).toEqual(CLASS_NAMES);
    expect(result.ineligible).toEqual([]);
  });
});

describe("stat and age generation", () => {
  it("rolls every stat formula in display order", () => {
    setRng(() => 0);
    const stats = rollStats("człowiek");

    expect(Object.keys(stats)).toEqual(STAT_KEYS.map(({ key }) => key));
    expect(stats.sz).toBe(3);
    expect(stats.ww).toBe(22);
    expect(stats.a).toBe(1);
  });

  it("rolls thresholded stats at or above the minimum and detects impossible thresholds", () => {
    for (let run = 0; run < 500; run += 1) {
      const value = rollStatWithMin("człowiek", "ww", 30);
      expect(value).not.toBeNull();
      expect(value!).toBeGreaterThanOrEqual(30);
    }

    expect(rollStatWithMin("człowiek", "sz", 50)).toBeNull();

    setRng(() => 0.999999);
    for (let run = 0; run < 500; run += 1) {
      expect(rollStatWithMin("halfling", "ww", 30)).toBe(30);
    }
  });

  it("rolls class-eligible stats for every race and class", () => {
    for (const race of RACE_KEYS) {
      for (const cls of CLASS_NAMES) {
        for (let run = 0; run < 100; run += 1) {
          const stats = rollStatsForClass(race, cls);
          expect(stats).not.toBeNull();
          expect(checkClassEligibility(race, stats!, cls).ok).toBe(true);
        }
      }
    }
  });

  it("adds another age roll when the first total is below 16", () => {
    setRng(() => 0);
    expect(generateAge("halfling", "młody")).toBe(20);
  });

  it("adds successive below-16 age rolls to the running total", () => {
    setRng(
      sequenceRng([
        0.2, 0.2, 0.2, 0.2, 0.2, 0.2,
        0.2, 0.2, 0.2, 0, 0, 0,
      ]),
    );

    expect(generateAge("człowiek", "młody")).toBe(21);
  });

  it("uses the configured dice count and sides for every race and age group", () => {
    const expectedDice = {
      człowiek: { młody: [6, 6], starszy: [6, 10] },
      elf: { młody: [10, 12], starszy: [10, 20] },
      krasnolud: { młody: [9, 12], starszy: [9, 20] },
      halfling: { młody: [10, 6], starszy: [10, 12] },
    } as const satisfies Record<
      RaceKey,
      Record<AgeGroup, readonly [number, number]>
    >;

    for (const race of RACE_KEYS) {
      for (const ageGroup of ["młody", "starszy"] as const) {
        const [count, sides] = expectedDice[race][ageGroup];
        expect(RACES[race].age[ageGroup]).toEqual([count, sides]);

        let calls = 0;
        setRng(() => {
          calls += 1;
          return 0.999999;
        });
        expect(generateAge(race, ageGroup)).toBe(count * sides);
        expect(calls).toBe(count);
      }
    }
  });

  it("formats age roll formulas", () => {
    expect(ageFormulaLabel("człowiek", "młody")).toBe("6K6");
    expect(ageFormulaLabel("halfling", "starszy")).toBe("10K12");
  });

  it("always generates ages of at least 16 across every race and age group", () => {
    resetRng();
    const ageGroups: AgeGroup[] = ["młody", "starszy"];

    for (const race of RACE_KEYS) {
      for (const ageGroup of ageGroups) {
        for (let run = 0; run < 200; run += 1) {
          expect(generateAge(race, ageGroup)).toBeGreaterThanOrEqual(16);
        }
      }
    }
  });
});

describe("skill and career generation", () => {
  it("generates unique skills with the requested count and racial skills first", () => {
    const racialSkills: Record<RaceKey, string[]> = {
      człowiek: [],
      elf: ["Bystry wzrok", "Muzykalność"],
      krasnolud: ["Górnictwo", "Kowalstwo"],
      halfling: ["Gotowanie", "Specjalna broń (proca)"],
    };

    for (const race of RACE_KEYS) {
      setRng(sequenceRng([0.999, 0.01, 0.06, 0.12, 0.18, 0.24]));
      const skills = generateSkills(race, 16, "Wojownik");

      expect(skills.slice(0, racialSkills[race].length)).toEqual(
        racialSkills[race],
      );
      expect(new Set(skills).size).toBe(skills.length);
      expect(skills).toHaveLength(4);

      const firstNonRacialSkill = racialSkills[race].length;
      const classSkillNames = CLASSES.Wojownik.skills[race].map(
        ([, name]) => name,
      );
      expect(
        skills
          .slice(firstNonRacialSkill)
          .every((skill) => classSkillNames.includes(skill)),
        `${race}: ${skills.join(", ")}`,
      ).toBe(true);

      if (race === "człowiek") {
        expect(["Bystry wzrok", "Górnictwo", "Gotowanie"]).not.toContain(
          skills[0],
        );
        expect(skills[0]).toBe("Czuły słuch");
      }
    }
  });

  it("applies age modifiers to the skill count without exceeding the target", () => {
    setRng(sequenceRng([0.999, 0.01, 0.06]));
    const skills = generateSkills("człowiek", 71, "Wojownik");
    const expectedCount = Math.max(1, 4 + getAgeSkillMod("człowiek", 71));

    expect(skills).toHaveLength(expectedCount);
    expect(skills.length).toBeLessThanOrEqual(expectedCount);
  });

  it.each([
    ["elf", "Bystry wzrok"],
    ["krasnolud", "Górnictwo"],
    ["halfling", "Gotowanie"],
  ] as const)("uses only the first mandatory skill at total 1 for %s", (race, skill) => {
    setRng(sequenceRng([0]));

    expect(generateSkills(race, 16, "Wojownik")).toEqual([skill]);
  });

  it("uses the second mandatory skill in slot 2 at total 2", () => {
    const racialChoices: {
      race: RaceKey;
      first: string;
      choices: string[];
    }[] = [
      {
        race: "elf",
        first: "Bystry wzrok",
        choices: ["Muzykalność", "Taniec", "Śpiew"],
      },
      {
        race: "krasnolud",
        first: "Górnictwo",
        choices: ["Kowalstwo", "Metalurgia"],
      },
      {
        race: "halfling",
        first: "Gotowanie",
        choices: [
          "Specjalna broń (proca)",
          "Zielarstwo",
          "Cichy chód na wsi",
        ],
      },
    ];

    for (const { race, first, choices } of racialChoices) {
      for (let index = 0; index < choices.length; index += 1) {
        setRng(
          sequenceRng([0.25, (index + 0.5) / choices.length]),
        );
        expect(generateSkills(race, 16, "Wojownik")).toEqual([
          first,
          choices[index],
        ]);
      }
    }
  });

  it("uses only class-table skills for a human, including at total 1", () => {
    setRng(sequenceRng([0, 0.15]));

    expect(generateSkills("człowiek", 71, "Wojownik")).toEqual(["Rozbrajanie"]);
  });

  it("rerolls a class-table result that duplicates a mandatory racial skill", () => {
    setRng(sequenceRng([0.5, 0, 0.32, 0]));

    expect(generateSkills("elf", 16, "Wojownik")).toEqual([
      "Bystry wzrok",
      "Muzykalność",
      "Czuły słuch",
    ]);
  });

  it("maps every K100 result to exactly one skill for every class and race", () => {
    for (const cls of CLASS_NAMES) {
      for (const race of RACE_KEYS) {
        const table = CLASSES[cls].skills[race];
        const matchesPerRoll = Array.from({ length: 100 }, (_, index) => {
          const roll = index + 1;
          return table.filter(([upperBound], tableIndex) => {
            const previousUpperBound =
              tableIndex === 0 ? 0 : table[tableIndex - 1][0];
            return previousUpperBound < roll && roll <= upperBound;
          }).length;
        });

        expect(matchesPerRoll, `${cls}/${race}`).toEqual(
          Array(100).fill(1),
        );
      }
    }
  });

  it.each([
    ["Ranger", "człowiek", 41, "Szybki refleks"],
    ["Ranger", "człowiek", 77, "Wspinaczka"],
    ["Ranger", "człowiek", 7, "Oburęczność"],
    ["Wojownik", "krasnolud", 53, "Czytanie/Pisanie"],
  ] as const satisfies readonly [ClassName, RaceKey, number, string][])(
    "maps %s/%s K100 roll %i to %s",
    (cls, race, roll, expected) => {
      setRng(() => (roll - 0.5) / 100);

      expect(
        lookupTable(CLASSES[cls].skills[race], rollDice(1, 100)),
      ).toBe(expected);
    },
  );

  it("rolls careers from the configured table for all race and class combinations", () => {
    resetRng();
    for (const race of RACE_KEYS) {
      for (const cls of CLASS_NAMES) {
        const careers = allCareersFor(race, cls);
        expect(careers.length).toBeGreaterThan(0);
        for (let run = 0; run < 50; run += 1) {
          expect(careers).toContain(rollCareer(race, cls));
        }
      }
    }
  });
});

describe("complete character generation", () => {
  it("respects generated-value ranges and copies supplied character details", () => {
    setRng(() => 0.5);
    const expectedFatePoints: Record<RaceKey, number> = {
      człowiek: 3,
      elf: 1,
      krasnolud: 2,
      halfling: 3,
    };

    for (const race of RACE_KEYS) {
      for (const cls of CLASS_NAMES) {
        const gender = race === "człowiek" ? "mężczyzna" : "kobieta";
        const stats = makeStats(40);
        const character = generateCharacter({
          race,
          gender,
          name: "  Jan  ",
          ageGroup: "młody",
          age: 37,
          stats,
          charClass: cls,
        });
        const heightBase = RACES[race].heightBase[gender];

        expect(character.fatePoints).toBe(expectedFatePoints[race]);
        expect(character.height).toBe(heightBase + 12);
        expect(character.goldCrowns).toBe(12);
        expect(character.gear).toBe(CLASSES[cls].gear);
        expect(character.stats).toEqual(stats);
        expect(character.stats).not.toBe(stats);
        expect(character.name).toBe("Jan");
        expect(character.age).toBe(37);
      }
    }
  });
});

describe("rule data integrity", () => {
  it("matches the specified characteristic and fate formulas for every race", () => {
    const expectedStats: Record<RaceKey, Record<StatKey, string>> = {
      człowiek: {
        sz: "K3+2",
        ww: "2K10+20",
        us: "2K10+20",
        s: "K3+1",
        wt: "K3+1",
        zw: "K3+4",
        i: "2K10+20",
        a: "1",
        zr: "2K10+20",
        cp: "2K10+20",
        intStat: "2K10+20",
        op: "2K10+20",
        sw: "2K10+20",
        ogd: "2K10+20",
      },
      elf: {
        sz: "K3+2",
        ww: "2K10+30",
        us: "2K10+20",
        s: "K3+1",
        wt: "K3+1",
        zw: "K3+3",
        i: "2K10+50",
        a: "1",
        zr: "2K10+30",
        cp: "2K10+30",
        intStat: "2K10+40",
        op: "2K10+40",
        sw: "2K10+30",
        ogd: "2K10+30",
      },
      krasnolud: {
        sz: "K2+2",
        ww: "2K10+30",
        us: "2K10+10",
        s: "K3+1",
        wt: "K3+2",
        zw: "K3+5",
        i: "2K10+10",
        a: "1",
        zr: "2K10+10",
        cp: "2K10+40",
        intStat: "2K10+20",
        op: "2K10+40",
        sw: "2K10+40",
        ogd: "2K10+10",
      },
      halfling: {
        sz: "K2+2",
        ww: "2K10+10",
        us: "2K10+20",
        s: "K3",
        wt: "K3",
        zw: "K3+3",
        i: "2K10+40",
        a: "1",
        zr: "2K10+30",
        cp: "2K10+10",
        intStat: "2K10+20",
        op: "2K10+10",
        sw: "2K10+30",
        ogd: "2K10+30",
      },
    };
    const expectedFate: Record<RaceKey, string> = {
      człowiek: "K3+1",
      elf: "K3-1",
      krasnolud: "K3",
      halfling: "K4",
    };
    const expectedHeightBases = {
      człowiek: { mężczyzna: 165, kobieta: 155 },
      elf: { mężczyzna: 170, kobieta: 165 },
      krasnolud: { mężczyzna: 135, kobieta: 130 },
      halfling: { mężczyzna: 100, kobieta: 95 },
    } as const;

    for (const race of RACE_KEYS) {
      expect(RACES[race].stats).toEqual(expectedStats[race]);
      expect(RACES[race].fate).toBe(expectedFate[race]);
      expect(RACES[race].heightBase).toEqual(expectedHeightBases[race]);
    }
  });

  it("matches the specified night vision, alignment, and psychology traits", () => {
    expect(RACES["człowiek"]).toMatchObject({
      nightVision: "nie ma",
      alignment: "neutralny",
    });
    expect(RACES.elf).toMatchObject({
      nightVision: "30 metrów",
      alignment: "dobry",
    });
    expect(RACES.krasnolud).toMatchObject({
      nightVision: "30 metrów",
      alignment: "neutralny",
    });
    expect(RACES.halfling).toMatchObject({
      nightVision: "20 metrów",
      alignment: "neutralny",
    });

    for (const race of ["człowiek", "elf", "halfling"] as const) {
      expect(RACES[race].psychology).toContain(
        "brak specjalnych zasad psychologicznych",
      );
    }
    for (const target of ["goblinów", "orków", "hobgoblinów", "elfów"]) {
      expect(RACES.krasnolud.psychology).toContain(target);
    }
  });

  it("has strictly ascending skill and career tables ending at 100", () => {
    for (const cls of CLASS_NAMES) {
      for (const race of RACE_KEYS) {
        for (const table of [
          CLASSES[cls].skills[race],
          CLASSES[cls].careers[race],
        ]) {
          for (let index = 1; index < table.length; index += 1) {
            expect(table[index][0]).toBeGreaterThan(table[index - 1][0]);
          }
          expect(table[table.length - 1][0]).toBe(100);
        }
      }
    }
  });

  it("parses every race stat and fate formula", () => {
    setRng(() => 0);
    for (const race of RACE_KEYS) {
      for (const formula of [
        ...Object.values(RACES[race].stats),
        RACES[race].fate,
      ]) {
        expect(() => rollFormula(formula)).not.toThrow();
      }
    }
  });
});
