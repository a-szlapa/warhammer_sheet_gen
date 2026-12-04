import { z } from 'zod';
import { diceFormulaSchema, entryBaseSchema, idSchema } from './common';

export const characteristicKeys = [
  'Sz',
  'WW',
  'US',
  'S',
  'Wt',
  'Zw',
  'I',
  'A',
  'Zr',
  'CP',
  'Int',
  'Op',
  'SW',
  'Ogd',
] as const;

export const startingCharacteristicsSchema = entryBaseSchema.extend({
  raceId: idSchema,
  characteristics: z
    .object({
      Sz: diceFormulaSchema.optional(),
      WW: diceFormulaSchema.optional(),
      US: diceFormulaSchema.optional(),
      S: diceFormulaSchema.optional(),
      Wt: diceFormulaSchema.optional(),
      Zw: diceFormulaSchema.optional(),
      I: diceFormulaSchema.optional(),
      A: diceFormulaSchema.optional(),
      Zr: diceFormulaSchema.optional(),
      CP: diceFormulaSchema.optional(),
      Int: diceFormulaSchema.optional(),
      Op: diceFormulaSchema.optional(),
      SW: diceFormulaSchema.optional(),
      Ogd: diceFormulaSchema.optional(),
    })
    .strict(),
});

export type CharacteristicKey = (typeof characteristicKeys)[number];
export type StartingCharacteristics = z.infer<typeof startingCharacteristicsSchema>;
