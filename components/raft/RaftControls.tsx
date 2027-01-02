import { HistoryIcon, type Icon, PauseIcon, PlayIcon, PlusIcon, SyncIcon, XCircleIcon } from "@primer/octicons-react";
import Button from "@/components/ui/Button";

export interface RaftActions {
  toggle: () => void;
  write: () => void;
  killLeader: () => void;
  restart: () => void;
  reset: () => void;
}

interface RaftControlsProps {
  playing: boolean;
  hasLeader: boolean;
  hasStopped: boolean;
  /** Missing until the simulation has loaded. */
  actions?: RaftActions;
}

// From 480px the buttons are joined into one row, like a GitHub button group.
const JOINED =
  "min-[480px]:not-first:-ml-px min-[480px]:not-first:rounded-l-none min-[480px]:not-last:rounded-r-none focus-visible:z-10";

export default function RaftControls({ playing, hasLeader, hasStopped, actions }: RaftControlsProps) {
  const buttons: [label: string, icon: Icon, enabled: boolean, onClick?: () => void][] = [
    [playing ? "Pause" : "Play", playing ? PauseIcon : PlayIcon, true, actions?.toggle],
    ["Write", PlusIcon, hasLeader, actions?.write],
    ["Kill leader", XCircleIcon, hasLeader, actions?.killLeader],
    ["Restart", SyncIcon, hasStopped, actions?.restart],
    ["Reset", HistoryIcon, true, actions?.reset],
  ];

  return (
    <div role="group" aria-label="Simulation controls" className="flex noscript:hidden flex-wrap justify-center gap-2 min-[480px]:flex-nowrap min-[480px]:gap-0">
      {buttons.map(([label, ButtonIcon, enabled, onClick], i) => (
        // `disabled` would drop the keyboard focus when a click makes its own button unavailable.
        <Button
          key={i}
          size="small"
          aria-disabled={!enabled || undefined}
          onClick={enabled ? onClick : undefined}
          // One width for Play and Pause, so that the row doesn't move.
          className={`relative whitespace-nowrap ${JOINED} ${i === 0 ? "w-[68px]" : ""}`}
        >
          <ButtonIcon size={12} className="shrink-0" /> {label}
        </Button>
      ))}
    </div>
  );
}
