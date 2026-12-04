import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "@/store/useCharacterStore";
import { Sidebar } from "./Sidebar";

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
    skills: [],
    gear: "Miecz",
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

function renderSidebar() {
  return render(
    <DialogProvider>
      <Sidebar />
    </DialogProvider>,
  );
}

describe("Sidebar", () => {
  it("shows an empty state and opens the new-character dialog", () => {
    renderSidebar();

    expect(screen.getByText("Brak zapisanych postaci.")).toBeTruthy();
    expect(
      (screen.getByRole("button", {
        name: "Usuń zaznaczoną",
      }) as HTMLButtonElement).disabled,
    ).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "+ Stwórz nową" }));
    expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("heading", { name: "Stwórz nową postać" })).toBeTruthy();
  });

  it("selects with clicks and arrow keys, and confirms before removal", async () => {
    characterRepository.insert(makeCharacter("Starsza"));
    characterRepository.insert(makeCharacter("Nowsza"));
    useCharacterStore.getState().init();
    renderSidebar();

    const newest = screen.getByRole("option", {
      name: "Nowsza — Człowiek (Żołnierz)",
    });
    const oldest = screen.getByRole("option", {
      name: "Starsza — Człowiek (Żołnierz)",
    });
    expect(newest.getAttribute("title")).toBe(
      "Nowsza — Człowiek (Żołnierz)",
    );
    expect(newest.getAttribute("aria-selected")).toBe("true");

    fireEvent.click(oldest);
    expect(oldest.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(oldest, { key: "ArrowUp" });
    expect(newest.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(newest);

    fireEvent.click(screen.getByRole("button", { name: "Usuń zaznaczoną" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Nie" }));
    expect(screen.getAllByRole("option")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Usuń zaznaczoną" }));
    fireEvent.click(screen.getByRole("button", { name: "Tak" }));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    expect(
      screen.getByRole("option", { name: "Starsza — Człowiek (Żołnierz)" })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });
});
