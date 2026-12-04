import { z } from 'zod';
import { entryBaseSchema } from './common';

export const movementSchema = entryBaseSchema.extend({
  speed: z.number().int().positive(),
  metersPerRound: z.number().int().positive(),
});

export type Movement = z.infer<typeof movementSchema>;
