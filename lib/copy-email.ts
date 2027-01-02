import { type CopySource, trackCopy } from "@/lib/analytics";
import { showToast } from "@/lib/toast";

/** Copies the address and says how it went. Returns whether it worked. */
export async function copyEmail(email: string, source: CopySource) {
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    showToast({ kind: "error", text: `Couldn't copy. The address is ${email}` });
    return false;
  }
  showToast({ kind: "success", text: "Email copied" });
  trackCopy(source);
  return true;
}
