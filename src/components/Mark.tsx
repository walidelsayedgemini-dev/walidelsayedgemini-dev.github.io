import { useId } from "react";

/* The original two-plane W. Motion is a finite assembly/reveal, not a full spin. */
const W = 118.64;
const VA = "0,8 18,8 37.55,65.5 50.32,28 68.32,28 46.56,92 28.56,92";
const VB = "118.64,8 100.64,8 81.09,65.5 68.32,28 50.32,28 72.08,92 90.08,92";
const VBOX = `-6 0 ${W + 12} 100`;

export function Mark({ size = 40, animate = false, loop = false, id = "mk" }: { size?: number; animate?: boolean; loop?: boolean; id?: string }) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const uid = `${id}-${instance}`;
  const cls = `mk${animate ? " mk-boot" : ""}${loop ? " mk-loop" : ""}`;
  const grad = (k: string, a: string, b: string, c: string) => (
    <linearGradient id={`${uid}-${k}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style={{ stopColor: `var(--${a})` }} />
      <stop offset=".55" style={{ stopColor: `var(--${b})` }} />
      <stop offset="1" style={{ stopColor: `var(--${c})` }} />
    </linearGradient>
  );
  const lightDefs = (plane: string, points: string) => (
    <>
      <clipPath id={`${uid}-clip-${plane}`}><polygon points={points} /></clipPath>
      <linearGradient id={`${uid}-light-${plane}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff9e7" stopOpacity="0" />
        <stop offset=".48" stopColor="#fff9e7" stopOpacity=".65" />
        <stop offset=".58" stopColor="#ffffff" stopOpacity=".9" />
        <stop offset="1" stopColor="#fff9e7" stopOpacity="0" />
      </linearGradient>
    </>
  );
  const sheen = (plane: string) => (
    <g className="mk-sheen">
      <rect x="-48" y="-24" width="40" height="150" transform="rotate(-18 0 50)" fill={`url(#${uid}-light-${plane})`} />
    </g>
  );
  return (
    <span className={cls} style={{ ["--s" as string]: `${size}px` }} aria-hidden="true">
      <span className="mk-rot">
        <svg className="mk-a" viewBox={VBOX} focusable="false">
          <defs>
            {grad("a", "mk1", "mk2", "mk3")}
            {lightDefs("a", VA)}
            <mask id={`${uid}-m`}>
              <rect x="-10" y="0" width={W + 20} height="100" fill="#fff" />
              <polygon points={VB} fill="#000" stroke="#000" strokeWidth="3.4" strokeLinejoin="miter" />
            </mask>
          </defs>
          <polygon className="mk-fill" points={VA} fill={`url(#${uid}-a)`} mask={`url(#${uid}-m)`} />
          {animate && <polygon className="mk-line" points={VA} pathLength={1} />}
          <g clipPath={`url(#${uid}-clip-a)`} mask={`url(#${uid}-m)`}>{sheen("a")}</g>
        </svg>
        <svg className="mk-b" viewBox={VBOX} focusable="false">
          <defs>
            {grad("b", "mk4", "mk5", "mk6")}
            {lightDefs("b", VB)}
          </defs>
          <polygon className="mk-fill" points={VB} fill={`url(#${uid}-b)`} />
          {animate && <polygon className="mk-line" points={VB} pathLength={1} />}
          <g clipPath={`url(#${uid}-clip-b)`}>{sheen("b")}</g>
        </svg>
      </span>
    </span>
  );
}
