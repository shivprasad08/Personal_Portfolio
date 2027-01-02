"use client";

// Structure and keyboard behaviour adapted from "Command Palette" by PrequelUI Animate (MIT),
// https://21st.dev/@infiniterraetincelle/components/command-palette

import { type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookIcon, HashIcon, type Icon, RepoIcon, SearchIcon, XIcon } from "@primer/octicons-react";
import Kbd from "@/components/ui/Kbd";
import { score } from "@/lib/fuzzy";
import { searchKeys } from "@/lib/platform";
import type { SearchIndex } from "@/lib/search-index";
import { ACTIONS, type ActionId, SHORTCUTS } from "./actions";
import { addRecent, getRecent } from "./recent";
import { areSingleKeysOn, setSingleKeys } from "./single-key";

export type View = "search" | "shortcuts";

const MAX_SECTIONS = 8;
const LIST_ID = "command-list";

interface Command {
  id: string;
  group: "Projects" | "Case studies" | "Actions";
  label: string;
  /** Shown after the label, and searched. */
  detail?: string;
  /** Searched only. */
  words?: string;
  icon: Icon;
  keys?: string;
  run: () => void;
}

export interface PaletteProps {
  view: View;
  index: SearchIndex;
  /** Closes the dialog, then runs what was chosen. */
  onClose: (run?: () => void) => void;
  onVisit: (href: string) => void;
  onAction: (id: ActionId) => void;
}

function toCommands({ index, onVisit, onAction }: Pick<PaletteProps, "index" | "onVisit" | "onAction">): Command[] {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return [
    ...ACTIONS.filter(({ id }) => id !== "open-source" || index.hasOpenSource).map(
      ({ id, label, ...rest }): Command => ({
        ...rest,
        id: `action:${id}`,
        group: "Actions",
        // The demo is a still picture then.
        label: id === "raft" && reducedMotion ? "Go to Raft demo" : label,
        run: () => onAction(id),
      })
    ),
    ...index.projects.map(({ title, href }): Command => {
      const isCaseStudy = href.startsWith("/");
      return {
        id: `project:${href}`,
        group: "Projects",
        label: title,
        detail: isCaseStudy ? "Case study" : "GitHub",
        icon: isCaseStudy ? BookIcon : RepoIcon,
        run: () => onVisit(href),
      };
    }),
    ...index.sections.map(
      ({ project, heading, href }): Command => ({
        id: `section:${href}`,
        group: "Case studies",
        label: heading,
        detail: project,
        icon: HashIcon,
        run: () => onVisit(href),
      })
    ),
  ];
}

interface Group {
  name: string;
  commands: Command[];
}

/** Without a query: the last ones, then actions and projects. With one: every match, in the order of the best of each group. */
function toGroups(commands: Command[], query: string, recent: string[]): Group[] {
  const inGroup = (name: string) => commands.filter((command) => command.group === name);
  if (!query.trim()) {
    const last = recent.flatMap((id) => commands.find((command) => command.id === id) ?? []);
    const rest = (name: string) => inGroup(name).filter((command) => !last.includes(command));
    return [
      { name: "Recent", commands: last },
      { name: "Actions", commands: rest("Actions") },
      { name: "Projects", commands: rest("Projects") },
    ].filter((group) => group.commands.length > 0);
  }

  return ["Projects", "Actions", "Case studies"]
    .map((name) => {
      const matches = inGroup(name)
        .map((command) => ({
          command,
          points: score(query, command.label, `${command.detail ?? ""} ${command.words ?? ""}`),
        }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points)
        .slice(0, name === "Case studies" ? MAX_SECTIONS : undefined);
      return { name, commands: matches.map(({ command }) => command), best: matches[0]?.points ?? 0 };
    })
    .filter(({ best }) => best > 0)
    .sort((a, b) => b.best - a.best);
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="-mr-2 flex shrink-0 cursor-pointer items-center rounded-md p-2 text-fg-muted transition-colors hover:text-fg max-md:p-3"
    >
      <span className="sr-only">Close</span>
      <Kbd keys="Esc" className="max-md:hidden" />
      <XIcon size={20} className="md:hidden" />
    </button>
  );
}

function Search({ index, onClose, onVisit, onAction }: Omit<PaletteProps, "view">) {
  const [commands] = useState(() => toCommands({ index, onVisit, onAction }));
  const [recent] = useState(getRecent);
  const [hasKeys] = useState(areSingleKeysOn);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const groups = toGroups(commands, query, recent);
  const results = groups.flatMap((group) => group.commands);
  const optionId = (i: number) => `command-${i}`;

  const choose = (command: Command) => {
    addRecent(command.id);
    onClose(command.run);
  };

  const moveTo = (i: number) => {
    setActive(i);
    // The first one brings its heading along.
    const option = document.getElementById(optionId(i));
    if (i === 0) list.current?.scrollTo(0, 0);
    else option?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || results.length === 0) return;
    if (event.key === "ArrowDown") moveTo((active + 1) % results.length);
    else if (event.key === "ArrowUp") moveTo((active - 1 + results.length) % results.length);
    else if (event.key === "Enter") choose(results[active]);
    else return;
    event.preventDefault();
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <SearchIcon size={16} className="shrink-0 text-fg-muted" />
        <input
          autoFocus
          role="combobox"
          aria-label="Search projects, case studies and actions"
          aria-expanded={results.length > 0}
          aria-controls={LIST_ID}
          aria-autocomplete="list"
          aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            list.current?.scrollTo(0, 0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects and actions"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          // 16px, as iPhones zoom into smaller fields. The dialog has one field, so it needs no focus ring.
          className="h-14 w-full min-w-0 bg-transparent text-base text-ellipsis text-fg outline-none placeholder:text-fg-muted"
        />
        <CloseButton onClose={() => onClose()} />
      </div>

      <div
        ref={list}
        id={LIST_ID}
        role="listbox"
        aria-label="Results"
        // Keeps the focus in the field.
        onMouseDown={(event) => event.preventDefault()}
        className={`min-h-0 overflow-y-auto overscroll-contain ${results.length > 0 ? "flex-1 p-2" : ""}`}
      >
        {groups.map(({ name, commands: shown }) => (
          <div key={name} role="group" aria-label={name}>
            <p aria-hidden className="px-2 pt-2 pb-1 text-xs font-semibold text-fg-muted">
              {name}
            </p>
            {shown.map((command) => {
              const i = results.indexOf(command);
              const { icon: CommandIcon, label, detail, keys } = command;
              return (
                <div
                  key={command.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  // Not "enter", which would also fire when the keyboard scrolls the list under the pointer.
                  onPointerMove={() => i !== active && setActive(i)}
                  onClick={() => choose(command)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm text-fg md:min-h-9 ${
                    i === active ? "bg-border" : ""
                  }`}
                >
                  <CommandIcon size={16} className="shrink-0 text-fg-muted" />
                  <span className="min-w-0 truncate">{label}</span>
                  {detail && <span className={`ml-auto shrink-0 text-xs ${i === active ? "text-fg" : "text-fg-muted"}`}>{detail}</span>}
                  {keys && hasKeys && <Kbd keys={keys} className="ml-auto max-md:hidden" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {/* Always there, as screen readers only announce changes inside an existing region. */}
      <p role="status" className={results.length > 0 ? "sr-only" : "px-4 py-8 text-center text-sm text-fg-muted"}>
        {results.length > 0
          ? query.trim() && `${results.length} result${results.length === 1 ? "" : "s"}`
          : `Nothing found for “${query.trim()}”`}
      </p>
    </>
  );
}

function Shortcuts({ onClose }: Pick<PaletteProps, "onClose">) {
  const [isOn, setIsOn] = useState(areSingleKeysOn);
  return (
    <>
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <h2 className="text-sm font-semibold">Keyboard shortcuts</h2>
        <CloseButton onClose={() => onClose()} />
      </div>
      <dl className="min-h-0 overflow-y-auto p-4 text-sm">
        {[{ label: "Search", keys: searchKeys() }, ...SHORTCUTS].map(({ label, keys }) => (
          <div
            key={keys}
            className={`flex items-center justify-between gap-4 py-2 ${isOn || keys === searchKeys() ? "" : "text-fg-muted"}`}
          >
            <dt>{label}</dt>
            <dd>
              <Kbd keys={keys} />
            </dd>
          </div>
        ))}
      </dl>
      {/* Speech input and shaky hands can press single keys by accident (WCAG 2.1.4). */}
      <label className="flex cursor-pointer items-start gap-3 border-t border-border p-4 text-sm">
        <input
          type="checkbox"
          checked={isOn}
          onChange={(event) => {
            setSingleKeys(event.target.checked);
            setIsOn(event.target.checked);
          }}
          className="mt-[2px] size-4 shrink-0 cursor-pointer accent-accent"
        />
        <span>
          Single-key shortcuts
          <span className="block text-xs text-fg-muted">When off, only {searchKeys()} works.</span>
        </span>
      </label>
    </>
  );
}

interface DialogProps {
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * The browser's modal dialog keeps the focus inside, blocks the page behind it and closes on Escape. On phones it
 * fills the screen above the keyboard.
 */
function Dialog({ label, className, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => dialog.current!.showModal(), []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const fit = () => dialog.current?.style.setProperty("--visible-height", `${viewport.height}px`);
    fit();
    viewport.addEventListener("resize", fit);
    return () => viewport.removeEventListener("resize", fit);
  }, []);

  /** The browser lets Tab leave for its own toolbar. */
  const keepFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("input, button")];
    const i = stops.indexOf(document.activeElement as HTMLElement);
    stops[(i + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    event.preventDefault();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={onClose}
      onKeyDown={keepFocus}
      // The backdrop belongs to the dialog itself, everything else is inside one of its children.
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className={`palette fixed inset-x-0 top-0 m-0 h-(--visible-height) max-h-none w-full max-w-none flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)] text-fg backdrop:bg-canvas/80 open:flex md:mx-auto md:mt-[12vh] md:max-h-[76vh] md:w-[600px] md:rounded-md md:border md:border-border ${className}`}
    >
      {children}
    </dialog>
  );
}

export default function Palette({ view, ...props }: PaletteProps) {
  const close = () => props.onClose();
  return view === "search" ? (
    // One height, so that it stays still while typing.
    <Dialog label="Command palette" className="md:h-[480px]" onClose={close}>
      <Search {...props} />
    </Dialog>
  ) : (
    <Dialog label="Keyboard shortcuts" className="md:h-fit" onClose={close}>
      <Shortcuts onClose={props.onClose} />
    </Dialog>
  );
}
