const PLAY_EVENT = "app:play-raft";

/** Where the simulation is on the homepage. */
export const RAFT_DEMO_ID = "raft-demo";

/** Starts the simulation again if it is paused. One that isn't loaded yet starts by itself once it is on screen. */
export const playRaftDemo = () => window.dispatchEvent(new Event(PLAY_EVENT));

export function onPlayRaftDemo(play: () => void) {
  window.addEventListener(PLAY_EVENT, play);
  return () => window.removeEventListener(PLAY_EVENT, play);
}
