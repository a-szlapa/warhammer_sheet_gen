import type {
  AgeGroup,
  ClassName,
  Gender,
  NewCharacter,
  RaceKey,
  RollTable,
  StatKey,
  Stats,
} from "@/types";
import { getAgeSkillMod } from "@/rules/ageSkillMods";
import { CLASSES } from "@/rules/classes";
import { RACES } from "@/rules/races";
import { CLASS_NAMES, STAT_KEYS } from "@/rules/stats";

let rng: () => number = Math.random;

export type StatMinimums = Partial<Record<StatKey, number>>;

export const MIN_AGE = 16;
export const MAX_MANUAL_AGE = 300;

/** Replaces the random source used by dice rolls and random picks. */
export function setRng(fn: () => number): void {
  rng = fn;
}

/** Restores Math.random as the random source. */
export function resetRng(): void {
  rng = Math.random;
}

/** Rolls and sums count dice, each with values from 1 through sides. */
export function rollDice(count: number, sides: number): number {
  let total = 0;
  for (let die = 0; die < count; die += 1) {
    total += Math.floor(rng() * sides) + 1;
  }
  return total;
}

/** Evaluates a Polish-notation dice formula such as "2K10+20". */
export function rollFormula(formula: string): number {
  const parsed = parseFormula(formula);
  return parsed.kind === "number"
    ? parsed.value
    : rollDice(parsed.count, parsed.sides) + parsed.modifier;
}

function parseFormula(
  formula: string,
):
  | { kind: "number"; value: number }
  | { kind: "dice"; count: number; sides: number; modifier: number } {
  const normalized = formula.trim().toUpperCase();
  if (/^\d+$/.test(normalized)) {
    return { kind: "number", value: Number(normalized) };
  }

  const match = /^(\d*)K(\d+)([+-]\d+)?$/.exec(normalized);
  if (!match) {
    throw new Error("Nieznany wzór rzutu: " + formula);
  }

  return {
    kind: "dice",
    count: match[1] === "" ? 1 : Number(match[1]),
    sides: Number(match[2]),
    modifier: match[3] === undefined ? 0 : Number(match[3]),
  };
}

/** Returns the inclusive minimum and maximum values of a dice formula. */
export function formulaRange(formula: string): { min: number; max: number } {
  const parsed = parseFormula(formula);
  if (parsed.kind === "number") {
    return { min: parsed.value, max: parsed.value };
  }
  return {
    min: parsed.count + parsed.modifier,
    max: parsed.count * parsed.sides + parsed.modifier,
  };
}

/** Normalizes a Polish or English race name to its race key. */
export function normalizeRace(text: string): RaceKey | null {
  switch (text.trim().toLowerCase()) {
    case "czlowiek":
    case "człowiek":
    case "ludzie":
      return "człowiek";
    case "elf":
    case "leśny elf":
    case "lesny elf":
      return "elf";
    case "krasnolud":
      return "krasnolud";
    case "halfling":
    case "niziołek":
    case "niziolek":
      return "halfling";
    default:
      return null;
  }
}

/** Normalizes a Polish gender name or alias. */
export function normalizeGender(text: string): Gender | null {
  switch (text.trim().toLowerCase()) {
    case "m":
    case "mezczyzna":
    case "mężczyzna":
    case "facet":
    case "chłop":
    case "chlop":
      return "mężczyzna";
    case "k":
    case "kobieta":
    case "dziewczyna":
    case "baba":
      return "kobieta";
    default:
      return null;
  }
}

/** Looks up the first table entry whose upper bound includes the roll. */
export function lookupTable(table: RollTable, roll: number): string {
  const entry = table.find(([upperBound]) => upperBound >= roll);
  if (entry) {
    return entry[1];
  }
  const lastEntry = table[table.length - 1];
  if (!lastEntry) {
    throw new Error("Tabela rzutów jest pusta");
  }
  return lastEntry[1];
}

/** Checks a class's stat requirements and always includes its requirement text. */
export function checkClassEligibility(
  race: RaceKey,
  stats: Stats,
  cls: ClassName,
): { ok: boolean; reason: string } {
  const minimums = getStatMinimums(race, cls);
  const ok = STAT_KEYS.every(({ key }) => {
    const minimum = minimums[key];
    return minimum === undefined || stats[key] >= minimum;
  });

  switch (cls) {
    case "Wojownik":
      return { ok, reason: "Wymaga WW >= 30" };
    case "Ranger":
      return { ok, reason: "Wymaga US >= 30" };
    case "Łotr":
      return {
        ok,
        reason: `Wymaga I >= ${minimums.i ?? 30}`,
      };
    case "Uczony":
      return { ok, reason: "Wymaga Int >= 30 i SW >= 30" };
    default: {
      const exhaustive: never = cls;
      throw new Error(`Nieznana klasa: ${exhaustive}`);
    }
  }
}

/** Returns the stat thresholds required by a class. */
export function getStatMinimums(
  race: RaceKey,
  cls: ClassName,
): StatMinimums {
  switch (cls) {
    case "Wojownik":
      return { ww: 30 };
    case "Ranger":
      return { us: 30 };
    case "Łotr":
      return { i: race === "elf" ? 65 : 30 };
    case "Uczony":
      return { intStat: 30, sw: 30 };
    default: {
      const exhaustive: never = cls;
      throw new Error(`Nieznana klasa: ${exhaustive}`);
    }
  }
}

/** Returns the class requirements in stat-display names. */
export function describeMinimum(cls: ClassName, race: RaceKey): string {
  const minimums = getStatMinimums(race, cls);
  return Object.entries(minimums)
    .map(([key, minimum]) => {
      const stat = STAT_KEYS.find(({ key: statKey }) => statKey === key)!;
      return `${stat.short} ≥ ${minimum}`;
    })
    .join(", ");
}

/** Rolls every stat using the selected race's formulas. */
export function rollStats(race: RaceKey): Stats {
  const stats = {} as Stats;
  for (const { key } of STAT_KEYS) {
    stats[key] = rollFormula(RACES[race].stats[key]);
  }
  return stats;
}

/** Rolls one stat at or above a threshold, or returns null if it is unreachable. */
export function rollStatWithMin(
  race: RaceKey,
  key: StatKey,
  min = 0,
): number | null {
  const formula = RACES[race].stats[key];
  const range = formulaRange(formula);
  if (range.max < min) {
    return null;
  }
  if (range.min >= min) {
    return rollFormula(formula);
  }

  for (let attempt = 0; attempt < 10_000; attempt += 1) {
    const result = rollFormula(formula);
    if (result >= min) {
      return result;
    }
  }
  return null;
}

/** Rolls stats constrained to a class's minimum requirements. */
export function rollStatsForClass(
  race: RaceKey,
  cls: ClassName,
): Stats | null {
  const minimums = getStatMinimums(race, cls);
  const stats = {} as Stats;
  for (const { key } of STAT_KEYS) {
    const result = rollStatWithMin(race, key, minimums[key] ?? 0);
    if (result === null) {
      return null;
    }
    stats[key] = result;
  }
  return stats;
}

/** Splits classes into eligible and ineligible lists, preserving configured order. */
export function getEligibility(
  race: RaceKey,
  stats: Stats,
): {
  eligible: ClassName[];
  ineligible: { cls: ClassName; reason: string }[];
} {
  const eligible: ClassName[] = [];
  const ineligible: { cls: ClassName; reason: string }[] = [];

  for (const cls of CLASS_NAMES) {
    const result = checkClassEligibility(race, stats, cls);
    if (result.ok) {
      eligible.push(cls);
    } else {
      ineligible.push({ cls, reason: result.reason });
    }
  }

  return { eligible, ineligible };
}

/** Rolls the selected age group, adding further rolls until the age is at least 16. */
export function generateAge(race: RaceKey, group: AgeGroup): number {
  const [count, sides] = RACES[race].age[group];
  let total = rollDice(count, sides);
  while (total < MIN_AGE) {
    total += rollDice(count, sides);
  }
  return total;
}

/** Formats the dice formula for an age group. */
export function ageFormulaLabel(race: RaceKey, group: AgeGroup): string {
  const [count, sides] = RACES[race].age[group];
  return `${count}K${sides}`;
}

/** Picks one array item using the injected random source. */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

/** Generates racial and class skills, applying the age modifier and avoiding duplicates. */
export function generateSkills(
  race: RaceKey,
  age: number,
  cls: ClassName,
): string[] {
  const mod = getAgeSkillMod(race, age);
  const totalCount = Math.max(1, rollDice(1, 4) + mod);
  const skills: string[] = [];

  if (race === "elf") {
    skills.push("Bystry wzrok");
    if (totalCount >= 2) {
      skills.push(pick(["Muzykalność", "Taniec", "Śpiew"]));
    }
  } else if (race === "krasnolud") {
    skills.push("Górnictwo");
    if (totalCount >= 2) {
      skills.push(pick(["Kowalstwo", "Metalurgia"]));
    }
  } else if (race === "halfling") {
    skills.push("Gotowanie");
    if (totalCount >= 2) {
      skills.push(
        pick(["Specjalna broń (proca)", "Zielarstwo", "Cichy chód na wsi"]),
      );
    }
  }

  let attempts = 0;
  const table = CLASSES[cls].skills[race];
  while (skills.length < totalCount && attempts < 100) {
    attempts += 1;
    const skill = lookupTable(table, rollDice(1, 100));
    if (!skills.includes(skill)) {
      skills.push(skill);
    }
  }

  return skills;
}

/** Rolls one career from the selected class and race's career table. */
export function rollCareer(race: RaceKey, cls: ClassName): string {
  return lookupTable(CLASSES[cls].careers[race], rollDice(1, 100));
}

/** Returns the careers available to a race and class in table order. */
export function allCareersFor(race: RaceKey, cls: ClassName): string[] {
  return CLASSES[cls].careers[race].map(([, career]) => career);
}

/** Generates a character using the supplied choices and rolled details. */
export function generateCharacter(input: {
  race: RaceKey;
  gender: Gender;
  name: string;
  ageGroup: AgeGroup;
  age: number;
  stats: Stats;
  charClass: ClassName;
}): NewCharacter {
  const height =
    RACES[input.race].heightBase[input.gender] + rollDice(2, 10);
  const fatePoints = Math.max(1, rollFormula(RACES[input.race].fate));
  const skills = generateSkills(input.race, input.age, input.charClass);
  const career = rollCareer(input.race, input.charClass);
  const goldCrowns = rollDice(3, 6);

  return {
    name: input.name.trim(),
    race: input.race,
    gender: input.gender,
    age: input.age,
    height,
    fatePoints,
    charClass: input.charClass,
    career,
    goldCrowns,
    skills,
    gear: CLASSES[input.charClass].gear,
    notes: "",
    stats: { ...input.stats },
  };
}
