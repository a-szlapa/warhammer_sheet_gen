import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "@/store/useCharacterStore";
import { GearNotesSection } from "./GearNotesSection";

function makeCharacter(): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, 30]),
  ) as Stats;

  return {
    name: "Bohater",
    race: "człowiek",
    gender: "mężczyzna",
    age: 25,
    height: 175,
    fatePoints: 2,
    charClass: "Wojownik",
    career: "Żołnierz",
    goldCrowns: 10,
    skills: [],
    gear: "Miecz i plecak.",
    notes: "Stare notatki",
    stats,
  };
}

beforeEach(() => {
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
});

describe("GearNotesSection", () => {
  it("autosaves notes after the debounce and flushes on button click", () => {
    const id = characterRepository.insert(makeCharacter());
    useCharacterStore.getState().init();
    render(<GearNotesSection />);
    const textarea = screen.getByLabelText("Notatki:") as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: "Autosave" } });
    expect(characterRepository.get(id)?.notes).toBe("Stare notatki");
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(characterRepository.get(id)?.notes).toBe("Autosave");

    fireEvent.change(textarea, { target: { value: "Zapis natychmiastowy" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Zapisz zmiany w bazie" }),
    );
    expect(characterRepository.get(id)?.notes).toBe("Zapis natychmiastowy");
    expect(screen.getByRole("status").textContent).toBe("Zapisano ✓");
  });
});
