import { useCallback, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "./Button";
import { Field, inputClass } from "./Field";
import { Modal } from "./Modal";
import { DialogContext } from "./dialogContext";
import type { DialogApi } from "./dialogContext";

type DialogValue = boolean | number | string | null;

type DialogRequest =
  | {
      id: number;
      kind: "alert";
      title: string;
      message: string;
      resolve: () => void;
    }
  | {
      id: number;
      kind: "confirm";
      title: string;
      message: string;
      confirmLabel?: string;
      cancelLabel?: string;
      resolve: (value: boolean) => void;
    }
  | {
      id: number;
      kind: "promptText";
      title: string;
      label: string;
      initial?: string;
      confirmLabel?: string;
      resolve: (value: string | null) => void;
    }
  | {
      id: number;
      kind: "promptNumber";
      title: string;
      label: string;
      initial: number;
      min: number;
      max: number;
      resolve: (value: number | null) => void;
    }
  | {
      id: number;
      kind: "promptSelect";
      title: string;
      label: string;
      options: string[];
      initialIndex?: number;
      resolve: (value: string | null) => void;
    };

interface ActiveDialogProps {
  dialog: DialogRequest;
  onResolve: (value: DialogValue) => void;
  onCancel: () => void;
}

function ActiveDialog({ dialog, onResolve, onCancel }: ActiveDialogProps) {
  const [textValue, setTextValue] = useState(
    dialog.kind === "promptText" ? (dialog.initial ?? "") : "",
  );
  const [numberValue, setNumberValue] = useState(
    dialog.kind === "promptNumber" ? String(dialog.initial) : "",
  );
  const [selectValue, setSelectValue] = useState(() => {
    if (dialog.kind !== "promptSelect") {
      return "";
    }
    return (
      dialog.options[dialog.initialIndex ?? 0] ?? dialog.options[0] ?? ""
    );
  });
  const [numberError, setNumberError] = useState("");
  const fieldId = `dialog-field-${dialog.id}`;
  const errorId = `dialog-error-${dialog.id}`;

  const submit = () => {
    switch (dialog.kind) {
      case "alert":
        onResolve(true);
        break;
      case "confirm":
        onResolve(true);
        break;
      case "promptText":
        onResolve(textValue);
        break;
      case "promptNumber": {
        const value = Number(numberValue);
        if (
          numberValue.trim() === "" ||
          !Number.isInteger(value) ||
          value < dialog.min ||
          value > dialog.max
        ) {
          setNumberError(
            `Wpisz liczbę całkowitą z zakresu ${dialog.min}–${dialog.max}.`,
          );
          return;
        }
        onResolve(value);
        break;
      }
      case "promptSelect":
        onResolve(selectValue);
        break;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  };

  const confirmLabel =
    dialog.kind === "confirm" || dialog.kind === "promptText"
      ? (dialog.confirmLabel ?? "OK")
      : "OK";
  const cancelLabel =
    dialog.kind === "confirm"
      ? (dialog.cancelLabel ?? "Anuluj")
      : "Anuluj";

  return (
    <Modal
      open
      title={dialog.title}
      onClose={onCancel}
      footer={
        <>
          {dialog.kind !== "alert" && (
            <Button variant="secondary" onClick={onCancel}>
              {cancelLabel}
            </Button>
          )}
          <Button onClick={submit}>{confirmLabel}</Button>
        </>
      }
    >
      <div onKeyDown={handleKeyDown}>
        {(dialog.kind === "alert" || dialog.kind === "confirm") && (
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {dialog.message}
          </p>
        )}
        {dialog.kind === "promptText" && (
          <Field label={dialog.label} htmlFor={fieldId}>
            <input
              id={fieldId}
              type="text"
              value={textValue}
              onChange={(event) => setTextValue(event.target.value)}
              className={inputClass}
            />
          </Field>
        )}
        {dialog.kind === "promptNumber" && (
          <Field
            label={dialog.label}
            htmlFor={fieldId}
            hint={`Dozwolony zakres: ${dialog.min}–${dialog.max}.`}
          >
            <input
              id={fieldId}
              type="number"
              step={1}
              min={dialog.min}
              max={dialog.max}
              value={numberValue}
              aria-invalid={numberError !== ""}
              aria-describedby={numberError ? errorId : undefined}
              onChange={(event) => {
                setNumberValue(event.target.value);
                setNumberError("");
              }}
              className={inputClass}
            />
            {numberError && (
              <p id={errorId} role="alert" className="mt-1 text-sm text-red-700">
                {numberError}
              </p>
            )}
          </Field>
        )}
        {dialog.kind === "promptSelect" && (
          <Field label={dialog.label} htmlFor={fieldId}>
            <select
              id={fieldId}
              value={selectValue}
              onChange={(event) => setSelectValue(event.target.value)}
              className={inputClass}
            >
              {dialog.options.map((option, index) => (
                <option key={`${option}-${index}`} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>
    </Modal>
  );
}

interface DialogProviderProps {
  children: ReactNode;
}

/** Provides queued, Promise-based confirm and input dialogs to the app. */
export function DialogProvider({ children }: DialogProviderProps) {
  const [dialogs, setDialogs] = useState<DialogRequest[]>([]);
  const dialogsRef = useRef<DialogRequest[]>([]);
  const nextIdRef = useRef(1);

  const enqueue = useCallback((dialog: DialogRequest) => {
    const nextDialogs = [...dialogsRef.current, dialog];
    dialogsRef.current = nextDialogs;
    setDialogs(nextDialogs);
  }, []);

  const alert = useCallback(
    (options: Parameters<DialogApi["alert"]>[0]) =>
      new Promise<void>((resolve) => {
        enqueue({
          id: nextIdRef.current++,
          kind: "alert",
          ...options,
          resolve,
        });
      }),
    [enqueue],
  );

  const confirm = useCallback(
    (options: Parameters<DialogApi["confirm"]>[0]) =>
      new Promise<boolean>((resolve) => {
        enqueue({
          id: nextIdRef.current++,
          kind: "confirm",
          ...options,
          resolve,
        });
      }),
    [enqueue],
  );

  const promptText = useCallback(
    (options: Parameters<DialogApi["promptText"]>[0]) =>
      new Promise<string | null>((resolve) => {
        enqueue({
          id: nextIdRef.current++,
          kind: "promptText",
          ...options,
          resolve,
        });
      }),
    [enqueue],
  );

  const promptNumber = useCallback(
    (options: Parameters<DialogApi["promptNumber"]>[0]) =>
      new Promise<number | null>((resolve) => {
        enqueue({
          id: nextIdRef.current++,
          kind: "promptNumber",
          ...options,
          resolve,
        });
      }),
    [enqueue],
  );

  const promptSelect = useCallback(
    (options: Parameters<DialogApi["promptSelect"]>[0]) =>
      new Promise<string | null>((resolve) => {
        enqueue({
          id: nextIdRef.current++,
          kind: "promptSelect",
          ...options,
          resolve,
        });
      }),
    [enqueue],
  );

  const resolveCurrent = useCallback((value: DialogValue) => {
    const [active, ...remaining] = dialogsRef.current;
    if (!active) {
      return;
    }

    dialogsRef.current = remaining;
    setDialogs(remaining);
    switch (active.kind) {
      case "alert":
        active.resolve();
        break;
      case "confirm":
        active.resolve(value === true);
        break;
      case "promptText":
      case "promptSelect":
        active.resolve(typeof value === "string" ? value : null);
        break;
      case "promptNumber":
        active.resolve(typeof value === "number" ? value : null);
        break;
    }
  }, []);

  const cancelCurrent = useCallback(() => {
    const active = dialogsRef.current[0];
    if (!active) {
      return;
    }
    resolveCurrent(
      active.kind === "confirm"
        ? false
        : active.kind === "alert"
          ? true
          : null,
    );
  }, [resolveCurrent]);

  const api = useMemo(
    () => ({ alert, confirm, promptText, promptNumber, promptSelect }),
    [alert, confirm, promptText, promptNumber, promptSelect],
  );
  const activeDialog = dialogs[0];

  return (
    <DialogContext.Provider value={api}>
      {children}
      {activeDialog && (
        <ActiveDialog
          key={activeDialog.id}
          dialog={activeDialog}
          onResolve={resolveCurrent}
          onCancel={cancelCurrent}
        />
      )}
    </DialogContext.Provider>
  );
}
