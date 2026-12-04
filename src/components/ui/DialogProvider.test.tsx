import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Button } from "./Button";
import { DialogProvider } from "./DialogProvider";
import { Menu } from "./Menu";
import { useDialogs } from "./useDialogs";

afterEach(() => {
  cleanup();
});

function DialogHarness() {
  const { confirm, promptNumber, promptText, promptSelect } = useDialogs();
  const [result, setResult] = useState("");

  return (
    <div>
      <button
        onClick={async () =>
          setResult(
            (await confirm({
              title: "Potwierdzenie",
              message: "Czy kontynuować?",
            }))
              ? "Tak"
              : "Nie",
          )
        }
      >
        Pokaż potwierdzenie
      </button>
      <button
        onClick={async () =>
          setResult(
            (await promptText({
              title: "Tekst",
              label: "Nazwa",
              initial: "Bohater",
            })) ?? "Anulowano",
          )
        }
      >
        Pokaż tekst
      </button>
      <button
        onClick={async () =>
          setResult(
            String(
              (await promptNumber({
                title: "Liczba",
                label: "Wiek",
                initial: 20,
                min: 16,
                max: 100,
              })) ?? "Anulowano",
            ),
          )
        }
      >
        Pokaż liczbę
      </button>
      <button
        onClick={async () =>
          setResult(
            (await promptSelect({
              title: "Klasa",
              label: "Wybierz klasę",
              options: ["Wojownik", "Ranger"],
              initialIndex: 1,
            })) ?? "Anulowano",
          )
        }
      >
        Pokaż wybór
      </button>
      <output>{result}</output>
    </div>
  );
}

describe("DialogProvider", () => {
  it("resolves confirmation and text prompts", async () => {
    render(
      <DialogProvider>
        <DialogHarness />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pokaż potwierdzenie" }));
    expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Tak"),
    );

    fireEvent.click(screen.getByRole("button", { name: "Pokaż tekst" }));
    const textInput = screen.getByRole("textbox", {
      name: "Nazwa",
    }) as HTMLInputElement;
    expect(textInput.value).toBe("Bohater");
    fireEvent.change(textInput, { target: { value: "Agnieszka" } });
    fireEvent.keyDown(textInput, { key: "Enter" });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Agnieszka"),
    );
  });

  it("validates number prompts and returns a selected option", async () => {
    render(
      <DialogProvider>
        <DialogHarness />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pokaż liczbę" }));
    const numberInput = screen.getByRole("spinbutton", {
      name: "Wiek",
    }) as HTMLInputElement;
    fireEvent.change(numberInput, { target: { value: "101" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByRole("alert").textContent).toContain(
      "Wpisz liczbę całkowitą z zakresu 16–100.",
    );

    fireEvent.change(numberInput, { target: { value: "42" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("42"),
    );

    fireEvent.click(screen.getByRole("button", { name: "Pokaż wybór" }));
    expect(
      (screen.getByRole("combobox", {
        name: "Wybierz klasę",
      }) as HTMLSelectElement).value,
    ).toBe("Ranger");
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Ranger"),
    );
  });

  it("resolves cancellation on Escape", async () => {
    render(
      <DialogProvider>
        <DialogHarness />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pokaż tekst" }));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Anulowano"),
    );
  });

  it("traps focus, locks body scrolling, and restores focus when closed", () => {
    render(
      <DialogProvider>
        <DialogHarness />
      </DialogProvider>,
    );
    const trigger = screen.getByRole("button", {
      name: "Pokaż potwierdzenie",
    });
    const originalOverflow = document.body.style.overflow;

    trigger.focus();
    fireEvent.click(trigger);
    expect(document.body.style.overflow).toBe("hidden");

    const cancelButton = screen.getByRole("button", { name: "Anuluj" });
    const confirmButton = screen.getByRole("button", { name: "OK" });
    expect(document.activeElement).toBe(cancelButton);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(confirmButton);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.activeElement).toBe(trigger);
  });
});

describe("Menu", () => {
  it("supports arrow navigation and closes after selection", () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={(props) => <Button {...props}>Otwórz menu</Button>}
        items={[
          { label: "Pierwsza pozycja", onSelect: () => undefined },
          { type: "separator" },
          { label: "Druga pozycja", onSelect },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Otwórz menu" }));
    const menu = screen.getByRole("menu");
    const secondItem = screen.getByRole("menuitem", {
      name: "Druga pozycja",
    });
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(secondItem);
    fireEvent.keyDown(menu, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
