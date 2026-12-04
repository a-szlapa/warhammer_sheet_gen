import { z } from 'zod';
import { entryBaseSchema, idSchema } from './common';

export const advancementSchemeSchema = entryBaseSchema.extend({
  careerId: idSchema,
  advances: z
    .object({
      Sz: z.number().int().optional(),
      WW: z.number().int().optional(),
      US: z.number().int().optional(),
      S: z.number().int().optional(),
      Wt: z.number().int().optional(),
      Zw: z.number().int().optional(),
      I: z.number().int().optional(),
      A: z.number().int().optional(),
      Zr: z.number().int().optional(),
      CP: z.number().int().optional(),
      Int: z.number().int().optional(),
      Op: z.number().int().optional(),
      SW: z.number().int().optional(),
      Ogd: z.number().int().optional(),
    })
    .strict(),
});

export type AdvancementScheme = z.infer<typeof advancementSchemeSchema>;
