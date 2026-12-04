import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

const modalStack: symbol[] = [];
const BASE_MODAL_Z_INDEX = 50;

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  minWidthClass?: string;
}

/** Accessible portal modal with focus management and a keyboard trap. */
export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  minWidthClass = "min-w-[520px]",
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const modalId = useRef(Symbol("modal"));
  const [zIndex, setZIndex] = useState(BASE_MODAL_Z_INDEX);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const dialog = dialogRef.current;
    const id = modalId.current;
    const previousIndex = modalStack.indexOf(id);
    if (previousIndex !== -1) {
      modalStack.splice(previousIndex, 1);
    }
    modalStack.push(id);
    setZIndex(BASE_MODAL_Z_INDEX + modalStack.length - 1);
    const isTopmost = () => modalStack[modalStack.length - 1] === id;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusableElements = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");

    const focusable = focusableElements();
    (focusable[0] ?? dialog)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopmost()) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) {
        return;
      }

      const elements = focusableElements();
      if (elements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || !dialog.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === last || !dialog.contains(activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const index = modalStack.indexOf(id);
      if (index !== -1) {
        modalStack.splice(index, 1);
      }
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      modalStack[modalStack.length - 1] === modalId.current
    ) {
      onCloseRef.current();
    }
  };

  return createPortal(
    <div
      style={{ zIndex }}
      className="fixed inset-0 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`my-auto w-fit max-w-[95vw] ${minWidthClass} rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl`}
      >
        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
        {footer && (
          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
