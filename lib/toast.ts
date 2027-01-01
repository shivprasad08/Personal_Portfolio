export interface Toast {
  kind: "success" | "error";
  text: string;
}

export const TOAST_EVENT = "app:toast";

/** Shows a short message; see components/Toaster.tsx. */
export const showToast = (toast: Toast) => window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: toast }));
