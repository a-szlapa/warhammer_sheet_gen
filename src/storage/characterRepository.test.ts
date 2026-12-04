import { beforeEach, describe, expect, it } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { STAT_KEYS } from "@/rules/stats";
import {
  characterRepository,
  exportAll,
  importAll,
} from "./characterRepository";

const STORAGE_KEY = "bohaterowie.v1";

function makeCharacter(name: string): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, 30]),
  ) as Stats;

  return {
    name,
    race: "człowiek",
    gender: "mężczyzna",
    age: 25,
    height: 175,
    fatePoints: 2,
    charClass: "Wojownik",
    career: "Żołnierz",
    goldCrowns: 10,
    skills: ["Uniki"],
    gear: "Miecz",
    notes: "",
    stats,
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("characterRepository", () => {
  it("lists inserted characters newest first", () => {
    const firstId = characterRepository.insert(makeCharacter("Pierwszy"));
    const secondId = characterRepository.insert(makeCharacter("Drugi"));

    expect(characterRepository.list().map(({ id }) => id)).toEqual([
      secondId,
      firstId,
    ]);
  });

  it("does not reuse ids after deletion", () => {
    const firstId = characterRepository.insert(makeCharacter("Pierwszy"));
    const deletedId = characterRepository.insert(makeCharacter("Usuwany"));
    characterRepository.remove(deletedId);

    const nextId = characterRepository.insert(makeCharacter("Następny"));

    expect(firstId).toBe(1);
    expect(nextId).toBe(3);
  });

  it("applies update patches without replacing other fields", () => {
    const id = characterRepository.insert(makeCharacter("Przed zmianą"));
    characterRepository.update(id, {
      name: "Po zmianie",
      notes: "Nowa notatka",
    });

    expect(characterRepository.get(id)).toMatchObject({
      name: "Po zmianie",
      notes: "Nowa notatka",
      career: "Żołnierz",
      skills: ["Uniki"],
    });
  });

  it("recovers from corrupt stored JSON with an empty repository", () => {
    localStorage.setItem(STORAGE_KEY, "{uszkodzone");

    expect(characterRepository.list()).toEqual([]);
    expect(characterRepository.insert(makeCharacter("Nowy"))).toBe(1);
  });

  it("roundtrips all characters through export and import", () => {
    characterRepository.insert(makeCharacter("Pierwszy"));
    characterRepository.insert(makeCharacter("Drugi"));
    const exported = exportAll();
    localStorage.clear();

    importAll(exported);

    expect(characterRepository.list().map(({ name }) => name)).toEqual([
      "Drugi",
      "Pierwszy",
    ]);
    expect(JSON.parse(exportAll()).nextId).toBe(3);
  });

  it("throws a descriptive error when imported character data is invalid", () => {
    const invalidCharacter = {
      ...makeCharacter("Nieprawidłowy"),
      id: 1,
      race: "ork",
    };

    expect(() =>
      importAll(JSON.stringify({ items: [invalidCharacter] })),
    ).toThrow("nieznaną rasę");
  });
});
