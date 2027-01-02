/** Scrolls to an element of this page and moves the focus there, like a click on a link to it. */
export function jumpTo(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
  element.scrollIntoView();
  // Sections can't be focused otherwise. Without this, Tab would go on from the old place.
  if (element.tabIndex < 0) element.tabIndex = -1;
  element.focus({ preventScroll: true });
}
