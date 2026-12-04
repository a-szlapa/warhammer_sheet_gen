import type { AgeGroup, Gender, RaceKey, StatKey } from "@/types";

export interface RaceConfig {
  label: string;
  /** Dice formula per stat, e.g. "2K10+20", "K3+1", or a plain number string "1". "K" = die (Polish notation): "2K10+20" = 2d10+20. */
  stats: Record<StatKey, string>;
  languages: string;
  nightVision: string;
  alignment: string;
  psychology: string;
  heightBase: Record<Gender, number>;
  /** [diceCount, sides] rolled and summed => age in years. */
  age: Record<AgeGroup, readonly [number, number]>;
  fate: string;
}

export const RACES = {
  człowiek: {
    label: "Człowiek",
    stats: {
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
    languages: "staroświatowy",
    nightVision: "nie ma",
    alignment: "neutralny",
    psychology: "brak specjalnych zasad psychologicznych",
    heightBase: { mężczyzna: 165, kobieta: 155 },
    age: { młody: [6, 6], starszy: [6, 10] },
    fate: "K3+1",
  },
  elf: {
    label: "Elf",
    stats: {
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
    languages: "staroświatowy, Eltharin (elficki)",
    nightVision: "30 metrów",
    alignment: "dobry",
    psychology: "brak specjalnych zasad psychologicznych",
    heightBase: { mężczyzna: 170, kobieta: 165 },
    age: { młody: [10, 12], starszy: [10, 20] },
    fate: "K3-1",
  },
  krasnolud: {
    label: "Krasnolud",
    stats: {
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
    languages: "staroświatowy, Khazalid (krasnoludzki)",
    nightVision: "30 metrów",
    alignment: "neutralny",
    psychology:
      "nienawiść do goblinów, orków i hobgoblinów; skłonność do niechęci do elfów",
    heightBase: { mężczyzna: 135, kobieta: 130 },
    age: { młody: [9, 12], starszy: [9, 20] },
    fate: "K3",
  },
  halfling: {
    label: "Halfling",
    stats: {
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
    languages: "staroświatowy",
    nightVision: "20 metrów",
    alignment: "neutralny",
    psychology: "brak specjalnych zasad psychologicznych",
    heightBase: { mężczyzna: 100, kobieta: 95 },
    age: { młody: [10, 6], starszy: [10, 12] },
    fate: "K4",
  },
} as const satisfies Record<RaceKey, RaceConfig>;
