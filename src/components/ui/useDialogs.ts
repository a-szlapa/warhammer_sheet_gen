import { useContext } from "react";
import { DialogContext } from "./dialogContext";

/** Returns the Promise-based dialog functions from the nearest provider. */
export function useDialogs() {
  const dialogs = useContext(DialogContext);
  if (!dialogs) {
    throw new Error("useDialogs musi być użyty wewnątrz DialogProvider.");
  }
  return dialogs;
}
