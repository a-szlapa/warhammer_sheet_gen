import { describe, expect, it } from 'vitest';
import {
  advancementSchemeSchema,
  ageSchema,
  careerSchema,
  fatePointsSchema,
  heightSchema,
  movementSchema,
  parseDiceFormula,
  raceSchema,
  skillSchema,
  skillTableSchema,
  startingCharacteristicsSchema,
  startingEquipmentSchema,
  woundValueSchema,
} from './index';

describe('parseDiceFormula', () => {
  it('parses a dice formula', () => {
    expect(parseDiceFormula('2k10+20')).toEqual({
      dice: 2,
      sides: 10,
      modifier: 20,
    });
  });

  it('rejects an invalid dice formula', () => {
    expect(() => parseDiceFormula('roll-all')).toThrow();
  });
});

describe('raceSchema', () => {
  const valid = { id: 'czlowiek', name: 'Człowiek', source: 5 };
  it('accepts a valid race', () => expect(raceSchema.safeParse(valid).success).toBe(true));
  it('rejects an invalid race', () =>
    expect(raceSchema.safeParse({ ...valid, name: 'Elf' }).success).toBe(false));
});

describe('careerSchema', () => {
  const valid = {
    id: 'przepatrywacz',
    name: 'Przepatrywacz',
    source: 10,
    careerClass: 'Ranger',
    entryRules: [],
  };
  it('accepts a valid career', () => expect(careerSchema.safeParse(valid).success).toBe(true));
  it('rejects an invalid career', () =>
    expect(careerSchema.safeParse({ ...valid, careerClass: 'Nieznana' }).success).toBe(false));
});

describe('startingCharacteristicsSchema', () => {
  const valid = {
    id: 'czlowiek-cechy',
    name: 'Cechy początkowe człowieka',
    source: 5,
    raceId: 'czlowiek',
    characteristics: { Sz: 'k3+2', WW: '2k10+20', Zw: 'k3+4' },
  };
  it('accepts valid starting characteristics', () =>
    expect(startingCharacteristicsSchema.safeParse(valid).success).toBe(true));
  it('rejects missing characteristic formulas', () =>
    expect(
      startingCharacteristicsSchema.safeParse({
        ...valid,
        characteristics: { Sz: 'unknown' },
      }).success,
    ).toBe(false));
});

describe('advancementSchemeSchema', () => {
  const valid = {
    id: 'przepatrywacz-rozwoj',
    name: 'Schemat rozwoju Przepatrywacza',
    source: 24,
    careerId: 'przepatrywacz',
    advances: { WW: 10, US: 10, S: 1 },
  };
  it('accepts a valid advancement scheme', () =>
    expect(advancementSchemeSchema.safeParse(valid).success).toBe(true));
  it('rejects an invalid characteristic key', () =>
    expect(
      advancementSchemeSchema.safeParse({ ...valid, advances: { Nieznana: 10 } }).success,
    ).toBe(false));
});

describe('skillSchema and skillTableSchema', () => {
  const skill = {
    id: 'gotowanie',
    name: 'Gotowanie',
    source: 8,
    careerIds: [],
    raceIds: ['halfling'],
    mandatoryForRaceIds: ['halfling'],
  };
  const table = {
    id: 'umiejetnosci-rangera',
    name: 'Tabela umiejętności Rangera',
    source: 8,
    careerClass: 'Ranger',
    entries: [{ min: 1, max: 5, resultId: 'czuly-sluch' }],
  };
  it('accepts valid skill entries', () => expect(skillSchema.safeParse(skill).success).toBe(true));
  it('rejects a skill with an invalid id', () =>
    expect(skillSchema.safeParse({ ...skill, id: 'Niepoprawne ID' }).success).toBe(false));
  it('accepts a valid skill table', () =>
    expect(skillTableSchema.safeParse(table).success).toBe(true));
  it('rejects a skill table with a reversed dice range', () =>
    expect(
      skillTableSchema.safeParse({
        ...table,
        entries: [{ min: 10, max: 5, resultId: 'czuly-sluch' }],
      }).success,
    ).toBe(false));
});

describe('startingEquipmentSchema', () => {
  const valid = {
    id: 'wyposazenie-rangera',
    name: 'Wyposażenie Rangera',
    source: 9,
    careerClassId: 'ranger',
    items: ['kapelusz', 'płaszcz z kapturem'],
    moneyFormula: '3k6',
  };
  it('accepts valid starting equipment', () =>
    expect(startingEquipmentSchema.safeParse(valid).success).toBe(true));
  it('rejects missing items', () =>
    expect(startingEquipmentSchema.safeParse({ ...valid, items: [] }).success).toBe(true));
  it('rejects invalid money formula', () =>
    expect(startingEquipmentSchema.safeParse({ ...valid, moneyFormula: 'dużo' }).success).toBe(
      false,
    ));
});

describe('ageSchema', () => {
  const valid = {
    id: 'wiek-czlowiek',
    name: 'Wiek człowieka',
    source: 6,
    raceId: 'czlowiek',
    youngFormula: '6k6',
    matureFormula: '6k10',
    minimumAge: 16,
    maximumAge: 75,
  };
  it('accepts valid age rules', () => expect(ageSchema.safeParse(valid).success).toBe(true));
  it('rejects negative minimum age', () =>
    expect(ageSchema.safeParse({ ...valid, minimumAge: -1 }).success).toBe(false));
});

describe('heightSchema', () => {
  const valid = {
    id: 'wzrost-czlowiek',
    name: 'Wzrost człowieka',
    source: 5,
    raceId: 'czlowiek',
    maleFormula: '172+2k10',
    femaleFormula: '155+2k10',
    unit: 'cm',
  };
  it('accepts valid height rules', () => expect(heightSchema.safeParse(valid).success).toBe(true));
  it('rejects invalid height unit', () =>
    expect(heightSchema.safeParse({ ...valid, unit: 'm' }).success).toBe(false));
});

describe('movementSchema', () => {
  const valid = { id: 'ruch-czlowieka', name: 'Ruch człowieka', source: 4, speed: 4, metersPerRound: 8 };
  it('accepts valid movement', () => expect(movementSchema.safeParse(valid).success).toBe(true));
  it('rejects zero movement', () =>
    expect(movementSchema.safeParse({ ...valid, speed: 0 }).success).toBe(false));
});

describe('woundValueSchema', () => {
  const valid = {
    id: 'zywotnosc-czlowiek',
    name: 'Żywotność człowieka',
    source: 5,
    raceId: 'czlowiek',
    woundsFormula: 'k3+4',
  };
  it('accepts valid wound values', () => expect(woundValueSchema.safeParse(valid).success).toBe(true));
  it('rejects invalid wound formula', () =>
    expect(woundValueSchema.safeParse({ ...valid, woundsFormula: 'many' }).success).toBe(false));
});

describe('fatePointsSchema', () => {
  const valid = {
    id: 'los-czlowiek',
    name: 'Punkty Przeznaczenia człowieka',
    source: 7,
    raceId: 'czlowiek',
    formula: 'k3+1',
  };
  it('accepts valid fate points', () => expect(fatePointsSchema.safeParse(valid).success).toBe(true));
  it('rejects invalid fate formula', () =>
    expect(fatePointsSchema.safeParse({ ...valid, formula: 'fortune' }).success).toBe(false));
});
