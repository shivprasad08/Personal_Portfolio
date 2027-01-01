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

export default function RaftControls({ playing, hasLeader, hasStopped, actions }: RaftControlsProps) {
  const buttons: [label: string, enabled: boolean, onClick?: () => void][] = [
    [playing ? "Pause" : "Play", true, actions?.toggle],
    ["Write key", hasLeader, actions?.write],
    ["Kill leader", hasLeader, actions?.killLeader],
    ["Restart node", hasStopped, actions?.restart],
    ["Reset", true, actions?.reset],
  ];

  return (
    <div role="group" aria-label="Simulation controls" className="flex flex-wrap justify-center gap-2">
      {buttons.map(([label, enabled, onClick], i) => (
        // `disabled` would drop the keyboard focus when a click makes its own button unavailable.
        <Button
          key={i}
          aria-disabled={!enabled || undefined}
          onClick={enabled ? onClick : undefined}
          className={i === 0 ? "w-20" : ""}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
