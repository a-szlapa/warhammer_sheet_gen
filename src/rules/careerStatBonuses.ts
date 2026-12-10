import careerStatBonuses from "../../ref/career-stat-bonuses.json";
import type { ClassName, StatKey } from "@/types";

type CareerStatBonusConfig = Partial<
  Record<ClassName, Readonly<Record<string, Partial<Record<StatKey, number>>>>>
>;

const CAREER_STAT_BONUSES: CareerStatBonusConfig = careerStatBonuses;

/** Returns the stat bonuses granted by a class and its selected career. */
export function getCareerStatBonuses(
  charClass: ClassName,
  career: string,
): Partial<Record<StatKey, number>> {
  return CAREER_STAT_BONUSES[charClass]?.[career] ?? {};
}
