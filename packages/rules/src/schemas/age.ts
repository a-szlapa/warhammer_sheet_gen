import { z } from 'zod';
import { diceFormulaSchema, entryBaseSchema, idSchema } from './common';

export const ageSchema = entryBaseSchema.extend({
  raceId: idSchema,
  youngFormula: diceFormulaSchema,
  matureFormula: diceFormulaSchema,
  minimumAge: z.number().int().min(0),
  maximumAge: z.number().int().min(0),
});

export type Age = z.infer<typeof ageSchema>;
