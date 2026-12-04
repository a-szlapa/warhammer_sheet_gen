import { useEffect, useRef, useState } from "react";
import type { Character } from "@/types";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";

interface GearNotesEditorProps {
  character: Character;
}

function GearNotesEditor({ character }: GearNotesEditorProps) {
  const setNotes = useCharacterStore((state) => state.setNotes);
  const [notes, setLocalNotes] = useState(character.notes);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedMessageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSaveTimer = () => {
    if (saveTimer.current !== null) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
  };

  const persistNotes = () => {
    clearSaveTimer();
    if (notes !== character.notes) {
      setNotes(notes);
    }
  };

  useEffect(() => {
    setLocalNotes(character.notes);
  }, [character.id, character.notes]);

  useEffect(() => {
    if (notes === character.notes) {
      return;
    }

    clearSaveTimer();
    saveTimer.current = setTimeout(() => {
      setNotes(notes);
      saveTimer.current = null;
    }, 600);

    return clearSaveTimer;
  }, [character.id, character.notes, notes, setNotes]);

  useEffect(
    () => () => {
      clearSaveTimer();
      if (savedMessageTimer.current !== null) {
        clearTimeout(savedMessageTimer.current);
      }
    },
    [],
  );

  const saveImmediately = () => {
    persistNotes();
    setSaved(true);
    if (savedMessageTimer.current !== null) {
      clearTimeout(savedMessageTimer.current);
    }
    savedMessageTimer.current = setTimeout(() => {
      setSaved(false);
      savedMessageTimer.current = null;
    }, 1500);
  };

  return (
    <>
      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-800">
        {character.gear}
      </p>
      <div className="mt-4 space-y-3">
        <label
          htmlFor="character-notes"
          className="block text-sm font-medium text-slate-700"
        >
          Notatki:
        </label>
        <textarea
          id="character-notes"
          value={notes}
          onChange={(event) => {
            setLocalNotes(event.target.value);
            setSaved(false);
          }}
          onBlur={persistNotes}
          placeholder="Własne notatki o bohaterze, ekwipunek, historia..."
          className={`${inputClass} min-h-[90px] max-h-80 resize-y`}
        />
        <div className="flex items-center gap-3">
          <Button className="font-bold" onClick={saveImmediately}>
            Zapisz zmiany w bazie
          </Button>
          {saved && (
            <span role="status" className="text-sm font-semibold text-green-700">
              Zapisano ✓
            </span>
          )}
        </div>
      </div>
    </>
  );
}

/** Displays starting gear and edits notes with debounced autosaving. */
export function GearNotesSection() {
  const character = useSelectedCharacter();

  if (!character) {
    return null;
  }

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="px-2 text-base font-semibold text-slate-900">
        Wyposażenie startowe i notatki
      </legend>
      <GearNotesEditor key={character.id} character={character} />
    </fieldset>
  );
}
