import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import {
  advancementSchemeSchema,
  ageSchema,
  careerSchema,
  fatePointsSchema,
  heightSchema,
  movementSchema,
  raceSchema,
  skillSchema,
  skillTableSchema,
  startingCharacteristicsSchema,
  startingEquipmentSchema,
  woundValueSchema,
} from '../src/index';

const dataDirectory = resolve(process.cwd(), '../../data');

function readArray(fileName: string): unknown[] {
  const value = JSON.parse(readFileSync(resolve(dataDirectory, fileName), 'utf8')) as unknown;
  if (!Array.isArray(value)) {
    throw new Error(`${fileName} musi zawierać tablicę`);
  }
  return value;
}

function readObject(fileName: string): Record<string, unknown> {
  const value = JSON.parse(readFileSync(resolve(dataDirectory, fileName), 'utf8')) as unknown;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${fileName} musi zawierać obiekt`);
  }
  return value as Record<string, unknown>;
}

function validateArray(fileName: string, schema: z.ZodType, label: string): number {
  const entries = readArray(fileName);
  let count = 0;
  for (const [index, entry] of entries.entries()) {
    const result = schema.safeParse(entry);
    if (!result.success) {
      console.error(`${fileName}[${index}] nie jest poprawne (${label})`);
      console.error(z.treeifyError(result.error));
      throw new Error(`Walidacja ${fileName} nie powiodła się`);
    }
    count += 1;
  }
  return count;
}

function validateObjectArray(
  fileName: string,
  property: string,
  schema: z.ZodType,
  label: string,
): number {
  const object = readObject(fileName);
  const entries = object[property];
  if (!Array.isArray(entries)) {
    throw new Error(`${fileName}.${property} musi zawierać tablicę`);
  }
  for (const [index, entry] of entries.entries()) {
    const result = schema.safeParse(entry);
    if (!result.success) {
      console.error(`${fileName}.${property}[${index}] nie jest poprawne (${label})`);
      console.error(z.treeifyError(result.error));
      throw new Error(`Walidacja ${fileName} nie powiodła się`);
    }
  }
  return entries.length;
}

let validated = 0;
validated += validateArray('races.json', raceSchema, 'rasa');
validated += validateArray('starting-characteristics.json', startingCharacteristicsSchema, 'cechy początkowe');
validated += validateArray('careers.json', careerSchema, 'profesja');
validated += validateArray('career-tables.json', careerSchema, 'tabela profesji');
validated += validateArray('advance-schemes.json', advancementSchemeSchema, 'schemat rozwoju');

const skills = readObject('skills.json');
const skillEntries = skills.skills;
const skillTableEntries = skills.tables;
if (!Array.isArray(skillEntries) || !Array.isArray(skillTableEntries)) {
  throw new Error('skills.json musi zawierać pola skills i tables');
}
for (const [index, entry] of skillEntries.entries()) {
  const result = skillSchema.safeParse(entry);
  if (!result.success) {
    console.error(`skills.json.skills[${index}] nie jest poprawne`);
    console.error(z.treeifyError(result.error));
    throw new Error('Walidacja skills.json nie powiodła się');
  }
  validated += 1;
}
for (const [index, entry] of skillTableEntries.entries()) {
  const result = skillTableSchema.safeParse(entry);
  if (!result.success) {
    console.error(`skills.json.tables[${index}] nie jest poprawne`);
    console.error(z.treeifyError(result.error));
    throw new Error('Walidacja skills.json nie powiodła się');
  }
  validated += 1;
}

validated += validateArray('equipment-and-money.json', startingEquipmentSchema, 'wyposażenie początkowe');
validated += validateObjectArray('random-details.json', 'ages', ageSchema, 'wiek');
validated += validateObjectArray('random-details.json', 'heights', heightSchema, 'wzrost');
validated += validateArray('movement.json', movementSchema, 'ruch');
validated += validateArray('wounds.json', woundValueSchema, 'żywotność');
validated += validateArray('fate.json', fatePointsSchema, 'punkty przeznaczenia');

console.log(`Zweryfikowano poprawność ${validated} wpisów danych.`);
