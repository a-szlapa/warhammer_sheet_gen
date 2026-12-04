import { Button } from "@/components/ui/Button";
import { Menu } from "@/components/ui/Menu";
import { useDialogs } from "@/components/ui/useDialogs";
import { allCareersFor, getEligibility } from "@/rules/engine";
import { RACES } from "@/rules/races";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";

/** Shows the selected character's class and offers profession/class actions. */
export function CareerSection() {
  const character = useSelectedCharacter();
  const rerollCareer = useCharacterStore((state) => state.rerollCareer);
  const setCareer = useCharacterStore((state) => state.setCareer);
  const changeClass = useCharacterStore((state) => state.changeClass);
  const { alert, promptSelect, promptText } = useDialogs();

  if (!character) {
    return null;
  }

  const careers = allCareersFor(character.race, character.charClass);

  const chooseCareer = async () => {
    const choice = await promptSelect({
      title: "Wybierz profesję",
      label: `Profesje (${character.charClass} — ${RACES[character.race].label}):`,
      options: careers,
      initialIndex: Math.max(0, careers.indexOf(character.career)),
    });
    if (choice !== null && careers.includes(choice)) {
      setCareer(choice);
    }
  };

  const enterCareer = async () => {
    const value = await promptText({
      title: "Wpisz profesję",
      label: "Nazwa profesji:",
      initial: character.career,
    });
    const trimmedValue = value?.trim() ?? "";
    if (trimmedValue !== "") {
      setCareer(trimmedValue);
    }
  };

  const selectClass = async () => {
    const { eligible } = getEligibility(character.race, character.stats);
    if (eligible.length === 0) {
      await alert({
        title: "Brak dostępnych klas",
        message:
          "Aktualne cechy postaci nie spełniają wymagań żadnej klasy zawodowej.",
      });
      return;
    }

    const choice = await promptSelect({
      title: "Zmień klasę zawodową",
      label: "Dostępne klasy dla obecnych cech:",
      options: eligible,
      initialIndex: Math.max(0, eligible.indexOf(character.charClass)),
    });
    const selectedClass = eligible.find((name) => name === choice);
    if (selectedClass) {
      changeClass(selectedClass);
    }
  };

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="px-2 text-base font-semibold text-slate-900">
        Klasa zawodowa i profesja (kliknij profesję, aby zmienić lub wylosować)
      </legend>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm text-slate-600">Klasa:</span>
        <strong className="text-sm font-bold text-slate-900">
          {character.charClass}
        </strong>
        <span className="ml-1 text-sm text-slate-600">Profesja:</span>

        <Menu
          trigger={(props) => (
            <Button
              {...props}
              variant="secondary"
              className="min-w-64 justify-start text-left font-bold"
            >
              {character.career}
            </Button>
          )}
          items={[
            {
              label: "Wylosuj profesję ponownie (K100)",
              onSelect: rerollCareer,
            },
            {
              label: "Wybierz z listy dla tej klasy i rasy...",
              onSelect: () => void chooseCareer(),
            },
            {
              label: "Wpisz własną nazwę profesji...",
              onSelect: () => void enterCareer(),
            },
            { type: "separator" },
            {
              label: "Zmień klasę zawodową...",
              onSelect: () => void selectClass(),
            },
          ]}
        />
      </div>
    </fieldset>
  );
}
