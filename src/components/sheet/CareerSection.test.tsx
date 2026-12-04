import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "@/store/useCharacterStore";
import { CareerSection } from "./CareerSection";

function makeCharacter(): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, 0]),
  ) as Stats;

  return {
    name: "Bohater",
    race: "człowiek",
    gender: "mężczyzna",
    age: 25,
    height: 175,
    fatePoints: 1,
    charClass: "Wojownik",
    career: "Żołnierz",
    goldCrowns: 10,
    skills: [],
    gear: "",
    notes: "",
    stats,
  };
}

beforeEach(() => {
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
});

describe("CareerSection", () => {
  it("shows a single-action information dialog when no class is eligible", () => {
    characterRepository.insert(makeCharacter());
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <CareerSection />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Żołnierz" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Zmień klasę zawodową..." }),
    );

    expect(screen.getByRole("heading", { name: "Brak dostępnych klas" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "OK" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Anuluj" })).toBeNull();
  });

  it("offers only classes eligible for the current stats", () => {
    const character = makeCharacter();
    character.stats.us = 30;
    characterRepository.insert(character);
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <CareerSection />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Żołnierz" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Zmień klasę zawodową..." }),
    );
    const classSelect = screen.getByLabelText(
      "Dostępne klasy dla obecnych cech:",
    ) as HTMLSelectElement;

    expect(Array.from(classSelect.options).map(({ value }) => value)).toEqual([
      "Ranger",
    ]);
  });
});
