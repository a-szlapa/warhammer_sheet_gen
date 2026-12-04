import type { ClassName } from "@/types";
import type { ClassConfig } from "./classTypes";
import { LOTR } from "./lotr";
import { RANGER } from "./ranger";
import { UCZONY } from "./uczony";
import { WOJOWNIK } from "./wojownik";

export const CLASSES: Record<ClassName, ClassConfig> = {
  Wojownik: WOJOWNIK,
  Ranger: RANGER,
  Łotr: LOTR,
  Uczony: UCZONY,
};
