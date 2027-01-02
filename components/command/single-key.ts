const KEY = "single-key-shortcuts";

/** Used instead where the browser doesn't let the site store anything: lasts until the page is reloaded. */
let fallback = true;

/** Whether keys such as "r" and "g p" do something. Ctrl K and ⌘ K always work. Browser only. */
export function areSingleKeysOn() {
  try {
    return fallback && localStorage.getItem(KEY) !== "off";
  } catch {
    return fallback;
  }
}

export function setSingleKeys(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
    fallback = true;
  } catch {
    fallback = on;
  }
}
