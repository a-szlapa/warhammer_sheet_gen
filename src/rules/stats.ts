import type { ClassName, RaceKey, StatKey } from "@/types";

export const STAT_KEYS: { key: StatKey; short: string; full: string }[] = [
  { key: "sz", short: "SZ", full: "Szybkość" },
  { key: "ww", short: "WW", full: "Walka Wręcz" },
  { key: "us", short: "US", full: "Um. Strzeleckie" },
  { key: "s", short: "S", full: "Siła" },
  { key: "wt", short: "Wt", full: "Wytrzymałość" },
  { key: "zw", short: "Żw", full: "Żywotność" },
  { key: "i", short: "I", full: "Inicjatywa" },
  { key: "a", short: "A", full: "Ataki" },
  { key: "zr", short: "Zr", full: "Zręczność" },
  { key: "cp", short: "CP", full: "Cechy Przywódcze" },
  { key: "intStat", short: "Int", full: "Inteligencja" },
  { key: "op", short: "Op", full: "Opanowanie" },
  { key: "sw", short: "SW", full: "Siła Woli" },
  { key: "ogd", short: "Ogd", full: "Ogłada" },
];

export const RACE_KEYS: RaceKey[] = [
  "człowiek",
  "elf",
  "krasnolud",
  "halfling",
];

export const CLASS_NAMES: ClassName[] = [
  "Wojownik",
  "Ranger",
  "Łotr",
  "Uczony",
];

export function getStatShort(key: StatKey): string {
  return STAT_KEYS.find((stat) => stat.key === key)!.short;
}
