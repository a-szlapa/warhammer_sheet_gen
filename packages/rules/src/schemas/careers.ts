import { z } from 'zod';
import { diceTableEntrySchema, entryBaseSchema, idSchema } from './common';

export const careerClassSchema = z.enum(['Wojownik', 'Ranger', 'Łotr', 'Uczeni']);

export const careerEntryRuleSchema = z.object({
  careerClass: careerClassSchema,
  minimumCharacteristics: z.record(z.string(), z.number().int().min(0)).optional(),
  raceRestrictionIds: z.array(idSchema).optional(),
});

export const careerSchema = entryBaseSchema.extend({
  careerClass: careerClassSchema,
  raceTableEntries: z.array(diceTableEntrySchema).optional(),
  entryRules: z.array(careerEntryRuleSchema).default([]),
});

export type CareerClass = z.infer<typeof careerClassSchema>;
export type CareerEntryRule = z.infer<typeof careerEntryRuleSchema>;
export type Career = z.infer<typeof careerSchema>;
