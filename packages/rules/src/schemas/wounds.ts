import { z } from 'zod';
import { entryBaseSchema, idSchema } from './common';

export const woundValueSchema = entryBaseSchema.extend({
  raceId: idSchema,
  woundsFormula: z.string().regex(/^k\d+(?:\+\d+)?$|^\d+k\d+(?:\+\d+)?$/, 'Niepoprawna formuła Żw'),
});

export type WoundValue = z.infer<typeof woundValueSchema>;
