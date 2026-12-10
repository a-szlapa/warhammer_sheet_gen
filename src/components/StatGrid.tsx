import { useEffect, useRef, useState } from "react";
import type { Stats, StatKey } from "@/types";
import { Button } from "@/components/ui/Button";
import { Menu } from "@/components/ui/Menu";
import { useDialogs } from "@/components/ui/useDialogs";
import { STAT_KEYS } from "@/rules/stats";

interface StatGridProps {
  stats: Stats;
  /** Dice formula per stat for the current race. */
  formulas: Record<StatKey, string>;
  /** Optional class prerequisites; stats with a minimum are highlighted. */
  minimums?: Partial<Record<StatKey, number>>;
  /** Optional bonuses added to the displayed stat values. */
  bonuses?: Partial<Record<StatKey, number>>;
  /** Name of the source granting the displayed bonuses. */
  bonusLabel?: string;
  /** Called when the user chooses to reroll one stat. */
  onReroll: (key: StatKey) => string | null | void;
  /** Called with the new value after manual entry. */
  onSet: (key: StatKey, value: number) => string | null | void;
}

/** Reusable, accessible grid for viewing and editing character stats. */
export function StatGrid({
  stats,
  formulas,
  minimums,
  bonuses,
  bonusLabel,
  onReroll,
  onSet,
}: StatGridProps) {
  const { alert, promptNumber } = useDialogs();
  const previousStats = useRef(stats);
  const flashTimers = useRef<
    Partial<Record<StatKey, ReturnType<typeof setTimeout>>>
  >({});
  const [flashingKeys, setFlashingKeys] = useState<Set<StatKey>>(
    () => new Set(),
  );

  useEffect(() => {
    const changedKeys = STAT_KEYS.filter(
      ({ key }) => previousStats.current[key] !== stats[key],
    ).map(({ key }) => key);
    previousStats.current = stats;
    if (changedKeys.length === 0) {
      return;
    }

    setFlashingKeys((current) => new Set([...current, ...changedKeys]));
    for (const key of changedKeys) {
      const timer = flashTimers.current[key];
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      flashTimers.current[key] = setTimeout(() => {
        setFlashingKeys((current) => {
          const next = new Set(current);
          next.delete(key);
          return next;
        });
        delete flashTimers.current[key];
      }, 300);
    }
  }, [stats]);

  useEffect(
    () => () => {
      for (const timer of Object.values(flashTimers.current)) {
        if (timer !== undefined) {
          clearTimeout(timer);
        }
      }
    },
    [],
  );

  const showError = (reason: string | null | void) => {
    if (typeof reason === "string" && reason.length > 0) {
      void alert({ title: "Nie można zmienić cechy", message: reason });
    }
  };

  const editStat = async (
    key: StatKey,
    short: string,
    currentValue: number,
    minimum: number | undefined,
    bonus: number,
    bonusLabel: string | undefined,
  ) => {
    const value = await promptNumber({
      title: `Zmień ${short}`,
      label: `Nowa wartość${bonus !== 0 ? " bazowa" : ""} dla ${short}${
        minimum !== undefined ? ` (min. ${minimum})` : ""
      }${
        bonus !== 0 && bonusLabel ? ` (premia ${bonusLabel}: +${bonus})` : ""
      }:`,
      initial: currentValue,
      min: minimum ?? 0,
      max: 200,
    });
    if (value !== null) {
      showError(onSet(key, value));
    }
  };

  return (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
      {STAT_KEYS.map(({ key, short, full }) => {
        const formula = formulas[key];
        const currentValue = stats[key];
        const bonus = bonuses?.[key] ?? 0;
        const effectiveValue = currentValue + bonus;
        const minimum = minimums?.[key];
        const hasMinimum = minimum !== undefined;
        const flashing = flashingKeys.has(key);
        const title = [
          `Wzór: ${formula}`,
          bonus !== 0
            ? `wartość: ${currentValue} + ${bonus}${bonusLabel ? ` (${bonusLabel})` : ""} = ${effectiveValue}`
            : null,
          hasMinimum ? `wymagane przez klasę: ≥ ${minimum}` : null,
        ]
          .filter(Boolean)
          .join(" • ");

        return (
          <div
            key={key}
            className={`min-w-0 rounded-lg border p-1.5 text-center transition-colors duration-300 ${
              hasMinimum
                ? "border-amber-400 ring-1 ring-amber-200"
                : "border-transparent"
            } ${flashing ? "bg-emerald-100" : "bg-transparent"}`}
          >
            <div className="min-h-8 text-[11px] leading-tight text-slate-500">
              <span className="block font-semibold text-slate-700">
                {short}
              </span>
              <span className="block">({full})</span>
            </div>
            <Menu
              trigger={(props) => (
                <Button
                  {...props}
                  size="sm"
                  aria-label={`Zmień cechę ${short}: ${effectiveValue}${
                    bonus !== 0
                      ? ` (${currentValue} + ${bonus}${bonusLabel ? `, ${bonusLabel}` : ""})`
                      : ""
                  }`}
                  title={title}
                  className="min-h-[38px] w-full px-2 text-[15px] font-bold"
                >
                  {effectiveValue}
                </Button>
              )}
              items={[
                {
                  label: hasMinimum
                    ? `Wylosuj ponownie (${formula}, min. ${minimum})`
                    : `Wylosuj ponownie (${formula})`,
                  onSelect: () => showError(onReroll(key)),
                },
                {
                  label: "Wpisz wartość ręcznie...",
                  onSelect: () =>
                    void editStat(
                      key,
                      short,
                      currentValue,
                      minimum,
                      bonus,
                      bonusLabel,
                    ),
                },
              ]}
            />
            {bonus !== 0 && (
              <span className="mt-1 block text-[10px] leading-tight text-slate-600">
                {currentValue} + {bonus} = {effectiveValue}
                {bonusLabel ? ` (${bonusLabel})` : ""}
              </span>
            )}
            {hasMinimum && (
              <span className="mt-1 block text-[10px] leading-none text-amber-700">
                min. {minimum}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
