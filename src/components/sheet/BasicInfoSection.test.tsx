import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { NewCharacter, Stats } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { resetRng, setRng } from "@/rules/engine";
import { STAT_KEYS } from "@/rules/stats";
import { characterRepository } from "@/storage/characterRepository";
import { useCharacterStore } from "@/store/useCharacterStore";
import { BasicInfoSection } from "./BasicInfoSection";

function makeCharacter(name: string): NewCharacter {
  const stats = Object.fromEntries(
    STAT_KEYS.map(({ key }) => [key, 30]),
  ) as Stats;

  return {
    name,
    race: "człowiek",
    gender: "kobieta",
    age: 25,
    height: 160,
    fatePoints: 2,
    charClass: "Uczony",
    career: "Skryba",
    goldCrowns: 12,
    skills: ["Uniki"],
    gear: "",
    notes: "Notatka robocza",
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

describe("BasicInfoSection", () => {
  it("commits a trimmed name without overwriting notes", async () => {
    const id = characterRepository.insert(makeCharacter("Ewa"));
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <BasicInfoSection />
      </DialogProvider>,
    );

    const nameInput = screen.getByLabelText("Imię:") as HTMLInputElement;
    expect(nameInput.value).toBe("Ewa");
    fireEvent.change(nameInput, { target: { value: "  Zofia  " } });
    fireEvent.blur(nameInput);

    await waitFor(() => {
      expect(characterRepository.get(id)?.name).toBe("Zofia");
      expect(characterRepository.get(id)?.notes).toBe("Notatka robocza");
    });
  });

  it("rerolls age and asks before rerolling skills", async () => {
    setRng(() => 0.5);
    const id = characterRepository.insert(makeCharacter("Ewa"));
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <BasicInfoSection />
      </DialogProvider>,
    );

    const ageButton = screen.getByRole("button", { name: "25 lat" });
    expect(ageButton.title).toBe("Kliknij, aby wylosować lub zmienić wiek");
    fireEvent.click(ageButton);
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: "Wylosuj ponownie — młody (6K6)",
      }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Przelosować umiejętności?",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Wiek wpływa na liczbę umiejętności początkowych. Czy przelosować umiejętności dla nowego wieku?",
      ),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Zostaw" }));

    await waitFor(() => {
      expect(characterRepository.get(id)?.age).toBe(24);
      expect(characterRepository.get(id)?.skills).toEqual(["Uniki"]);
    });
  });

  it("sets a manual age and rerolls skills only after confirmation", async () => {
    setRng(() => 0);
    const id = characterRepository.insert(makeCharacter("Ewa"));
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <BasicInfoSection />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "25 lat" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    fireEvent.change(screen.getByLabelText("Nowy wiek (w latach):"), {
      target: { value: "16" },
    });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(
      await screen.findByRole("heading", {
        name: "Przelosować umiejętności?",
      }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Przelosuj" }));

    await waitFor(() => {
      expect(characterRepository.get(id)?.age).toBe(16);
      expect(characterRepository.get(id)?.skills).not.toEqual(["Uniki"]);
    });
  });

  it("rerolls skills using the updated age and the selected character's race and class", async () => {
    const id = characterRepository.insert({
      ...makeCharacter("Ewa"),
      race: "krasnolud",
      age: 70,
      charClass: "Ranger",
    });
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <BasicInfoSection />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "70 lat" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    fireEvent.change(screen.getByLabelText("Nowy wiek (w latach):"), {
      target: { value: "80" },
    });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(
      await screen.findByRole("heading", {
        name: "Przelosować umiejętności?",
      }),
    ).toBeTruthy();

    const rngValues = [0, 0, 0.105];
    setRng(() => rngValues.shift() ?? 0);
    fireEvent.click(screen.getByRole("button", { name: "Przelosuj" }));

    await waitFor(() => {
      expect(characterRepository.get(id)).toMatchObject({
        age: 80,
        race: "krasnolud",
        charClass: "Ranger",
        skills: ["Górnictwo", "Kowalstwo", "Astronomia"],
      });
    });
  });

  it("does not ask to reroll skills when the manual age is unchanged", async () => {
    const id = characterRepository.insert(makeCharacter("Ewa"));
    useCharacterStore.getState().init();
    render(
      <DialogProvider>
        <BasicInfoSection />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "25 lat" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    await waitFor(() => {
      expect(characterRepository.get(id)?.age).toBe(25);
    });
    expect(
      screen.queryByRole("heading", {
        name: "Przelosować umiejętności?",
      }),
    ).toBeNull();
  });
});
