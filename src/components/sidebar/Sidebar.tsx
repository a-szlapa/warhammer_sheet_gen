import { memo, useCallback, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Character, NewCharacter } from "@/types";
import { NewCharacterDialog } from "@/components/NewCharacterDialog";
import { Button } from "@/components/ui/Button";
import { useDialogs } from "@/components/ui/useDialogs";
import { RACES } from "@/rules/races";
import { useCharacterStore } from "@/store/useCharacterStore";

interface CharacterListItemProps {
  character: Character;
  selected: boolean;
  index: number;
  onSelect: (id: number) => void;
}

const CharacterListItem = memo(function CharacterListItem({
  character,
  selected,
  index,
  onSelect,
}: CharacterListItemProps) {
  const displayName = character.name.trim() || "Bez imienia";
  const title = `${displayName} — ${RACES[character.race].label} (${character.career})`;

  return (
    <button
      id={`character-option-${character.id}`}
      type="button"
      role="option"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      data-option-index={index}
      title={title}
      onClick={() => onSelect(character.id)}
      className={`block w-full truncate rounded-md px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
        selected
          ? "bg-slate-900 font-semibold text-white"
          : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      {title}
    </button>
  );
});

/** Sidebar for creating, selecting, and removing saved characters. */
export function Sidebar() {
  const characters = useCharacterStore((state) => state.characters);
  const selectedId = useCharacterStore((state) => state.selectedId);
  const create = useCharacterStore((state) => state.create);
  const remove = useCharacterStore((state) => state.remove);
  const select = useCharacterStore((state) => state.select);
  const { confirm } = useDialogs();
  const [newOpen, setNewOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const handleSelect = useCallback((id: number) => select(id), [select]);

  const handleCreate = (data: NewCharacter) => {
    create(data);
  };

  const selectedCharacter =
    characters.find((character) => character.id === selectedId) ?? null;

  const handleRemove = async () => {
    if (!selectedCharacter) {
      return;
    }

    const idToRemove = selectedCharacter.id;
    const confirmed = await confirm({
      title: "Usuń postać",
      message: "Czy na pewno usunąć wybraną postać z bazy danych?",
      confirmLabel: "Tak",
      cancelLabel: "Nie",
    });
    if (confirmed) {
      remove(idToRemove);
    }
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      (event.key !== "ArrowDown" && event.key !== "ArrowUp") ||
      characters.length === 0
    ) {
      return;
    }

    event.preventDefault();
    const currentIndex = characters.findIndex(
      (character) => character.id === selectedId,
    );
    const nextIndex =
      currentIndex === -1
        ? event.key === "ArrowDown"
          ? 0
          : characters.length - 1
        : Math.max(
            0,
            Math.min(
              characters.length - 1,
              currentIndex + (event.key === "ArrowDown" ? 1 : -1),
            ),
          );
    const nextCharacter = characters[nextIndex];
    if (!nextCharacter) {
      return;
    }

    select(nextCharacter.id);
    listRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-option-index="${nextIndex}"]`,
      )
      ?.focus();
  };

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-b border-slate-200 bg-white p-4 text-slate-900 md:w-72 md:border-b-0 md:border-r">
      <Button
        size="lg"
        className="w-full font-bold"
        onClick={() => setNewOpen(true)}
      >
        + Stwórz nową
      </Button>

      <h2 className="mb-2 mt-6 text-sm font-semibold text-slate-700">
        Zapisane postaci:
      </h2>

      <div
        ref={listRef}
        role="listbox"
        aria-label="Zapisane postaci"
        aria-activedescendant={
          selectedCharacter ? `character-option-${selectedCharacter.id}` : undefined
        }
        tabIndex={0}
        onKeyDown={handleListKeyDown}
        className="min-h-0 flex-1 space-y-1 overflow-y-auto"
      >
        {characters.length === 0 ? (
          <p role="presentation" className="px-3 py-2 text-sm text-slate-400">
            Brak zapisanych postaci.
          </p>
        ) : (
          characters.map((character, index) => (
            <CharacterListItem
              key={character.id}
              character={character}
              selected={character.id === selectedId}
              index={index}
              onSelect={handleSelect}
            />
          ))
        )}
      </div>

      <Button
        variant="danger"
        className="mt-4 w-full"
        disabled={!selectedCharacter}
        onClick={() => void handleRemove()}
      >
        Usuń zaznaczoną
      </Button>

      <NewCharacterDialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onCreate={handleCreate}
      />
    </aside>
  );
}
