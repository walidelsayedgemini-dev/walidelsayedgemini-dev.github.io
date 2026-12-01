import { useId, useRef } from "react";
import { useI18n } from "../i18n";
import { useMotionPreference, type MotionMode } from "../lib/motion";
import "../motion-controls.css";

const MODES: MotionMode[] = ["full", "lite", "off"];
const LABELS: Record<MotionMode, { en: string; ar: string }> = {
  full: { en: "Full", ar: "كاملة" },
  lite: { en: "Lite", ar: "خفيفة" },
  off: { en: "Off", ar: "إيقاف" },
};

export function MotionControls() {
  const { lang } = useI18n();
  const { mode, setMode, effectiveMode } = useMotionPreference();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const labelId = useId();
  const label = lang === "ar" ? "تأثيرات الحركة" : "Motion effects";

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    const forward = lang === "ar" ? -1 : 1;
    if (event.key === "ArrowRight") next = (index + forward + MODES.length) % MODES.length;
    else if (event.key === "ArrowLeft") next = (index - forward + MODES.length) % MODES.length;
    else if (event.key === "ArrowDown") next = (index + 1) % MODES.length;
    else if (event.key === "ArrowUp") next = (index - 1 + MODES.length) % MODES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = MODES.length - 1;
    else return;

    event.preventDefault();
    buttons.current[next]?.focus();
    setMode(MODES[next]);
  };

  return (
    <div className="motion-controls" dir={lang === "ar" ? "rtl" : "ltr"}>
      <span className="motion-controls__label" id={labelId}>{label}</span>
      <div className="motion-controls__group" role="radiogroup" aria-labelledby={labelId}>
        {MODES.map((item, index) => (
          <button
            key={item}
            ref={(node) => { buttons.current[index] = node; }}
            className="motion-controls__option"
            type="button"
            role="radio"
            aria-checked={mode === item}
            tabIndex={mode === item ? 0 : -1}
            onClick={() => setMode(item)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {LABELS[item][lang]}
          </button>
        ))}
      </div>
      {effectiveMode !== mode && (
        <span className="motion-controls__note" role="status">
          {lang === "ar" ? "الحركة متوقفة حسب إعداد جهازك." : "Motion is off to respect your device setting."}
        </span>
      )}
    </div>
  );
}

export default MotionControls;
