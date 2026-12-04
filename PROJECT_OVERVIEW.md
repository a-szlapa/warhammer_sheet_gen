# Project overview: Warhammer character generator

## What this project is

This repository contains a Polish-language, browser-based character generator and character-sheet editor for Warhammer Fantasy Roleplay. A user can create characters by selecting a race and gender, rolling characteristics and age, choosing an eligible class, and then editing the resulting sheet. The application supports multiple saved characters in one browser.

The UI, rule data, and persistence are all client-side. There is no server, account system, remote API, or database service in the current implementation. Character data is stored in the browser's `localStorage`.

The project is an early but working Vite/React application. The repository currently has no README or CI configuration. At the time this overview was written, the Git repository had only an “Empty repository working tree” commit and all application files were untracked; check `git status` before making changes and do not assume there is a tracked baseline.

## Technology and developer commands

- React 18 with TypeScript 5.8, using strict TypeScript settings.
- Vite 6 is the dev server and production bundler.
- Tailwind CSS 4 is integrated through `@tailwindcss/vite`; global CSS starts with `@import "tailwindcss"`.
- Zustand 5 holds the in-memory character list and selection. Persistence is implemented separately.
- Vitest 3, Testing Library, and jsdom provide unit/component tests.
- ESLint 9 with the TypeScript and React Hooks plugins is configured.
- The `@` import alias points to `src/` in Vite and TypeScript.

Commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies from `package-lock.json`. |
| `npm run dev` | Start the local Vite development server. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run typecheck` | Run the TypeScript project check. |
| `npm run lint` | Run ESLint across the project. |
| `npm run build` | Type-check with `tsc -b`, then create a Vite production build. |
| `npm run preview` | Serve the built `dist/` output for local preview. |

`dist/` and `node_modules/` are generated/ignored directories. Tests use jsdom and explicitly opt into Vitest APIs rather than global test functions.

## Application structure

```text
src/
  App.tsx                         Main responsive app shell and initialization
  main.tsx                        React entry point; installs DialogProvider
  index.css                       Tailwind import and global base styles
  types.ts                        Character, stats, race, class and dice-table types
  components/
    NewCharacterDialog.tsx        Character-generation wizard
    StatGrid.tsx                  Shared display/edit controls for stats
    sidebar/Sidebar.tsx           Saved-character list and create/delete actions
    sheet/
      CharacterSheet.tsx          Composes the character-sheet sections
      BasicInfoSection.tsx        Name, race/gender details, age and age actions
      CareerSection.tsx           Class and profession actions
      StatsSection.tsx            Stat editing and reroll controls
      SkillsSection.tsx           Starting skills and reroll action
      GearNotesSection.tsx        Starting gear and editable notes
    ui/                           Buttons, fields, menus, modal, dialog provider/hooks
  rules/
    engine.ts                     Dice, generation, eligibility and rule helpers
    races.ts                      Race-specific formulas and descriptive data
    stats.ts                      Stat labels/order and race/class key lists
    ageSkillMods.ts               Age/race modifiers to starting-skill count
    classes/                      Class-specific skills, career tables and gear
  storage/
    characterRepository.ts        Validated localStorage CRUD and JSON import/export
  store/
    useCharacterStore.ts          Zustand actions; coordinates rules and repository
```

Tests live alongside the corresponding modules (for example `engine.test.ts`, `characterRepository.test.ts`, `useCharacterStore.test.ts`, and component tests). `App.test.tsx` covers startup, selection, edits, removal, persistence after remount, and the empty state.

## Main runtime flow

1. `src/main.tsx` mounts the app under React `StrictMode` and `DialogProvider`.
2. `App.tsx` sets the page title and calls `useCharacterStore.getState().init()` on mount.
3. Store initialization reads the repository, presents characters newest-first, and selects the newest one if present.
4. `Sidebar` owns the create-dialog visibility, lets the user select a character, and confirms before deleting the selected character.
5. `NewCharacterDialog` is a two-step wizard: choose a race and gender, roll age and stats, then select from classes eligible for those stats. The first eligible class is the default. On successful creation, `generateCharacter` builds the remaining values and the store persists/selects the new character.
6. `CharacterSheet` renders the selected character's basic info, class/career, stats, skills, gear, and notes. Sheet actions call Zustand actions; those update localStorage through the repository and then refresh the store's character list.

The layout has a mobile sidebar toggle and a desktop sidebar. The saved-character selector supports arrow-key movement and uses listbox/option semantics. Dialog interactions (confirm, alert, text/number/select prompts) are Promise-based and supplied through `DialogProvider`/`useDialogs`.

## Domain model and rules

### Character shape

`Character` includes a numeric `id`; `name`; `race`; `gender`; `age`; `height`; `fatePoints`; `charClass`; `career`; `goldCrowns`; `skills`; `gear`; `notes`; and a `stats` record. `NewCharacter` is the same shape without `id`.

Races are `"człowiek"`, `"elf"`, `"krasnolud"`, and `"halfling"`. Genders are `"mężczyzna"` and `"kobieta"`. Classes are `"Wojownik"`, `"Ranger"`, `"Łotr"`, and `"Uczony"`. User-facing labels and rule text are primarily Polish.

There are fourteen characteristics, ordered by `STAT_KEYS` in `src/rules/stats.ts`: SZ (Szybkość), WW (Walka Wręcz), US (Um. Strzeleckie), S (Siła), Wt (Wytrzymałość), Żw (Żywotność), I (Inicjatywa), A (Ataki), Zr (Zręczność), CP (Cechy Przywódcze), Int (Inteligencja), Op (Opanowanie), SW (Siła Woli), and Ogd (Ogłada). The object key `intStat` represents Int in the TypeScript data model.

### Randomization engine

`src/rules/engine.ts` owns rule calculations and random generation. Dice formulas use Polish notation, where `K` means a die (for example, `2K10+20` means two ten-sided dice plus 20). `setRng` and `resetRng` inject/restore the random source so rule tests can be deterministic.

`races.ts` contains each race's formula for every characteristic, age dice by age group, fate-points formula, gender-specific height base, languages, night vision, alignment, and psychology. `generateCharacter` adds 2K10 cm to the race/gender height base, rolls fate points (minimum 1), starting skills, a career, and 3K6 gold crowns; it copies the supplied stats and starts notes empty.

Age generation rolls the configured dice for the selected race and age group, adding another complete age roll while the total is under 16. Manual age is constrained to integer years from 16 through 300. Age skill modifiers are table-driven in `ageSkillMods.ts`; its configured bands cover ages 16–215, and ages outside those bands receive modifier 0.

Starting skill count is 1K4 plus the age/race modifier, with a minimum count of one. Elves, dwarves, and halflings receive racial skill additions before class/race skill-table picks. Duplicate skill names are avoided, with a 100-attempt limit on table picks. Career and skill tables are K100 lookup tables, organized by class and race.

### Class eligibility and edits

Class minimums are centralized in `getStatMinimums`:

- Wojownik: WW >= 30.
- Ranger: US >= 30.
- Łotr: I >= 30, or I >= 65 for elves.
- Uczony: Int >= 30 and SW >= 30.

The engine uses those requirements to determine eligibility and generate stats that satisfy a chosen class. In the creation wizard the initial roll is not constrained to any class; the user can reroll individual/all stats and the eligible-class list updates. If there are no eligible classes, the user cannot create until stats make at least one class available.

On an existing sheet, manual stat edits must be integers from 0 to 200 and cannot go below the current class minimum. Rerolling one or all stats also respects the current class minimum. Changing class is allowed only if current stats meet the new class minimum; it rerolls the career and replaces starting gear for the new class. It does not automatically regenerate skills.

Changing an existing character's age asks whether to reroll skills because age affects the starting-skill count. Skill rerolls use the character's current race, age, and class. Career can be rerolled from the table, selected from that race/class's career list, or manually entered.

## Persistence and data safety

`src/storage/characterRepository.ts` defines the storage boundary. The `LocalStorageCharacterRepository` stores one JSON object under the key `bohaterowie.v1`, with `nextId` and an `items` array. IDs increase monotonically and are not reused after deletion. Lists are sorted newest-first. Returned character arrays, skills, and stats are cloned to avoid leaking the stored objects.

Stored records are runtime-validated when read. Missing, malformed JSON or structurally invalid stored data is treated as an empty repository. A localStorage write failure throws a descriptive error. Import validates the incoming JSON/items and reports invalid records; export returns the repository data as formatted JSON. `exportAll`/`importAll` are exported from the storage module and tested, but the current visible UI does not expose import/export controls.

The Zustand store in `src/store/useCharacterStore.ts` is the application-facing API. It owns selected ID and in-memory records, delegates persistence to the repository, and delegates rules to the engine. Mutating a selected character generally persists a partial patch and reloads the list; selection is preserved. `init()` selects the newest saved character, while deleting the selected character selects the newest remaining one (or clears selection).

## UI and interaction details

- `App.tsx` displays an empty-state prompt until a character is selected.
- The sidebar creates, selects, and removes characters. Deletion requires confirmation.
- Basic info supports inline name editing (commit on blur or Enter), age rerolls by age group, and manual age entry.
- The stat grid shows the race's dice formula and highlights characteristics required by the class. Each stat can be rerolled or entered manually; all-stat rerolls require confirmation.
- The skills section displays starting skills and allows rerolling them.
- Gear is displayed from the class data. Notes autosave after a 600 ms debounce and on blur; an explicit save button is also available.
- The shared dialog system provides accessible modals/prompts; nested prompt dialogs are supported.

## Guidance for future changes

- Keep game rules and source tables in `src/rules/`; avoid duplicating rule logic in React components.
- Keep persistence and storage-schema validation in `src/storage/`; route user-facing mutations through the Zustand store.
- When changing `Character`, update its type, repository validation/cloning, creation logic, UI, and relevant tests together. Consider compatibility with existing `bohaterowie.v1` browser data.
- For a new race/class/stat or altered prerequisites, update the central type unions and key lists, data tables, engine logic, UI assumptions, persistence validation, and tests. Search for all uses of the corresponding keys before editing.
- Use the injected RNG in rule tests instead of relying on nondeterministic rolls.
- Preserve the Polish UI language and existing accessibility semantics unless the requested change calls for a deliberate UX change.
- Do not assume table contents or numerical rules are authoritative beyond the data currently encoded here; verify the intended game rules when changing them.
- The storage module has import/export helpers but no UI for them. Treat exposing that capability as a separate user-facing feature, not as an existing screen.
- There is no backend or cross-device sync today. Any remote persistence, authentication, print/export workflow, or new framework is a significant scope/architecture change rather than an extension of existing infrastructure.

## Current known boundaries

- All character data is local to the browser profile and origin; clearing browser storage can remove it.
- There is no server-side validation, account sync, or cross-device sharing.
- Import/export functions exist at module level, but there is no visible import/export UI.
- No print/PDF workflow is evident in the current app.
- The project has no README, contributor guide, or CI workflow in the root/current file tree.
- A `.gitkeep` exists in some directories to preserve folder structure; it does not represent implemented functionality.
