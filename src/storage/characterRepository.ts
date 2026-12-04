import type { Character, NewCharacter } from "@/types";
import { CLASS_NAMES, RACE_KEYS, STAT_KEYS } from "@/rules/stats";

const STORAGE_KEY = "bohaterowie.v1";
const RACE_VALUES: readonly string[] = RACE_KEYS;
const CLASS_VALUES: readonly string[] = CLASS_NAMES;
const GENDER_VALUES: readonly string[] = ["mężczyzna", "kobieta"];

interface StoredData {
  nextId: number;
  items: Character[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasNumericStats(value: unknown): boolean {
  return (
    isObject(value) &&
    STAT_KEYS.every(
      ({ key }) =>
        typeof value[key] === "number" && Number.isFinite(value[key]),
    )
  );
}

function isCharacter(value: unknown): value is Character {
  return (
    isObject(value) &&
    typeof value.id === "number" &&
    Number.isFinite(value.id) &&
    typeof value.name === "string" &&
    typeof value.race === "string" &&
    RACE_VALUES.includes(value.race) &&
    typeof value.gender === "string" &&
    GENDER_VALUES.includes(value.gender) &&
    typeof value.age === "number" &&
    Number.isFinite(value.age) &&
    typeof value.height === "number" &&
    Number.isFinite(value.height) &&
    typeof value.fatePoints === "number" &&
    Number.isFinite(value.fatePoints) &&
    typeof value.charClass === "string" &&
    CLASS_VALUES.includes(value.charClass) &&
    typeof value.career === "string" &&
    typeof value.goldCrowns === "number" &&
    Number.isFinite(value.goldCrowns) &&
    Array.isArray(value.skills) &&
    value.skills.every((skill) => typeof skill === "string") &&
    typeof value.gear === "string" &&
    typeof value.notes === "string" &&
    hasNumericStats(value.stats)
  );
}

function isStoredData(value: unknown): value is StoredData {
  return (
    isObject(value) &&
    typeof value.nextId === "number" &&
    Number.isFinite(value.nextId) &&
    Array.isArray(value.items) &&
    value.items.every(isCharacter)
  );
}

function cloneCharacter(character: Character): Character {
  return {
    ...character,
    skills: [...character.skills],
    stats: { ...character.stats },
  };
}

/** Storage-backed CRUD operations for characters. */
export interface CharacterRepository {
  list(): Character[];
  get(id: number): Character | null;
  insert(data: NewCharacter): number;
  update(id: number, data: Partial<NewCharacter>): void;
  remove(id: number): void;
}

/** Persists characters in localStorage using an incrementing id sequence. */
export class LocalStorageCharacterRepository implements CharacterRepository {
  private read(): StoredData {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { nextId: 1, items: [] };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { nextId: 1, items: [] };
    }

    if (!isStoredData(parsed)) {
      return { nextId: 1, items: [] };
    }

    const maxId = parsed.items.reduce(
      (max, character) => Math.max(max, character.id),
      0,
    );
    return {
      nextId: Math.max(1, parsed.nextId, maxId + 1),
      items: parsed.items.map(cloneCharacter),
    };
  }

  private write(data: StoredData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      throw new Error("Nie udało się zapisać danych postaci w pamięci lokalnej.");
    }
  }

  /** Returns all characters newest first. */
  list(): Character[] {
    return this.read()
      .items.sort((a, b) => b.id - a.id)
      .map(cloneCharacter);
  }

  /** Returns one character by id, or null when it does not exist. */
  get(id: number): Character | null {
    const character = this.read().items.find((item) => item.id === id);
    return character ? cloneCharacter(character) : null;
  }

  /** Inserts a character and returns its new, never-reused id. */
  insert(data: NewCharacter): number {
    const stored = this.read();
    const id = stored.nextId;
    stored.items.push({ ...data, id, skills: [...data.skills], stats: { ...data.stats } });
    this.write({ nextId: id + 1, items: stored.items });
    return id;
  }

  /** Applies a partial update to an existing character. */
  update(id: number, data: Partial<NewCharacter>): void {
    const stored = this.read();
    const index = stored.items.findIndex((item) => item.id === id);
    if (index === -1) {
      return;
    }

    const character = stored.items[index];
    stored.items[index] = {
      ...character,
      ...data,
      skills: data.skills ? [...data.skills] : [...character.skills],
      stats: data.stats ? { ...data.stats } : { ...character.stats },
    };
    this.write(stored);
  }

  /** Removes a character by id. */
  remove(id: number): void {
    const stored = this.read();
    const items = stored.items.filter((item) => item.id !== id);
    if (items.length !== stored.items.length) {
      this.write({ ...stored, items });
    }
  }

  /** Exports the stored data as pretty-printed JSON. */
  exportAll(): string {
    return JSON.stringify(this.read(), null, 2);
  }

  /** Validates and replaces all stored characters from JSON. */
  importAll(json: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new Error("Nieprawidłowy plik danych postaci: błędny format JSON.");
    }

    if (!isObject(parsed) || !Array.isArray(parsed.items)) {
      throw new Error(
        'Nieprawidłowy plik danych postaci: pole "items" musi być tablicą.',
      );
    }

    for (const [index, item] of parsed.items.entries()) {
      if (
        !isObject(item) ||
        typeof item.id !== "number" ||
        !Number.isFinite(item.id)
      ) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma błędne id.`,
        );
      }
      if (typeof item.race !== "string" || !RACE_VALUES.includes(item.race)) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma nieznaną rasę.`,
        );
      }
      if (
        typeof item.charClass !== "string" ||
        !CLASS_VALUES.includes(item.charClass)
      ) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma nieznaną klasę.`,
        );
      }
      if (
        typeof item.gender !== "string" ||
        !GENDER_VALUES.includes(item.gender)
      ) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma nieznaną płeć.`,
        );
      }
      if (!hasNumericStats(item.stats)) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma błędne statystyki.`,
        );
      }
      if (!isCharacter(item)) {
        throw new Error(
          `Nieprawidłowy plik danych postaci: postać ${index + 1} ma niekompletne dane.`,
        );
      }
    }

    const items = parsed.items as Character[];
    const maxId = items.reduce((max, character) => Math.max(max, character.id), 0);
    this.write({ nextId: Math.max(1, maxId + 1), items });
  }
}

export const characterRepository = new LocalStorageCharacterRepository();

/** Exports all persisted characters as formatted JSON. */
export function exportAll(): string {
  return characterRepository.exportAll();
}

/** Replaces persisted characters with validated JSON data. */
export function importAll(json: string): void {
  characterRepository.importAll(json);
}
