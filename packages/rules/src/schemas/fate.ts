import { z } from 'zod';
import { diceFormulaSchema, entryBaseSchema, idSchema } from './common';

export const fatePointsSchema = entryBaseSchema.extend({
  raceId: idSchema,
  formula: diceFormulaSchema,
  minimum: z.number().int().min(1).optional(),
});

export type FatePoints = z.infer<typeof fatePointsSchema>;
