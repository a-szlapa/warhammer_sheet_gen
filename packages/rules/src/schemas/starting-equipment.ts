import { z } from 'zod';
import { diceFormulaSchema, entryBaseSchema, idSchema } from './common';

export const startingEquipmentSchema = entryBaseSchema.extend({
  careerClassId: idSchema,
  items: z.array(z.string().min(1)),
  moneyFormula: diceFormulaSchema,
});

export type StartingEquipment = z.infer<typeof startingEquipmentSchema>;
