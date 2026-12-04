import { useEffect, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import type {
  AgeGroup,
  ClassName,
  Gender,
  NewCharacter,
  RaceKey,
  StatKey,
  Stats,
} from "@/types";
import { StatGrid } from "@/components/StatGrid";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { useDialogs } from "@/components/ui/useDialogs";
import {
  ageFormulaLabel,
  checkClassEligibility,
  generateAge,
  generateCharacter,
  getEligibility,
  rollStatWithMin,
  rollStats,
  MIN_AGE,
  MAX_MANUAL_AGE,
} from "@/rules/engine";
import { RACES } from "@/rules/races";
import { RACE_KEYS, STAT_KEYS } from "@/rules/stats";

interface NewCharacterDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: NewCharacter) => void;
}

interface RolledInputs {
  race: RaceKey;
  ageGroup: AgeGroup;
  age: number;
  stats: Stats;
}

const AGE_GROUPS: readonly AgeGroup[] = ["młody", "starszy"];
const GENDERS: readonly Gender[] = ["mężczyzna", "kobieta"];

/** Two-step Polish-language wizard for creating a character. */
export function NewCharacterDialog({
  open,
  onClose,
  onCreate,
}: NewCharacterDialogProps) {
  const { promptNumber } = useDialogs();
  const [race, setRace] = useState<RaceKey | "">("");
  const [gender, setGender] = useState<Gender | "">("");
  const [name, setName] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("młody");
  const [rolled, setRolled] = useState<RolledInputs | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassName | "">("");
  const [inputErrors, setInputErrors] = useState<string[]>([]);
  const [classError, setClassError] = useState("");

  useEffect(() => {
    if (open) {
      setRace("");
      setGender("");
      setName("");
      setAgeGroup("młody");
      setRolled(null);
      setSelectedClass("");
      setInputErrors([]);
      setClassError("");
    }
  }, [open]);

  const eligibilityRace = rolled?.race;
  const eligibilityStats = rolled?.stats;
  const eligibility = useMemo(() => {
    if (!eligibilityRace || !eligibilityStats) {
      return null;
    }
    return getEligibility(eligibilityRace, eligibilityStats);
  }, [eligibilityRace, eligibilityStats]);

  const eligibleClasses = eligibility?.eligible ?? [];
  const effectiveClass: ClassName | "" =
    selectedClass && eligibleClasses.includes(selectedClass)
      ? selectedClass
      : eligibleClasses.length > 0
        ? eligibleClasses[0]
        : "";
  const canCreate = rolled !== null && gender !== "" && effectiveClass !== "";

  const updateRolledStats = (stats: Stats) => {
    if (!rolled) {
      return;
    }

    setRolled((current) => (current ? { ...current, stats } : current));
    const nextEligibleClasses = getEligibility(rolled.race, stats).eligible;
    setSelectedClass((current) => {
      if (current && nextEligibleClasses.includes(current)) {
        return current;
      }
      return nextEligibleClasses[0] ?? "";
    });
    setClassError("");
  };

  const handleRaceChange = (value: string) => {
    const nextRace = RACE_KEYS.find((key) => key === value) ?? "";
    setRace(nextRace);
    setInputErrors([]);
    if (nextRace !== race) {
      setRolled(null);
      setSelectedClass("");
      setClassError("");
    }
  };

  const handleRoll = () => {
    const errors: string[] = [];
    if (!race) {
      errors.push("Wybierz rasę.");
    }
    if (!gender) {
      errors.push("Płeć jest wymagana — wybierz mężczyznę lub kobietę.");
    }
    if (!race || !gender) {
      setInputErrors(errors);
      return;
    }

    const stats = rollStats(race);
    const age = generateAge(race, ageGroup);
    const nextEligibility = getEligibility(race, stats);
    setRolled({ race, ageGroup, age, stats });
    setSelectedClass(nextEligibility.eligible[0] ?? "");
    setInputErrors([]);
    setClassError("");
  };

  const updateAgeGroup = (group: AgeGroup) => {
    setAgeGroup(group);
    setRolled((current) =>
      current
        ? { ...current, ageGroup: group, age: generateAge(current.race, group) }
        : current,
    );
  };

  const rerollOneStat = (key: StatKey): string | null => {
    if (!rolled) {
      return null;
    }
    const value = rollStatWithMin(rolled.race, key, 0);
    if (value === null) {
      return "Nie da się wylosować tej cechy.";
    }
    updateRolledStats({ ...rolled.stats, [key]: value });
    return null;
  };

  const rerollAllStats = () => {
    if (rolled) {
      updateRolledStats(rollStats(rolled.race));
    }
  };

  const editAge = async () => {
    if (!rolled) {
      return;
    }
    const age = await promptNumber({
      title: "Zmień wiek",
      label: "Nowy wiek (w latach):",
      initial: rolled.age,
      min: MIN_AGE,
      max: MAX_MANUAL_AGE,
    });
    if (age !== null) {
      setRolled((current) => (current ? { ...current, age } : current));
    }
  };

  const handleCreate = () => {
    if (!rolled || !gender || !effectiveClass) {
      return;
    }

    const classCheck = checkClassEligibility(
      rolled.race,
      rolled.stats,
      effectiveClass,
    );
    if (!classCheck.ok) {
      setClassError(
        `Wybrana klasa (${effectiveClass}) nie spełnia wymagań (${classCheck.reason}).`,
      );
      return;
    }

    onCreate(
      generateCharacter({
        race: rolled.race,
        gender,
        name,
        ageGroup: rolled.ageGroup,
        age: rolled.age,
        stats: rolled.stats,
        charClass: effectiveClass,
      }),
    );
    onClose();
  };

  const preventEnterSubmit = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  };

  const statsAndAgeSummary = rolled
    ? `${STAT_KEYS.map(
        ({ short, key }) => `${short}: ${rolled.stats[key]}`,
      ).join(" | ")} | Wiek: ${rolled.age} lat.`
    : "";

  return (
    <Modal
      open={open}
      title="Stwórz nową postać"
      onClose={onClose}
      minWidthClass="min-w-[min(640px,95vw)]"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Anuluj
          </Button>
          <Button onClick={handleCreate} disabled={!canCreate}>
            Utwórz postać
          </Button>
        </>
      }
    >
      <div className="max-h-[70vh] space-y-6 overflow-y-auto pr-1">
        <section aria-labelledby="new-character-step-one">
          <h3
            id="new-character-step-one"
            className="mb-4 text-base font-semibold"
          >
            Krok 1: Dane wejściowe i losowanie
          </h3>

          {inputErrors.length > 0 && (
            <div
              role="alert"
              className="mb-4 space-y-1 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {inputErrors.map((error) => (
                <p key={error}>{error}</p>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Rasa:" htmlFor="character-race">
              <select
                id="character-race"
                value={race}
                onChange={(event) => handleRaceChange(event.target.value)}
                className={inputClass}
              >
                <option value="" disabled>
                  — wybierz rasę —
                </option>
                {RACE_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {RACES[key].label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Płeć (wymagana):" htmlFor="character-gender">
              <select
                id="character-gender"
                value={gender}
                onChange={(event) => {
                  const value = GENDERS.find(
                    (item) => item === event.target.value,
                  );
                  setGender(value ?? "");
                  setInputErrors([]);
                }}
                className={inputClass}
              >
                <option value="" disabled>
                  — wybierz płeć —
                </option>
                {GENDERS.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Imię (opcjonalne):" htmlFor="character-name">
              <input
                id="character-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={preventEnterSubmit}
                placeholder="opcjonalne — możesz wpisać teraz lub później"
                className={inputClass}
              />
            </Field>

            <Field
              label="Wiek postaci:"
              htmlFor="character-age-group"
              hint={`Rzut wieku: ${
                race ? ageFormulaLabel(race, ageGroup) : "—"
              }`}
            >
              <select
                id="character-age-group"
                value={ageGroup}
                onChange={(event) => {
                  const group = AGE_GROUPS.find(
                    (item) => item === event.target.value,
                  );
                  if (group) {
                    updateAgeGroup(group);
                  }
                }}
                className={inputClass}
              >
                {AGE_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Button onClick={handleRoll} className="mt-4 font-bold">
            Wylosuj cechy i wiek
          </Button>
        </section>

        <section
          aria-label="Podgląd cech i wieku"
          className="rounded-lg border border-slate-200 bg-slate-100 p-4"
        >
          {rolled ? (
            <div className="space-y-4">
              <p className="sr-only">{statsAndAgeSummary}</p>
              <StatGrid
                stats={rolled.stats}
                formulas={RACES[rolled.race].stats}
                onReroll={rerollOneStat}
                onSet={(key, value) =>
                  updateRolledStats({ ...rolled.stats, [key]: value })
                }
              />
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-center sm:text-left">
                  <span className="block text-xs font-medium text-slate-500">
                    Wiek
                  </span>
                  <span className="block text-xl font-bold text-slate-900">
                    {rolled.age} lat
                  </span>
                  <span className="block text-xs text-slate-500">
                    Rzut: {ageFormulaLabel(rolled.race, rolled.ageGroup)}
                  </span>
                </div>
                <Menu
                  trigger={(props) => (
                    <Button
                      {...props}
                      variant="secondary"
                      className="w-full sm:w-auto"
                      title="Zmień lub wylosuj wiek"
                    >
                      Zmień wiek
                    </Button>
                  )}
                  items={[
                    {
                      label: `Wylosuj ponownie (${ageFormulaLabel(
                        rolled.race,
                        rolled.ageGroup,
                      )})`,
                      onSelect: () =>
                        setRolled((current) =>
                          current
                            ? {
                                ...current,
                                age: generateAge(
                                  current.race,
                                  current.ageGroup,
                                ),
                              }
                            : current,
                        ),
                    },
                    {
                      label: "Wpisz wartość ręcznie...",
                      onSelect: () => void editAge(),
                    },
                  ]}
                />
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={rerollAllStats}
              >
                Przelosuj wszystkie cechy
              </Button>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              Najpierw wylosuj cechy — na ich podstawie sprawdzimy dostępne
              klasy.
            </p>
          )}
        </section>

        <section aria-labelledby="new-character-step-two">
          <h3
            id="new-character-step-two"
            className="mb-4 text-base font-semibold"
          >
            Krok 2: Wybór klasy zawodowej (po rzucie na cechy)
          </h3>
          <fieldset
            disabled={!rolled}
            aria-disabled={!rolled}
            className={`min-w-0 space-y-3 ${
              rolled ? "" : "pointer-events-none opacity-50"
            }`}
          >
            <Field label="Klasa zawodowa:" htmlFor="character-class">
              <select
                id="character-class"
                value={effectiveClass}
                onChange={(event) => {
                  const nextClass = eligibleClasses.find(
                    (item) => item === event.target.value,
                  );
                  if (nextClass) {
                    setSelectedClass(nextClass);
                    setClassError("");
                  }
                }}
                className={inputClass}
              >
                {eligibleClasses.length > 0 ? (
                  eligibleClasses.map((className) => (
                    <option key={className} value={className}>
                      {className}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    Brak klasy spełniającej progi cech
                  </option>
                )}
              </select>
            </Field>

            <p className="text-sm leading-6 text-slate-600">
              {!eligibility
                ? "Wylosuj cechy, aby sprawdzić dostępne klasy."
                : eligibleClasses.length === 0
                  ? "Żadna klasa nie spełnia wymagań dla tych cech. Przelosuj wybrane cechy (kliknij cechę) lub wszystkie."
                  : `Dostępne klasy: ${eligibility.eligible.join(", ")}. ${
                      eligibility.ineligible.length > 0
                        ? `Niedostępne przy tych cechach: ${eligibility.ineligible
                            .map((item) => `${item.cls} (${item.reason})`)
                            .join(", ")}`
                        : "Spełniasz wymagania dla wszystkich klas."
                    }`}
            </p>
          </fieldset>
          {classError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {classError}
            </p>
          )}
        </section>
      </div>
    </Modal>
  );
}
