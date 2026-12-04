import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Stats } from "@/types";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { RACES } from "@/rules/races";
import { STAT_KEYS } from "@/rules/stats";
import { StatGrid } from "./StatGrid";

function makeStats(value: number): Stats {
  return Object.fromEntries(STAT_KEYS.map(({ key }) => [key, value])) as Stats;
}

afterEach(cleanup);

describe("StatGrid", () => {
  it("shows prerequisite styling and alerts when a reroll fails", async () => {
    const onReroll = vi.fn(() => "Rzut nie spełnia wymagań.");
    render(
      <DialogProvider>
        <StatGrid
          stats={makeStats(30)}
          formulas={RACES["człowiek"].stats}
          minimums={{ ww: 30 }}
          onReroll={onReroll}
          onSet={() => null}
        />
      </DialogProvider>,
    );

    const button = screen.getByRole("button", {
      name: "Zmień cechę WW: 30",
    });
    expect(button.title).toBe(
      "Wzór: 2K10+20 • wymagane przez klasę: ≥ 30",
    );
    expect(screen.getByText("min. 30")).toBeTruthy();

    fireEvent.click(button);
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: "Wylosuj ponownie (2K10+20, min. 30)",
      }),
    );

    expect(onReroll).toHaveBeenCalledWith("ww");
    expect(await screen.findByText("Rzut nie spełnia wymagań.")).toBeTruthy();
  });

  it("uses the class minimum as the manual prompt's minimum", async () => {
    const onSet = vi.fn(() => null);
    render(
      <DialogProvider>
        <StatGrid
          stats={makeStats(30)}
          formulas={RACES["człowiek"].stats}
          minimums={{ ww: 30 }}
          onReroll={() => null}
          onSet={onSet}
        />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Zmień cechę WW: 30" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );

    const input = screen.getByLabelText("Nowa wartość dla WW (min. 30):");
    expect(input).toHaveProperty("min", "30");
    fireEvent.change(input, { target: { value: "35" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    await waitFor(() => expect(onSet).toHaveBeenCalledWith("ww", 35));
  });

  it("alerts when a store rejects a manual value after the prompt allows it", async () => {
    const reason = "Klasa Ranger wymaga US ≥ 30.";
    render(
      <DialogProvider>
        <StatGrid
          stats={makeStats(30)}
          formulas={RACES["człowiek"].stats}
          minimums={{ us: 30 }}
          onReroll={() => null}
          onSet={() => reason}
        />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Zmień cechę US: 30" }));
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Wpisz wartość ręcznie..." }),
    );
    const input = screen.getByLabelText("Nowa wartość dla US (min. 30):");
    fireEvent.change(input, { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(await screen.findByText(reason)).toBeTruthy();
  });

  it("briefly highlights a stat when its value changes", () => {
    const stats = makeStats(30);
    const { rerender } = render(
      <DialogProvider>
        <StatGrid
          stats={stats}
          formulas={RACES["człowiek"].stats}
          onReroll={() => null}
          onSet={() => null}
        />
      </DialogProvider>,
    );

    rerender(
      <DialogProvider>
        <StatGrid
          stats={{ ...stats, ww: 31 }}
          formulas={RACES["człowiek"].stats}
          onReroll={() => null}
          onSet={() => null}
        />
      </DialogProvider>,
    );

    const button = screen.getByRole("button", { name: "Zmień cechę WW: 31" });
    expect(button.parentElement?.parentElement?.className).toContain(
      "bg-emerald-100",
    );
  });
});
