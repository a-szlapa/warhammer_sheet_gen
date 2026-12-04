import { useState } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NewCharacter } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { resetRng, setRng } from "@/rules/engine";
import { NewCharacterDialog } from "./NewCharacterDialog";

afterEach(() => {
  cleanup();
  resetRng();
});

function chooseRequiredInputs() {
  fireEvent.change(screen.getByLabelText("Rasa:"), {
    target: { value: "człowiek" },
  });
  fireEvent.change(screen.getByLabelText("Płeć (wymagana):"), {
    target: { value: "mężczyzna" },
  });
}

function rollWithRequiredInputs() {
  chooseRequiredInputs();
  fireEvent.click(
    screen.getByRole("button", { name: "Wylosuj cechy i wiek" }),
  );
}

describe("NewCharacterDialog", () => {
  it("validates required choices and creates a character with the rolled age", () => {
    setRng(() => 0.5);
    const onCreate = vi.fn<(data: NewCharacter) => void>();
    const onClose = vi.fn();
    render(
      <DialogProvider>
        <NewCharacterDialog open onClose={onClose} onCreate={onCreate} />
      </DialogProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Wylosuj cechy i wiek" }),
    );
    expect(screen.getByText("Wybierz rasę.")).toBeTruthy();
    expect(
      screen.getByText(
        "Płeć jest wymagana — wybierz mężczyznę lub kobietę.",
      ),
    ).toBeTruthy();

    chooseRequiredInputs();
    fireEvent.change(screen.getByLabelText("Imię (opcjonalne):"), {
      target: { value: "  Jan  " },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Wylosuj cechy i wiek" }),
    );

    expect(screen.getByText("24 lat")).toBeTruthy();
    expect(screen.getByText("Rzut: 6K6")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Zmień cechę WW: 32" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Utwórz postać" }),
    ).toHaveProperty("disabled", false);

    fireEvent.click(screen.getByRole("button", { name: "Utwórz postać" }));

    expect(onCreate).toHaveBeenCalledOnce();
    expect(onCreate.mock.calls[0][0]).toMatchObject({
      race: "człowiek",
      gender: "mężczyzna",
      name: "Jan",
      age: 24,
      charClass: "Wojownik",
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("clears stats and age when the selected race changes", () => {
    setRng(() => 0.5);
    render(
      <DialogProvider>
        <NewCharacterDialog
          open
          onClose={() => undefined}
          onCreate={() => undefined}
        />
      </DialogProvider>,
    );

    rollWithRequiredInputs();
    expect(screen.getByText("24 lat")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Rasa:"), {
      target: { value: "elf" },
    });
    expect(
      screen.getByText(
        "Najpierw wylosuj cechy — na ich podstawie sprawdzimy dostępne klasy.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("24 lat")).toBeNull();
    expect(screen.getByText("Rzut wieku: 10K12")).toBeTruthy();
  });

  it("rerolls only one stat and updates age when the age group changes", () => {
    setRng(() => 0.5);
    render(
      <DialogProvider>
        <NewCharacterDialog
          open
          onClose={() => undefined}
          onCreate={() => undefined}
        />
      </DialogProvider>,
    );
    rollWithRequiredInputs();

    setRng(() => 0.999999);
    fireEvent.click(screen.getByRole("button", { name: "Zmień cechę WW: 32" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wylosuj ponownie (2K10+20)" }),
    );
    expect(screen.getByRole("button", { name: "Zmień cechę WW: 40" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Zmień cechę US: 32" })).toBeTruthy();

    setRng(() => 0.5);
    fireEvent.change(screen.getByLabelText("Wiek postaci:"), {
      target: { value: "starszy" },
    });
    expect(screen.getByText("36 lat")).toBeTruthy();
    expect(screen.getByText("Rzut: 6K10")).toBeTruthy();
  });

  it("supports age entry and lets Escape close only the nested prompt", async () => {
    setRng(() => 0.5);
    render(
      <DialogProvider>
        <NewCharacterDialog
          open
          onClose={() => undefined}
          onCreate={() => undefined}
        />
      </DialogProvider>,
    );
    rollWithRequiredInputs();

    fireEvent.click(screen.getByRole("button", { name: "Zmień wiek" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    fireEvent.change(screen.getByLabelText("Nowy wiek (w latach):"), {
      target: { value: "300" },
    });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(await screen.findByText("300 lat")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Zmień cechę WW: 32" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    expect(
      Number(dialogs[1].parentElement?.style.zIndex),
    ).toBeGreaterThan(Number(dialogs[0].parentElement?.style.zIndex));

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    expect(
      screen.getByRole("button", { name: "Utwórz postać" }),
    ).toHaveProperty("disabled", false);
    expect(screen.getByText("300 lat")).toBeTruthy();
  });

  it("resets all inputs and rolled values when reopened", () => {
    setRng(() => 0.5);
    const onCreate = vi.fn<(data: NewCharacter) => void>();
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <DialogProvider>
          <button onClick={() => setOpen(false)}>Zamknij test</button>
          <button onClick={() => setOpen(true)}>Otwórz test</button>
          <NewCharacterDialog
            open={open}
            onClose={() => setOpen(false)}
            onCreate={onCreate}
          />
        </DialogProvider>
      );
    }

    render(<Harness />);
    chooseRequiredInputs();
    fireEvent.change(screen.getByLabelText("Imię (opcjonalne):"), {
      target: { value: "Hilda" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Wylosuj cechy i wiek" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Zamknij test" }));
    fireEvent.click(screen.getByRole("button", { name: "Otwórz test" }));

    expect(screen.getByLabelText("Rasa:")).toHaveProperty("value", "");
    expect(screen.getByLabelText("Płeć (wymagana):")).toHaveProperty(
      "value",
      "",
    );
    expect(screen.getByLabelText("Imię (opcjonalne):")).toHaveProperty(
      "value",
      "",
    );
    expect(
      screen.getByText(
        "Najpierw wylosuj cechy — na ich podstawie sprawdzimy dostępne klasy.",
      ),
    ).toBeTruthy();
  });
});
