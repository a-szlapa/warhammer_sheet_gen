import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { Menu } from "@/components/ui/Menu";
import { useDialogs } from "@/components/ui/useDialogs";
import { ageFormulaLabel, MAX_MANUAL_AGE, MIN_AGE } from "@/rules/engine";
import { RACES } from "@/rules/races";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";
import type { ActionResult } from "@/store/useCharacterStore";
import type { AgeGroup } from "@/types";

interface InfoCellProps {
  label: string;
  value: string | number;
}

function InfoCell({ label, value }: InfoCellProps) {
  return (
    <div className="col-span-2 space-y-1">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-sm font-normal text-slate-900">{value}</p>
    </div>
  );
}

/** Displays core identity and background details for the selected character. */
export function BasicInfoSection() {
  const character = useSelectedCharacter();
  const setCharacterName = useCharacterStore((state) => state.setName);
  const rerollAge = useCharacterStore((state) => state.rerollAge);
  const setAge = useCharacterStore((state) => state.setAge);
  const rerollSkills = useCharacterStore((state) => state.rerollSkills);
  const { alert, confirm, promptNumber } = useDialogs();
  const [name, setName] = useState(character?.name ?? "");
  const selectedId = character?.id ?? null;
  const selectedName = character?.name ?? "";

  useEffect(() => {
    setName(selectedName);
  }, [selectedId, selectedName]);

  if (!character) {
    return null;
  }

  const commitName = () => {
    const trimmedName = name.trim();
    setName(trimmedName);
    if (trimmedName !== character.name) {
      setCharacterName(trimmedName);
    }
  };

  const handleNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitName();
    }
  };

  const handleAgeResult = async (
    result: ActionResult,
    previousAge: number,
  ) => {
    if (!result.ok) {
      await alert({
        title: "Nie można zmienić wieku",
        message: result.reason,
      });
      return;
    }

    const updatedAge = useCharacterStore
      .getState()
      .characters.find((item) => item.id === character.id)?.age;
    if (updatedAge === undefined || updatedAge === previousAge) {
      return;
    }

    const shouldRerollSkills = await confirm({
      title: "Przelosować umiejętności?",
      message:
        "Wiek wpływa na liczbę umiejętności początkowych. Czy przelosować umiejętności dla nowego wieku?",
      confirmLabel: "Przelosuj",
      cancelLabel: "Zostaw",
    });
    if (shouldRerollSkills) {
      rerollSkills();
    }
  };

  const rerollAgeForGroup = (group: AgeGroup) => {
    void handleAgeResult(rerollAge(group), character.age);
  };

  const editAge = async () => {
    const previousAge = character.age;
    const value = await promptNumber({
      title: "Zmień wiek",
      label: "Nowy wiek (w latach):",
      initial: previousAge,
      min: MIN_AGE,
      max: MAX_MANUAL_AGE,
    });
    if (value !== null) {
      await handleAgeResult(setAge(value), previousAge);
    }
  };

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="px-2 text-base font-semibold text-slate-900">
        Dane podstawowe
      </legend>

      <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="col-span-2 space-y-1 sm:col-span-1">
          <label
            htmlFor="sheet-character-name"
            className="block text-xs font-medium text-slate-500"
          >
            Imię:
          </label>
        </div>
        <div className="col-span-2 sm:col-span-3">
          <input
            id="sheet-character-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={commitName}
            onKeyDown={handleNameKeyDown}
            placeholder="Bez imienia (wpisz tutaj i wciśnij Enter lub Zapisz)"
            className={inputClass}
          />
        </div>

        <InfoCell label="Rasa:" value={RACES[character.race].label} />
        <InfoCell label="Płeć:" value={character.gender} />
        <div className="col-span-2 space-y-1">
          <p className="text-xs font-medium text-slate-500">Wiek:</p>
          <Menu
            trigger={(props) => (
              <Button
                {...props}
                size="sm"
                variant="secondary"
                title="Kliknij, aby wylosować lub zmienić wiek"
                className="min-h-8 px-2 py-1 text-sm font-bold"
              >
                {character.age} lat
              </Button>
            )}
            items={[
              {
                label: `Wylosuj ponownie — młody (${ageFormulaLabel(
                  character.race,
                  "młody",
                )})`,
                onSelect: () => rerollAgeForGroup("młody"),
              },
              {
                label: `Wylosuj ponownie — starszy (${ageFormulaLabel(
                  character.race,
                  "starszy",
                )})`,
                onSelect: () => rerollAgeForGroup("starszy"),
              },
              {
                label: "Wpisz wartość ręcznie...",
                onSelect: () => void editAge(),
              },
            ]}
          />
        </div>
        <InfoCell label="Wzrost:" value={`${character.height} cm`} />
        <InfoCell
          label="Punkty Przeznaczenia:"
          value={character.fatePoints}
        />
        <InfoCell
          label="Złote Korony:"
          value={`${character.goldCrowns} ZK`}
        />
        <InfoCell label="Języki:" value={RACES[character.race].languages} />
        <InfoCell
          label="Widzenie w ciemnościach:"
          value={RACES[character.race].nightVision}
        />

        <div className="col-span-2 space-y-1 sm:col-span-1">
          <dt className="text-xs font-medium text-slate-500">Charakter:</dt>
        </div>
        <div className="col-span-2 sm:col-span-3">
          <p className="text-sm font-normal text-slate-900">
            {RACES[character.race].alignment} (
            {RACES[character.race].psychology})
          </p>
        </div>
      </div>
    </fieldset>
  );
}
