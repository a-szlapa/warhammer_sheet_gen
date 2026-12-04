import { create } from "zustand";
import type {
  AgeGroup,
  Character,
  ClassName,
  NewCharacter,
  StatKey,
} from "@/types";
import { CLASSES } from "@/rules/classes";
import {
  checkClassEligibility,
  generateAge,
  generateSkills,
  getStatMinimums,
  MAX_MANUAL_AGE,
  MIN_AGE,
  rollCareer,
  rollStatWithMin,
  rollStatsForClass,
} from "@/rules/engine";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";

export type ActionResult = { ok: true } | { ok: false; reason: string };

interface CharacterStoreState {
  characters: Character[];
  selectedId: number | null;
  init: () => void;
  select: (id: number | null) => void;
  create: (data: NewCharacter) => void;
  update: (id: number, patch: Partial<NewCharacter>) => void;
  remove: (id: number) => void;
  rerollStat: (key: StatKey) => ActionResult;
  rerollAllStats: () => ActionResult;
  setStat: (key: StatKey, value: number) => ActionResult;
  rerollAge: (group: AgeGroup) => ActionResult;
  setAge: (age: number) => ActionResult;
  rerollSkills: () => void;
  rerollCareer: () => void;
  setCareer: (name: string) => void;
  changeClass: (newClass: ClassName) => ActionResult;
  setName: (name: string) => void;
  setNotes: (notes: string) => void;
  setNameAndNotes: (name: string, notes: string) => void;
}

/** Zustand state for repository-backed character editing. */
export const useCharacterStore = create<CharacterStoreState>((set, get) => {
  const selectedCharacter = (): Character | null => {
    const { characters, selectedId } = get();
    return characters.find((character) => character.id === selectedId) ?? null;
  };

  const persistSelected = (patch: Partial<NewCharacter>): void => {
    const character = selectedCharacter();
    if (!character) {
      return;
    }

    characterRepository.update(character.id, patch);
    set({ characters: characterRepository.list() });
  };

  return {
    characters: [],
    selectedId: null,

    init: () => {
      const characters = characterRepository.list();
      set({ characters, selectedId: characters[0]?.id ?? null });
    },

    select: (id) => set({ selectedId: id }),

    create: (data) => {
      const id = characterRepository.insert(data);
      set({ characters: characterRepository.list(), selectedId: id });
    },

    update: (id, patch) => {
      characterRepository.update(id, patch);
      set({ characters: characterRepository.list() });
    },

    remove: (id) => {
      characterRepository.remove(id);
      const characters = characterRepository.list();
      set({ characters, selectedId: characters[0]?.id ?? null });
    },

    rerollStat: (key) => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }

      const minimum = getStatMinimums(
        character.race,
        character.charClass,
      )[key] ?? 0;
      const value = rollStatWithMin(character.race, key, minimum);
      if (value === null) {
        return {
          ok: false,
          reason:
            "Nie da się wylosować tej cechy tak, by spełnić wymagania klasy.",
        };
      }

      persistSelected({ stats: { ...character.stats, [key]: value } });
      return { ok: true };
    },

    rerollAllStats: () => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }

      const stats = rollStatsForClass(character.race, character.charClass);
      if (stats === null) {
        return {
          ok: false,
          reason: "Nie da się wylosować cech spełniających wymagania klasy.",
        };
      }

      persistSelected({ stats });
      return { ok: true };
    },

    setStat: (key, value) => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }
      if (!Number.isInteger(value) || value < 0 || value > 200) {
        return {
          ok: false,
          reason: "Wartość cechy musi być liczbą całkowitą z przedziału 0–200.",
        };
      }

      const minimum = getStatMinimums(
        character.race,
        character.charClass,
      )[key];
      if (minimum !== undefined && value < minimum) {
        const short = STAT_KEYS.find((stat) => stat.key === key)!.short;
        return {
          ok: false,
          reason: `Klasa ${character.charClass} wymaga ${short} ≥ ${minimum}.`,
        };
      }

      persistSelected({ stats: { ...character.stats, [key]: value } });
      return { ok: true };
    },

    rerollAge: (group) => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }

      persistSelected({ age: generateAge(character.race, group) });
      return { ok: true };
    },

    setAge: (age) => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }
      if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_MANUAL_AGE) {
        return {
          ok: false,
          reason: `Wiek musi mieścić się w przedziale ${MIN_AGE}–${MAX_MANUAL_AGE} lat.`,
        };
      }

      persistSelected({ age });
      return { ok: true };
    },

    rerollSkills: () => {
      const character = selectedCharacter();
      if (!character) {
        return;
      }

      persistSelected({
        skills: generateSkills(
          character.race,
          character.age,
          character.charClass,
        ),
      });
    },

    rerollCareer: () => {
      const character = selectedCharacter();
      if (!character) {
        return;
      }

      persistSelected({
        career: rollCareer(character.race, character.charClass),
      });
    },

    setCareer: (name) => persistSelected({ career: name }),

    changeClass: (newClass) => {
      const character = selectedCharacter();
      if (!character) {
        return { ok: false, reason: "Brak wybranej postaci." };
      }

      const eligibility = checkClassEligibility(
        character.race,
        character.stats,
        newClass,
      );
      if (!eligibility.ok) {
        return { ok: false, reason: eligibility.reason };
      }

      persistSelected({
        charClass: newClass,
        career: rollCareer(character.race, newClass),
        gear: CLASSES[newClass].gear,
      });
      return { ok: true };
    },

    setName: (name) => persistSelected({ name: name.trim() }),

    setNotes: (notes) => persistSelected({ notes }),

    setNameAndNotes: (name, notes) => {
      get().setName(name);
      get().setNotes(notes);
    },
  };
});

/** Selects the currently selected character from the store. */
export function useSelectedCharacter(): Character | null {
  return useCharacterStore(
    (state) =>
      state.characters.find(
        (character) => character.id === state.selectedId,
      ) ?? null,
  );
}
