import { Button } from "@/components/ui/Button";
import { useDialogs } from "@/components/ui/useDialogs";
import { StatGrid } from "@/components/StatGrid";
import {
  describeMinimum,
  getStatMinimums,
} from "@/rules/engine";
import { getCareerStatBonuses } from "@/rules/careerStatBonuses";
import { RACES } from "@/rules/races";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";

/** Displays and edits the selected character's 14 characteristics. */
export function StatsSection() {
  const character = useSelectedCharacter();
  const rerollStat = useCharacterStore((state) => state.rerollStat);
  const rerollAllStats = useCharacterStore((state) => state.rerollAllStats);
  const setStat = useCharacterStore((state) => state.setStat);
  const { alert, confirm } = useDialogs();

  if (!character) {
    return null;
  }

  const minimums = getStatMinimums(character.race, character.charClass);
  const hasMinimums = Object.keys(minimums).length > 0;

  const handleRerollAll = async () => {
    const confirmed = await confirm({
      title: "Przelosować wszystkie statystyki?",
      message:
        "Ta operacja zastąpi wszystkie ręcznie zmienione wartości statystyk.",
      confirmLabel: "Przelosuj",
    });
    if (!confirmed) {
      return;
    }

    const result = rerollAllStats();
    if (!result.ok) {
      await alert({
        title: "Nie można zmienić cechy",
        message: result.reason,
      });
    }
  };

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="px-2 text-base font-semibold text-slate-900">
        Charakterystyka (kliknij dowolną statystykę, aby zmienić od ręki lub
        wylosować)
      </legend>

      <StatGrid
        stats={character.stats}
        formulas={RACES[character.race].stats}
        minimums={minimums}
        bonuses={getCareerStatBonuses(character.charClass, character.career)}
        bonusLabel={character.career}
        onReroll={(key) => {
          const result = rerollStat(key);
          return result.ok ? null : result.reason;
        }}
        onSet={(key, value) => {
          const result = setStat(key, value);
          return result.ok ? null : result.reason;
        }}
      />
      {hasMinimums && (
        <p className="mt-3 text-xs text-slate-500">
          Wymagania klasy {character.charClass}:{" "}
          {describeMinimum(character.charClass, character.race)} — losowanie
          nie zejdzie poniżej tych wartości.
        </p>
      )}

      <Button className="mt-4 w-full" onClick={() => void handleRerollAll()}>
        Przelosuj wszystkie statystyki
      </Button>
    </fieldset>
  );
}
