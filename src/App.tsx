import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CharacterSheet } from "@/components/sheet/CharacterSheet";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { useCharacterStore, useSelectedCharacter } from "@/store/useCharacterStore";

const PAGE_TITLE = "Generator Postaci — Warhammer Fantasy Roleplay";

/** Main application layout. */
function App() {
  const character = useSelectedCharacter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    document.title = PAGE_TITLE;
    useCharacterStore.getState().init();
  }, []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-50 text-slate-900">
      <header className="flex min-h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        <Button
          variant="secondary"
          size="sm"
          className="md:hidden"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          Postacie
        </Button>
        <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
          {PAGE_TITLE}
        </h1>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div
          className={`${
            sidebarOpen ? "block" : "hidden"
          } h-[40dvh] w-full shrink-0 md:block md:h-full md:w-72`}
        >
          <Sidebar />
        </div>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {character ? (
            <CharacterSheet key={character.id} />
          ) : (
            <div className="flex min-h-full items-center justify-center p-8 text-center text-slate-500">
              <p>
                Kliknij „+ Stwórz nową”, aby wylosować pierwszą postać.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
