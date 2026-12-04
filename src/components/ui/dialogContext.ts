import { createContext } from "react";

export interface DialogApi {
  alert(options: { title: string; message: string }): Promise<void>;
  confirm(options: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
  }): Promise<boolean>;
  promptText(options: {
    title: string;
    label: string;
    initial?: string;
    confirmLabel?: string;
  }): Promise<string | null>;
  promptNumber(options: {
    title: string;
    label: string;
    initial: number;
    min: number;
    max: number;
  }): Promise<number | null>;
  promptSelect(options: {
    title: string;
    label: string;
    options: string[];
    initialIndex?: number;
  }): Promise<string | null>;
}

export const DialogContext = createContext<DialogApi | null>(null);
