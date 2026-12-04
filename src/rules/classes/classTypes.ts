import type { RaceKey, RollTable } from "@/types";

export interface ClassConfig {
  gear: string;
  skills: Record<RaceKey, RollTable>;
  careers: Record<RaceKey, RollTable>;
}
