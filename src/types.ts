export type RaceKey = "człowiek" | "elf" | "krasnolud" | "halfling";
export type Gender = "mężczyzna" | "kobieta";
export type ClassName = "Wojownik" | "Ranger" | "Łotr" | "Uczony";
export type AgeGroup = "młody" | "starszy";

export type StatKey =
  | "sz"
  | "ww"
  | "us"
  | "s"
  | "wt"
  | "zw"
  | "i"
  | "a"
  | "zr"
  | "cp"
  | "intStat"
  | "op"
  | "sw"
  | "ogd";

export type Stats = Record<StatKey, number>;

/** A d100 lookup table: [upperBoundInclusive, result]. Sorted ascending. */
export type RollTable = ReadonlyArray<readonly [number, string]>;

export interface Character {
  id: number;
  name: string; // May be empty string = "Bez imienia"
  race: RaceKey;
  gender: Gender;
  age: number;
  height: number; // cm
  fatePoints: number;
  charClass: ClassName;
  career: string;
  goldCrowns: number;
  skills: string[];
  gear: string;
  notes: string;
  stats: Stats;
}

/** Everything except id — what the generator / dialog produces. */
export type NewCharacter = Omit<Character, "id">;
