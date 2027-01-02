"use client";

import { type ComponentType, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { SearchIcon } from "@primer/octicons-react";
import { useRouter } from "next/navigation";
import { rememberHomePosition } from "@/components/case-study/ReturnToProjects";
import { announceHome } from "@/components/HomePending";
import { buttonClasses } from "@/components/ui/Button";
import Kbd from "@/components/ui/Kbd";
import { trackClick } from "@/lib/analytics";
import { copyEmail } from "@/lib/copy-email";
import { jumpTo } from "@/lib/jump";
import { searchKeys } from "@/lib/platform";
import { playRaftDemo, RAFT_DEMO_ID } from "@/lib/raft-sim/play-event";
import { SEARCH_INDEX_URL, type SearchIndex } from "@/lib/search-index";
import { showToast } from "@/lib/toast";
import { type ActionId, SHORTCUTS } from "./actions";
import type { PaletteProps, View } from "./Palette";
import { areSingleKeysOn } from "./single-key";

/** Time for the second key of "g p". */
const SEQUENCE_MS = 1000;

const fetchIndex = async (): Promise<SearchIndex> => {
  const response = await fetch(SEARCH_INDEX_URL);
  if (!response.ok) throw new Error(`Search index: ${response.status}`);
  return response.json();
};

interface Loaded {
  Palette: ComponentType<PaletteProps>;
  index: SearchIndex;
}

let loading: Promise<Loaded> | undefined;

/** The palette and what it searches. Without the index it still has its actions. A failure is tried again next time. */
function load() {
  loading ??= Promise.all([import("./Palette"), fetchIndex().catch(() => null)]).then(
    ([{ default: Palette }, index]) => {
      if (!index) loading = undefined;
      return { Palette, index: index ?? { projects: [], sections: [], hasOpenSource: true } };
    },
    (error) => {
      loading = undefined;
      throw error;
    }
  );
  return loading;
}

function clickLink(attributes: Record<string, string>) {
  const link = document.createElement("a");
  for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
  document.body.append(link);
  link.click();
  link.remove();
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"));

const noUpdates = () => () => {};

interface CommandMenuProps {
  links: { github: string; linkedin: string; email: string; resume: string };
  resumeFileName: string;
}

/** The search button of the header, the command palette it opens, and the keyboard shortcuts of the site. */
export default function CommandMenu({ links, resumeFileName }: CommandMenuProps) {
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<(Loaded & { view: View }) | null>(null);
  /** Gets the focus back. */
  const opener = useRef<HTMLElement>(null);
  /** What was chosen. Runs once the dialog is gone, as the page can't be focused before that. */
  const chosen = useRef<() => void>(undefined);
  const keys = useSyncExternalStore(noUpdates, searchKeys, () => null);

  const show = async (view: View) => {
    try {
      const loaded = await load();
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && active !== document.body ? active : button.current;
      setOpen({ ...loaded, view });
    } catch {
      showToast({ kind: "error", text: "Couldn't open search. Check your connection and try again." });
    }
  };

  const close = (run?: () => void) => {
    chosen.current = run;
    setOpen(null);
  };

  useEffect(() => {
    if (open || !opener.current) return;
    opener.current.focus({ preventScroll: true });
    opener.current = null;
    chosen.current?.();
    chosen.current = undefined;
  }, [open]);

  const goHome = (id: string) => {
    if (window.location.pathname === "/") return jumpTo(id);
    announceHome(`#${id}`);
    router.push(`/#${id}`);
  };

  const visit = (href: string) => {
    if (!href.startsWith("/")) return clickLink({ href, target: "_blank", rel: "noreferrer" });
    const [path, id] = href.split("#");
    if (path === window.location.pathname) return id ? jumpTo(id) : window.scrollTo(0, 0);
    rememberHomePosition();
    router.push(href);
  };

  const runAction = (id: ActionId, source: "palette" | "shortcut") => {
    switch (id) {
      case "resume":
        return clickLink({
          href: links.resume,
          download: resumeFileName,
          ...trackClick("resume_download", { source }),
        });
      case "email":
        return void copyEmail(links.email, "palette");
      case "github":
      case "linkedin":
        return visit(links[id]);
      case "raft":
        goHome(RAFT_DEMO_ID);
        return playRaftDemo();
      case "shortcuts":
        return void show("shortcuts");
      default:
        return goHome(id);
    }
  };

  const prefix = useRef({ key: "", time: 0 });
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing || event.repeat || event.defaultPrevented) return;
    const key = event.key.toLowerCase();
    if (key === "k" && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault(); // Firefox would go to its own search field
      return open ? close() : void show("search");
    }

    if (event.metaKey || event.ctrlKey || event.altKey || key.length !== 1 || !areSingleKeysOn()) return;
    if (isTyping(event.target) || document.querySelector('dialog[open], [aria-modal="true"]')) return;
    const isSecond = event.timeStamp - prefix.current.time < SEQUENCE_MS;
    const pressed = isSecond && prefix.current.key ? `${prefix.current.key} ${key}` : key;
    prefix.current = { key: SHORTCUTS.some(({ keys }) => keys.startsWith(`${key} `)) ? key : "", time: event.timeStamp };
    const shortcut = SHORTCUTS.find(({ keys }) => keys === pressed);
    if (!shortcut) return;
    event.preventDefault();
    prefix.current.key = "";
    runAction(shortcut.id, "shortcut");
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Once the page is done, so that the palette opens at once without slowing the page down.
  useEffect(() => {
    const preload = () => void load().catch(() => {});
    const timer = window.setTimeout(preload, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => void show("search")}
        className={`${buttonClasses({ size: "small" })} relative noscript:hidden after:absolute after:inset-x-0 after:-inset-y-1 max-md:border-0 max-md:bg-transparent max-md:p-3`}
      >
        <SearchIcon size={20} className="md:hidden" />
        <SearchIcon size={16} className="text-fg-muted max-md:hidden" />
        <span className="max-md:sr-only">Search</span>
        {/* Only the browser knows the system. Its place is kept until then. */}
        <span aria-hidden className="flex min-w-[58px] justify-end max-md:hidden">{keys && <Kbd keys={keys} />}</span>
      </button>
      {open && (
        <open.Palette
          view={open.view}
          index={open.index}
          onClose={close}
          onVisit={visit}
          onAction={(id) => runAction(id, "palette")}
        />
      )}
    </>
  );
}
