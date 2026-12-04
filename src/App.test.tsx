import { StrictMode } from "react";
import {
  act,
  cleanup,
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
import App from "./App";

function makeCharacter(name: string): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, 40]),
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

function renderApp() {
  return render(
    <StrictMode>
      <DialogProvider>
        <App />
      </DialogProvider>
    </StrictMode>,
  );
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

describe("App", () => {
  it("initializes newest-first, preserves selection through edits, and reloads persisted characters", async () => {
    characterRepository.insert(makeCharacter("Starsza"));
    characterRepository.insert(makeCharacter("Nowsza"));

    const view = renderApp();
    const newestTitle = "Nowsza — Człowiek (Żołnierz)";
    const newestOption = await screen.findByRole("option", {
      name: newestTitle,
    });

    expect(newestOption.getAttribute("aria-selected")).toBe("true");
    expect(document.title).toBe(
      "Generator Postaci — Warhammer Fantasy Roleplay",
    );

    const selectedId = useCharacterStore.getState().selectedId;
    if (selectedId === null) {
      throw new Error("Nie wybrano postaci podczas inicjalizacji.");
    }

    act(() => {
      useCharacterStore.getState().setName("Zofia");
      useCharacterStore.getState().setCareer("Skryba");
      useCharacterStore.getState().setNotes("Trwała notatka");
    });
    await screen.findByRole("option", {
      name: "Zofia — Człowiek (Skryba)",
    });
    expect(useCharacterStore.getState().selectedId).toBe(selectedId);

    act(() => {
      useCharacterStore.getState().create(makeCharacter("Najnowsza"));
    });
    const createdId = useCharacterStore.getState().selectedId;
    expect(createdId).not.toBeNull();
    expect(
      (await screen.findByRole("option", {
        name: "Najnowsza — Człowiek (Żołnierz)",
      })).getAttribute("aria-selected"),
    ).toBe("true");

    if (createdId === null) {
      throw new Error("Nie utworzono postaci.");
    }
    act(() => {
      useCharacterStore.getState().remove(createdId);
    });
    await waitFor(() => {
      expect(useCharacterStore.getState().selectedId).toBe(selectedId);
      expect(screen.queryByRole("option", { name: /Najnowsza —/ })).toBeNull();
    });

    view.unmount();
    useCharacterStore.setState({ characters: [], selectedId: null });
    renderApp();

    expect(
      (await screen.findByRole("option", {
        name: "Zofia — Człowiek (Skryba)",
      })).getAttribute("aria-selected"),
    ).toBe("true");
    expect(characterRepository.get(selectedId)?.notes).toBe("Trwała notatka");
  });

  it("renders the empty-state prompt when no character is selected", async () => {
    renderApp();

    expect(
      await screen.findByText(
        "Kliknij „+ Stwórz nową”, aby wylosować pierwszą postać.",
      ),
    ).toBeTruthy();
  });
});
