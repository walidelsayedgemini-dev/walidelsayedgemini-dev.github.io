import { scrollToId } from "./util";

/** Focus the picker, not an automatic download. Preserve current query and native Back. */
export function openCvPicker() {
  const section = document.getElementById("cv-downloads");
  if (!section) { if (location.hash !== "#cv-downloads") location.hash = "cv-downloads"; return; }
  if (location.hash !== "#cv-downloads") history.pushState(history.state, "", "#cv-downloads");
  section.focus({ preventScroll: true });
  scrollToId("cv-downloads");
}
