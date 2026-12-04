import { z } from 'zod';
import { diceFormulaSchema, entryBaseSchema, idSchema } from './common';

export const heightSchema = entryBaseSchema.extend({
  raceId: idSchema,
  maleFormula: diceFormulaSchema,
  femaleFormula: diceFormulaSchema,
  unit: z.literal('cm'),
});

export type Height = z.infer<typeof heightSchema>;
