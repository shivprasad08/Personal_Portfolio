"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const SHOW_MS = 300;
/** Time to move the pointer from the element onto its tooltip. */
const HIDE_MS = 100;
const GAP_PX = 6;
const EDGE_PX = 8;
const ID = "tooltip";

/** `data-tooltip` without a value repeats the element's `aria-label` for people who see only an icon. */
const textOf = (trigger: HTMLElement) => trigger.dataset.tooltip || trigger.getAttribute("aria-label") || "";

function findTrigger(target: EventTarget | null) {
  const trigger = target instanceof Element ? target.closest<HTMLElement>("[data-tooltip]") : null;
  // `data-tooltip-max`: widest screen on which the tooltip is needed, as wider ones show the text itself.
  const max = trigger?.dataset.tooltipMax;
  return max && window.innerWidth > Number(max) ? null : trigger;
}

/**
 * The one tooltip of the site. Any element, also in server components, gets it with `data-tooltip="Text"`.
 * Shown on hover, keyboard focus and, for elements that do nothing else, on tap. Escape hides it. Elements that can't
 * be focused need the same information as text for screen readers.
 */
export default function Tooltips() {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const text = trigger ? textOf(trigger) : "";

  useEffect(() => {
    let shown: HTMLElement | null = null;
    let timer: number | undefined;
    const change = (next: HTMLElement | null, delay: number) => {
      window.clearTimeout(timer);
      if (next === shown) return;
      timer = window.setTimeout(() => {
        shown = next;
        setTrigger(next);
      }, delay);
    };

    const onPointerOver = ({ target, pointerType }: PointerEvent) => {
      if (pointerType === "touch") return;
      if (box.current!.contains(target as Node)) return window.clearTimeout(timer);
      const next = findTrigger(target);
      // Once one is open, its neighbours follow at once.
      change(next, next ? (shown ? 0 : SHOW_MS) : HIDE_MS);
    };
    const onPointerLeave = () => change(null, HIDE_MS);
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!box.current!.contains(target as Node)) change(null, 0);
    };
    const onClick = (event: MouseEvent) => {
      if ((event as PointerEvent).pointerType !== "touch") return;
      const next = findTrigger(event.target);
      if (next && !next.closest("a, button")) change(next, 0);
    };
    const onFocusIn = ({ target }: FocusEvent) => {
      if (target instanceof Element && target.matches(":focus-visible") && !document.documentElement.dataset.input) {
        change(findTrigger(target), 0);
      }
    };
    const onFocusOut = () => change(null, 0);
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") change(null, 0);
    };

    document.addEventListener("pointerover", onPointerOver);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", onPointerOver);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Above the element, or below it where there is no room, and always inside the screen.
  useLayoutEffect(() => {
    if (!trigger) return;
    const place = () => {
      if (!trigger.isConnected) return setTrigger(null);
      const { style, offsetWidth, offsetHeight } = box.current!;
      const { top, bottom, left, width } = trigger.getBoundingClientRect();
      const right = document.documentElement.clientWidth - offsetWidth - EDGE_PX;
      const above = top - offsetHeight - GAP_PX;
      style.left = `${Math.max(EDGE_PX, Math.min(left + width / 2 - offsetWidth / 2, right))}px`;
      style.top = `${above >= EDGE_PX ? above : bottom + GAP_PX}px`;
    };
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    // A new page removes the element without any event from it.
    const observer = new MutationObserver(() => !trigger.isConnected && setTrigger(null));
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      observer.disconnect();
    };
  }, [trigger]);

  // Read after the element's name, unless it is the name.
  useEffect(() => {
    if (!trigger) return;
    const name = trigger.getAttribute("aria-label") ?? trigger.textContent.trim();
    if (name === textOf(trigger)) return;
    trigger.setAttribute("aria-describedby", ID);
    return () => trigger.removeAttribute("aria-describedby");
  }, [trigger]);

  return (
    <div
      ref={box}
      id={ID}
      role="tooltip"
      hidden={!trigger}
      // Over the graph it must not cover the days above the one pointed at.
      className={`fixed z-50 max-w-[min(320px,calc(100vw-16px))] rounded-md border border-border bg-surface-hover px-2 py-1 text-xs break-words text-fg ${
        trigger?.role === "gridcell" ? "pointer-events-none" : ""
      }`}
    >
      {text}
    </div>
  );
}
