/** Copy only by visitor action; return false rather than announce a failed copy. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Fall back for browsers that deny clipboard permission. */ }
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("aria-label", "Copy text");
  field.style.cssText = "position:fixed;inset:0;opacity:0;pointer-events:none";
  // Keep the fallback inside an active dialog: the underlying main may be inert.
  const host = document.querySelector('[role="dialog"][aria-modal="true"]') ?? document.body;
  host.append(field);
  try { field.focus(); field.select(); return document.execCommand("copy"); }
  catch { return false; }
  finally { field.remove(); previous?.focus({ preventScroll: true }); }
}
