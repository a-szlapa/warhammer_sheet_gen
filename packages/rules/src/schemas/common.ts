import { z } from 'zod';

export const idSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ID musi używać kebab-case');

export const sourceSchema = z
  .number()
  .int()
  .positive();

export const entryBaseSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  source: sourceSchema,
});

export const diceFormulaSchema = z
  .string()
  .regex(
    /^(?:\d+|(?:[1-9]\d*)?k[1-9]\d*(?:[+-]\d+)?|\d+\+\d+k[1-9]\d*)$/,
    'Niepoprawna formuła kostki',
  );

export interface DicePart {
  dice: number;
  sides: number;
  modifier: number;
}

export function parseDiceFormula(formula: string): DicePart {
  const normalized = formula.trim().toLowerCase();
  if (/^\d+$/.test(normalized)) {
    if (diceFormulaSchema.safeParse(normalized).success === false) {
      throw new Error(`Niepoprawna formuła kostki: ${formula}`);
    }
    return { dice: 0, sides: 0, modifier: Number(normalized) };
  }

  const baseDiceMatch = normalized.match(/^(\d+)\+(\d+)k(\d+)$/);
  if (baseDiceMatch) {
    return {
      dice: Number(baseDiceMatch[2]),
      sides: Number(baseDiceMatch[3]),
      modifier: Number(baseDiceMatch[1]),
    };
  }

  const match = normalized.match(/^(\d+)?(?:k(\d+))?([+-]\d+)?$/);

  if (!match) {
    throw new Error(`Niepoprawna formuła kostki: ${formula}`);
  }

  const dice = match[1] ? Number(match[1]) : match[2] ? 1 : 0;
  const sides = match[2] ? Number(match[2]) : 0;
  const modifier = match[3] ? Number(match[3]) : 0;

  if (diceFormulaSchema.safeParse(normalized).success === false) {
    throw new Error(`Niepoprawna formuła kostki: ${formula}`);
  }

  return { dice, sides, modifier };
}

export const diceTableEntrySchema = z
  .object({
    min: z.number().int().min(1),
    max: z.number().int().min(1),
    resultId: idSchema,
    raceId: idSchema.optional(),
  })
  .refine((entry) => entry.max >= entry.min, 'Max musi być większy lub równy Min');

export type EntryBase = z.infer<typeof entryBaseSchema>;
export type DiceFormula = z.infer<typeof diceFormulaSchema>;
export type DiceTableEntry = z.infer<typeof diceTableEntrySchema>;
