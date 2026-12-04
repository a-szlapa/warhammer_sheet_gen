import { z } from 'zod';
import { diceTableEntrySchema, entryBaseSchema, idSchema } from './common';

export const skillSchema = entryBaseSchema.extend({
  careerIds: z.array(idSchema).default([]),
  raceIds: z.array(idSchema).default([]),
  mandatoryForRaceIds: z.array(idSchema).default([]),
});

export const skillTableSchema = entryBaseSchema.extend({
  careerClass: z.string().min(1),
  entries: z.array(diceTableEntrySchema),
});

export type Skill = z.infer<typeof skillSchema>;
export type SkillTable = z.infer<typeof skillTableSchema>;
