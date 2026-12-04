import { Button } from "@/components/ui/Button";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";

/** Shows starting skills as chips and offers a reroll action. */
export function SkillsSection() {
  const character = useSelectedCharacter();
  const rerollSkills = useCharacterStore((state) => state.rerollSkills);

  if (!character) {
    return null;
  }

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="px-2 text-base font-semibold text-slate-900">
        Umiejętności początkowe
      </legend>

      {character.skills.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {character.skills.map((skill, index) => (
            <li
              key={`${skill}-${index}`}
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
            >
              {skill}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Brak</p>
      )}

      <Button
        variant="secondary"
        className="mt-4"
        onClick={rerollSkills}
      >
        Wylosuj ponownie umiejętności
      </Button>
    </fieldset>
  );
}
