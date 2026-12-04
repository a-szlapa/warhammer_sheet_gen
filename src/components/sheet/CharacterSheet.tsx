import { BasicInfoSection } from "./BasicInfoSection";
import { CareerSection } from "./CareerSection";
import { GearNotesSection } from "./GearNotesSection";
import { SkillsSection } from "./SkillsSection";
import { StatsSection } from "./StatsSection";
import { useSelectedCharacter } from "@/store/useCharacterStore";

function CharacterSheetSections() {
  return (
    <div className="space-y-4 p-4">
      <BasicInfoSection />
      <CareerSection />
      <StatsSection />
      <SkillsSection />
      <GearNotesSection />
    </div>
  );
}

/** Composes all character-sheet sections for the selected character. */
export function CharacterSheet() {
  const character = useSelectedCharacter();
  if (!character) {
    return null;
  }

  return <CharacterSheetSections key={character.id} />;
}
