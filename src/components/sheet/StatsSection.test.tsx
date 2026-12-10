import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { STAT_KEYS } from "@/rules/stats";
import { resetRng, setRng } from "@/rules/engine";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "@/store/useCharacterStore";
import { StatsSection } from "./StatsSection";

function makeCharacter(charClass: "Wojownik" | "Ranger" = "Wojownik"): NewCharacter {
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
    charClass,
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
  resetRng();
  localStorage.clear();
  useCharacterStore.setState({ characters: [], selectedId: null });
});

describe("StatsSection", () => {
  it("adds a career bonus to the displayed stat without changing its base value", () => {
    const character = makeCharacter();
    character.career = "Zabijaka";
    const id = characterRepository.insert(character);
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <StatsSection />
      </DialogProvider>,
    );

    expect(
      screen.getByRole("button", {
        name: "Zmień cechę WW: 40 (30 + 10, Zabijaka)",
      }).textContent,
    ).toBe("40");
    const wwLabel = screen.getByText("WW", { exact: true });
    const wwCell = wwLabel.parentElement?.parentElement;
    if (!wwCell) {
      throw new Error("Nie znaleziono komórki cechy WW.");
    }
    expect(
      within(wwCell).getByText("30 + 10 = 40 (Zabijaka)"),
    ).toBeTruthy();
    expect(characterRepository.get(id)?.stats.ww).toBe(30);
  });

  it("shows a rerolled stat value immediately from the updated store", () => {
    setRng(() => 0.999999);
    characterRepository.insert(makeCharacter());
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <StatsSection />
      </DialogProvider>,
    );

    const wwLabel = screen.getByText("WW", { exact: true });
    const wwCell = wwLabel.parentElement?.parentElement;
    if (!wwCell) {
      throw new Error("Nie znaleziono komórki cechy WW.");
    }
    const wwButton = within(wwCell).getByRole("button");
    fireEvent.click(wwButton);
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: "Wylosuj ponownie (2K10+20, min. 30)",
      }),
    );

    expect(wwButton.textContent).toBe("50");
    expect(characterRepository.get(1)?.stats.ww).toBe(40);
  });

  it("confirms before rerolling all stats and explains class minimums", async () => {
    setRng(() => 0.999999);
    characterRepository.insert(makeCharacter());
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <StatsSection />
      </DialogProvider>,
    );

    expect(
      screen.getByText(
        "Wymagania klasy Wojownik: WW ≥ 30 — losowanie nie zejdzie poniżej tych wartości.",
      ),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Przelosuj wszystkie statystyki" }),
    );
    expect(
      screen.getByText(
        "Ta operacja zastąpi wszystkie ręcznie zmienione wartości statystyk.",
      ),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Przelosuj" }));
    await waitFor(() => {
      expect(characterRepository.get(1)?.stats).not.toEqual(makeCharacter().stats);
    });
  });

  it("blocks manual Ranger US values below 30 in both the prompt and store", async () => {
    const id = characterRepository.insert(makeCharacter("Ranger"));
    useCharacterStore.getState().init();
    const result = useCharacterStore.getState().setStat("us", 25);
    expect(result).toEqual({
      ok: false,
      reason: "Klasa Ranger wymaga US ≥ 30.",
    });

    render(
      <DialogProvider>
        <StatsSection />
      </DialogProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Zmień cechę US: 30" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    const input = screen.getByLabelText("Nowa wartość dla US (min. 30):");
    expect(input).toHaveProperty("min", "30");
    fireEvent.change(input, { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(
      await screen.findByText("Wpisz liczbę całkowitą z zakresu 30–200."),
    ).toBeTruthy();
    expect(characterRepository.get(id)?.stats.us).toBe(30);
  });

});
