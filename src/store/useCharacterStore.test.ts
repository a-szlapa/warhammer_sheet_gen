import { beforeEach, describe, expect, it } from "vitest";
import type { ClassName, NewCharacter, Stats } from "@/types";
import { checkClassEligibility } from "@/rules/engine";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "./useCharacterStore";

function makeCharacter(
  charClass: ClassName,
  statValue = 40,
): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, statValue]),
  ) as Stats;

  return {
    name: "Testowa postać",
    race: "człowiek",
    gender: "mężczyzna",
    age: 25,
    height: 175,
    fatePoints: 2,
    charClass,
    career: "Żołnierz",
    goldCrowns: 10,
    skills: [],
    gear: "Miecz",
    notes: "",
    stats,
  };
}

function selectCharacter(
  charClass: ClassName = "Wojownik",
  statValue = 40,
): number {
  const id = characterRepository.insert(makeCharacter(charClass, statValue));
  useCharacterStore.getState().init();
  return id;
}

function selectedCharacter() {
  const { characters, selectedId } = useCharacterStore.getState();
  const character = characters.find(({ id }) => id === selectedId);
  if (!character) {
    throw new Error("Nie wybrano postaci.");
  }
  return character;
}

beforeEach(() => {
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
});

describe("useCharacterStore stat actions", () => {
  it("rejects a stat below its class minimum and persists a value at the minimum", () => {
    const id = selectCharacter("Ranger");
    const store = useCharacterStore.getState();

    expect(store.setStat("us", 25)).toEqual({
      ok: false,
      reason: "Klasa Ranger wymaga US ≥ 30.",
    });
    expect(selectedCharacter().stats.us).toBe(40);
    expect(characterRepository.get(id)?.stats.us).toBe(40);

    expect(useCharacterStore.getState().setStat("us", 30)).toEqual({
      ok: true,
    });
    expect(selectedCharacter().stats.us).toBe(30);
    expect(characterRepository.get(id)?.stats.us).toBe(30);
    expect(useCharacterStore.getState().selectedId).toBe(id);
  });

  it("rerolls a Ranger's US at or above 30 over 200 runs", () => {
    selectCharacter("Ranger");

    for (let run = 0; run < 200; run += 1) {
      expect(useCharacterStore.getState().rerollStat("us")).toEqual({
        ok: true,
      });
      expect(selectedCharacter().stats.us).toBeGreaterThanOrEqual(30);
    }
  });

  it("keeps all stats eligible over 100 rerolls for every class", () => {
    const id = selectCharacter();
    const classes: ClassName[] = ["Wojownik", "Ranger", "Łotr", "Uczony"];

    for (const charClass of classes) {
      characterRepository.update(id, { charClass });
      useCharacterStore.getState().init();

      for (let run = 0; run < 100; run += 1) {
        expect(useCharacterStore.getState().rerollAllStats()).toEqual({
          ok: true,
        });
        const character = selectedCharacter();
        expect(character.charClass).toBe(charClass);
        expect(
          checkClassEligibility(
            character.race,
            character.stats,
            charClass,
          ).ok,
        ).toBe(true);
      }
    }
  });

  it("rejects non-integer and out-of-range stat values without changing them", () => {
    selectCharacter();
    const original = selectedCharacter().stats.ww;

    expect(useCharacterStore.getState().setStat("ww", 20.5).ok).toBe(false);
    expect(useCharacterStore.getState().setStat("ww", 201).ok).toBe(false);
    expect(selectedCharacter().stats.ww).toBe(original);
  });
});

describe("useCharacterStore age and class actions", () => {
  it("accepts only manual ages from 16 through 300", () => {
    const id = selectCharacter();
    const store = useCharacterStore.getState();

    expect(store.setAge(15)).toEqual({
      ok: false,
      reason: "Wiek musi mieścić się w przedziale 16–300 lat.",
    });
    expect(store.setAge(301)).toEqual({
      ok: false,
      reason: "Wiek musi mieścić się w przedziale 16–300 lat.",
    });
    expect(store.setAge(15.5).ok).toBe(false);
    expect(store.setAge(300.5).ok).toBe(false);
    expect(selectedCharacter().age).toBe(25);

    expect(useCharacterStore.getState().setAge(16)).toEqual({ ok: true });
    expect(characterRepository.get(id)?.age).toBe(16);
    expect(useCharacterStore.getState().setAge(300)).toEqual({ ok: true });
    expect(selectedCharacter().age).toBe(300);
  });

  it("rerolls age and guards class changes against ineligible stats", () => {
    const id = selectCharacter("Wojownik", 20);
    const before = selectedCharacter();

    expect(useCharacterStore.getState().changeClass("Ranger")).toEqual({
      ok: false,
      reason: "Wymaga US >= 30",
    });
    expect(selectedCharacter().charClass).toBe("Wojownik");

    characterRepository.update(id, { stats: { ...before.stats, us: 30 } });
    useCharacterStore.getState().init();
    expect(useCharacterStore.getState().changeClass("Ranger")).toEqual({
      ok: true,
    });
    expect(characterRepository.get(id)?.charClass).toBe("Ranger");

    expect(useCharacterStore.getState().rerollAge("młody")).toEqual({
      ok: true,
    });
    expect(selectedCharacter().age).toBeGreaterThanOrEqual(16);
  });

  it("returns a failure for the requested actions when no character is selected", () => {
    const failure = { ok: false, reason: "Brak wybranej postaci." };
    const store = useCharacterStore.getState();

    expect(store.rerollStat("ww")).toEqual(failure);
    expect(store.setStat("ww", 30)).toEqual(failure);
    expect(store.rerollAllStats()).toEqual(failure);
    expect(store.rerollAge("młody")).toEqual(failure);
    expect(store.setAge(16)).toEqual(failure);
    expect(store.changeClass("Ranger")).toEqual(failure);
  });
});
