import { z } from 'zod';
import { entryBaseSchema } from './common';

export const raceSchema = entryBaseSchema.extend({
  name: z.enum(['Ludzie', 'Leśne Elfy', 'Krasnoludy', 'Halflingi']),
});

export type Race = z.infer<typeof raceSchema>;
