"use client";

import { type ComponentProps, useEffect, useRef } from "react";

/**
 * A dropdown built on a native `<details>`: the browser handles opening,
 * keyboard and screen readers, and this adds what `<details>` lacks for a
 * menu. It closes on a click or tap outside it, on Escape (focus goes back
 * to the `<summary>`), when focus moves to something outside it, and after
 * a link or button inside it is used.
 */
export function MenuDisclosure(props: ComponentProps<"details">) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const close = () => {
      menu.open = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (menu.open && !menu.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.open) return;
      close();
      menu.querySelector("summary")?.focus();
    };
    // Only when focus lands somewhere else: a click on the panel's padding
    // moves focus to nothing, and mustn't close it.
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (menu.open && next && !menu.contains(next)) close();
    };
    const onClick = (event: MouseEvent) => {
      const used = (event.target as Element).closest("a, button");
      if (used && menu.contains(used) && !used.closest("summary")) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    menu.addEventListener("focusout", onFocusOut);
    menu.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      menu.removeEventListener("focusout", onFocusOut);
      menu.removeEventListener("click", onClick);
    };
  }, []);

  return <details ref={ref} {...props} />;
}
