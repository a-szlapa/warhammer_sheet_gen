import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, KeyboardEvent, ReactNode } from "react";

export type MenuItem =
  | { label: string; onSelect: () => void }
  | { type: "separator" };

export type MenuTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string;
};

export interface MenuProps {
  trigger: (props: MenuTriggerProps) => ReactNode;
  items: MenuItem[];
}

/** A keyboard-navigable popover menu anchored to its trigger. */
export function Menu({ trigger, items }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const focusTrigger = useCallback(() => {
    wrapperRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, []);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      focusTrigger();
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const wrapper = wrapperRef.current;
    const menu = menuRef.current;
    if (wrapper && menu) {
      const wrapperRect = wrapper.getBoundingClientRect();
      const menuWidth = menu.getBoundingClientRect().width;
      setAlignRight(wrapperRect.left + menuWidth > window.innerWidth);
      menu.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !wrapperRef.current?.contains(event.target)
      ) {
        closeMenu();
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open, closeMenu]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menuItems =
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]',
      ) ?? [];
    if (menuItems.length === 0) {
      if (event.key === "Escape") {
        closeMenu(true);
      }
      return;
    }

    const currentIndex = Array.from(menuItems).indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const start = currentIndex === -1 ? (direction === 1 ? -1 : 0) : currentIndex;
      const nextIndex = (start + direction + menuItems.length) % menuItems.length;
      menuItems[nextIndex].focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      menuItems[event.key === "Home" ? 0 : menuItems.length - 1].focus();
    } else if (event.key === "Enter" && currentIndex !== -1) {
      event.preventDefault();
      menuItems[currentIndex].click();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    }
  };

  const triggerProps: MenuTriggerProps = {
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": menuId,
    onClick: () => setOpen((currentlyOpen) => !currentlyOpen),
    onKeyDown: (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
      }
    },
  };

  const selectItem = (item: Extract<MenuItem, { label: string }>) => {
    try {
      item.onSelect();
    } finally {
      closeMenu(true);
    }
  };

  return (
    <div ref={wrapperRef} className="relative inline-block">
      {trigger(triggerProps)}
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-orientation="vertical"
          onKeyDown={handleMenuKeyDown}
          className={`absolute top-full z-40 mt-2 min-w-56 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl ${
            alignRight ? "right-0" : "left-0"
          }`}
        >
          {items.map((item, index) =>
            "type" in item ? (
              <div
                key={`separator-${index}`}
                role="separator"
                aria-orientation="horizontal"
                className="my-1 border-t border-slate-200"
              />
            ) : (
              <button
                key={`${item.label}-${index}`}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => selectItem(item)}
                className="flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
              >
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
