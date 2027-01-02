import {
  CopyIcon,
  DownloadIcon,
  GitPullRequestIcon,
  type Icon,
  MarkGithubIcon,
  PersonIcon,
  PlayIcon,
  PulseIcon,
  QuestionIcon,
  RepoIcon,
} from "@primer/octicons-react";

export type ActionId =
  | "resume"
  | "email"
  | "github"
  | "linkedin"
  | "projects"
  | "activity"
  | "open-source"
  | "raft"
  | "shortcuts";

interface Action {
  id: ActionId;
  label: string;
  icon: Icon;
  /** Keys to press one after the other, on any page. */
  keys?: string;
  /** More words that find it. */
  words?: string;
}

export const ACTIONS: Action[] = [
  { id: "resume", label: "Download resume", icon: DownloadIcon, keys: "r", words: "cv pdf" },
  { id: "email", label: "Copy email", icon: CopyIcon, words: "contact address mail" },
  { id: "github", label: "Open GitHub", icon: MarkGithubIcon, words: "profile code repositories" },
  { id: "linkedin", label: "Open LinkedIn", icon: PersonIcon, words: "profile contact" },
  { id: "projects", label: "Go to Projects", icon: RepoIcon, keys: "g p", words: "pinned work" },
  { id: "activity", label: "Go to Activity", icon: PulseIcon, keys: "g a", words: "contributions graph commits" },
  {
    id: "open-source",
    label: "Go to Open source",
    icon: GitPullRequestIcon,
    keys: "g o",
    words: "pull requests contributions",
  },
  { id: "raft", label: "Play Raft demo", icon: PlayIcon, words: "mini-redis simulation consensus" },
  { id: "shortcuts", label: "Keyboard shortcuts", icon: QuestionIcon, keys: "?", words: "help keys" },
];

export const SHORTCUTS = ACTIONS.flatMap(({ id, label, keys }) => (keys ? [{ id, label, keys }] : []));
