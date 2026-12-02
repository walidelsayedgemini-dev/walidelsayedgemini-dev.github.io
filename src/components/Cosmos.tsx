import { useEffect, useRef } from "react";
import { asset } from "../lib/util";
import { useMotionPreference } from "../lib/motion";

const TAU = Math.PI * 2;
const SKY_R = 44;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);

type Vec3 = { x: number; y: number; z: number };
type Color = [number, number, number];
type Star = { p: Vec3; radius: number; mag: number; seed: number; color: number; constellation: number };
type Segment = { a: number; b: number; constellation: number; order: number; length: number };
type SpriteSet = { small: HTMLCanvasElement; medium: HTMLCanvasElement; bright: HTMLCanvasElement };
type Meteor = { t0: number; duration: number; x: number; y: number; angle: number; length: number };

const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const scale = (a: Vec3, n: number): Vec3 => ({ x: a.x * n, y: a.y * n, z: a.z * n });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const normalize = (a: Vec3): Vec3 => {
  const length = Math.hypot(a.x, a.y, a.z) || 1;
  return { x: a.x / length, y: a.y / length, z: a.z / length };
};
const randomDir = (): Vec3 => {
  const u = rnd(-1, 1);
  const theta = rnd(0, TAU);
  const s = Math.sqrt(1 - u * u);
  return { x: s * Math.cos(theta), y: s * Math.sin(theta), z: u };
};

/* The source catalogue and placement values are intentionally unchanged. */
type S = [number, number, number];
const CONST: { name: string; stars: S[]; lines: [number, number][] }[] = [
  {
    name: "Orion",
    stars: [
      [5.919, 7.407, 0.5], [5.418, 6.35, 1.6], [5.679, -1.943, 1.8], [5.603, -1.202, 1.7],
      [5.533, -0.299, 2.2], [5.796, -9.67, 2.1], [5.242, -8.202, 0.1], [5.585, 9.934, 3.4],
    ],
    lines: [[7, 0], [7, 1], [0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
  },
  {
    name: "Cassiopeia",
    stars: [[0.153, 59.15, 2.3], [0.675, 56.537, 2.2], [0.945, 60.717, 2.4], [1.43, 60.235, 2.7], [1.907, 63.67, 3.4]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    name: "Leo",
    stars: [
      [10.14, 11.967, 1.4], [10.122, 16.763, 3.5], [10.333, 19.842, 2.0], [10.278, 23.417, 3.4],
      [9.879, 26.007, 3.9], [9.764, 23.774, 3.0], [11.235, 20.524, 2.6], [11.818, 14.572, 2.1], [11.237, 15.43, 3.3],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]],
  },
  {
    name: "Ursa Major",
    stars: [
      [11.062, 61.751, 1.8], [11.031, 56.382, 2.4], [11.897, 53.695, 2.4], [12.257, 57.033, 3.3],
      [12.9, 55.96, 1.8], [13.399, 54.925, 2.2], [13.792, 49.313, 1.9],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
  },
  {
    name: "Cygnus",
    stars: [[20.69, 45.28, 1.3], [20.37, 40.257, 2.2], [20.77, 33.97, 2.5], [19.75, 45.131, 2.9], [19.512, 27.96, 3.1], [21.216, 30.227, 3.2]],
    lines: [[0, 1], [1, 4], [1, 2], [2, 5], [1, 3]],
  },
];
const PLACE: [number, number, number][] = [
  [-2, 0.3, 0], [-40, -0.34, 12], [-78, 0.32, -8], [-116, -0.3, 6], [-154, 0.28, -10],
];
const SPECTRAL: Color[] = [
  [0.78, 0.84, 1.0], [0.90, 0.93, 1.0], [1.0, 0.97, 0.88], [1.0, 0.87, 0.66],
  [1.0, 0.75, 0.48], [1.0, 0.93, 0.78], [1.0, 0.99, 0.95],
];
const spectralIndex = () => {
  const roll = Math.random();
  if (roll < 0.03) return 0;
  if (roll < 0.10) return 1;
  if (roll < 0.32) return 2;
  if (roll < 0.66) return 3;
  if (roll < 0.88) return 4;
  if (roll < 0.97) return 5;
  return 6;
};

function buildSky(fieldCount: number, bandCount: number, bandN: Vec3) {
  const stars: Star[] = [];
  const segments: Segment[] = [];
  const b1 = normalize(cross({ x: 1, y: 0, z: 0 }, bandN));
  const b2 = normalize(cross(bandN, b1));
  const push = (p: Vec3, radius: number, mag: number, color: number, constellation: number) => {
    stars.push({ p: normalize(p), radius, mag, seed: Math.random(), color, constellation });
    return stars.length - 1;
  };

  CONST.forEach((figure, ci) => {
    const [degrees, xOffset, spin] = PLACE[ci];
    const theta = degrees * Math.PI / 180;
    const C = normalize({ x: xOffset, y: Math.sin(theta), z: -Math.cos(theta) });
    const N0 = { x: 0, y: Math.cos(theta), z: Math.sin(theta) };
    const R0 = scale(normalize(cross(N0, C)), -1);
    const N = normalize(add(N0, scale(C, -dot(N0, C))));
    const R = normalize(add(R0, scale(C, -dot(R0, C))));
    const sp = spin * Math.PI / 180;
    const ra0 = figure.stars.reduce((sum, star) => sum + star[0], 0) / figure.stars.length * 15 * Math.PI / 180;
    const de0 = figure.stars.reduce((sum, star) => sum + star[1], 0) / figure.stars.length * Math.PI / 180;
    const points = figure.stars.map(([ra, dec, visualMagnitude]) => {
      const a = ra * 15 * Math.PI / 180;
      const d = dec * Math.PI / 180;
      const cosc = Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(a - ra0);
      const x = Math.cos(d) * Math.sin(a - ra0) / cosc;
      const y = (Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(a - ra0)) / cosc;
      const sx = -x * 1.05;
      const sy = y * 1.05;
      const rx = sx * Math.cos(sp) - sy * Math.sin(sp);
      const ry = sx * Math.sin(sp) + sy * Math.cos(sp);
      const dir = normalize(add(C, add(scale(R, rx), scale(N, ry))));
      return push(dir, SKY_R, Math.min(0.999, 0.968 + (3.6 - visualMagnitude) * 0.0085), 5, ci);
    });
    figure.lines.forEach(([a, b], order) => segments.push({ a: points[a], b: points[b], constellation: ci, order, length: figure.lines.length }));
  });

  for (let i = 0; i < fieldCount; i++) {
    stars.push({ p: randomDir(), radius: rnd(7, 90), mag: Math.pow(Math.random(), 7.5) * 0.995, seed: Math.random(), color: spectralIndex(), constellation: -1 });
  }
  for (let i = 0; i < bandCount; i++) {
    const theta = rnd(0, TAU);
    const latitude = (Math.random() + Math.random() + Math.random() - 1.5) * 0.17;
    const p = normalize(add(scale(b1, Math.cos(theta)), add(scale(b2, Math.sin(theta)), scale(bandN, latitude))));
    stars.push({ p, radius: rnd(30, 90), mag: Math.pow(Math.random(), 4) * 0.55, seed: Math.random(), color: spectralIndex(), constellation: -1 });
  }
  return { stars, segments };
}

function makeSprite(color: Color, kind: "small" | "medium" | "bright") {
  const canvas = document.createElement("canvas");
  const size = kind === "bright" ? 52 : kind === "medium" ? 34 : 24;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const r = color[0] * 255, g = color[1] * 255, b = color[2] * 255;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, `rgba(${r},${g},${b},1)`);
  gradient.addColorStop(kind === "bright" ? 0.12 : 0.2, `rgba(${r},${g},${b},.86)`);
  gradient.addColorStop(kind === "bright" ? 0.38 : 0.5, `rgba(${r},${g},${b},.22)`);
  gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  if (kind === "bright") {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(size / 2 - 0.5, 3, 1, size - 6);
    ctx.fillRect(3, size / 2 - 0.5, size - 6, 1);
    ctx.globalAlpha = 1;
  }
  return canvas;
}

function makeGlow(size: number, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, color.replace("ALPHA", ".24"));
  gradient.addColorStop(0.2, color.replace("ALPHA", ".10"));
  gradient.addColorStop(1, color.replace("ALPHA", "0"));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export default function Cosmos() {
  const host = useRef<HTMLDivElement>(null);
  const { effectiveMode } = useMotionPreference();

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const mode = effectiveMode;
    const fullMotion = mode === "full";
    const animated = mode !== "off";
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const lowEnd = coarse || small || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData;
    const pixelBudget = lowEnd ? 340_000 : 1_000_000;
    const frameInterval = lowEnd ? 1000 / 24 : 1000 / 30;
    let resolutionCap = lowEnd ? 1 : 1.25;
    let qualityLevel = 0;
    let failed = false;
    let raf = 0;
    let resizeRaf = 0;
    let lastRenderAt = 0;
    let last = performance.now();
    let W = 1, H = 1, dpr = 1, heroH = window.innerHeight;
    const hero = document.getElementById("top");
    let stageVisible = true;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;
    el.appendChild(canvas);
    ctx.imageSmoothingEnabled = true;

    const bandN = normalize({ x: 0.62, y: 0.78, z: 0.12 });
    const fieldCount = mode === "full" ? (lowEnd ? 2800 : 5600) : mode === "lite" ? 1800 : 1400;
    const bandCount = mode === "full" ? (lowEnd ? 1700 : 3600) : mode === "lite" ? 1050 : 800;
    const sky = buildSky(fieldCount, bandCount, bandN);
    const sprites: SpriteSet[] = SPECTRAL.map((color) => ({ small: makeSprite(color, "small"), medium: makeSprite(color, "medium"), bright: makeSprite(color, "bright") }));
    const dustSprite = makeSprite([0.95, 0.86, 0.68], "small");
    const pointerGlow = makeGlow(192, "rgba(212,176,106,ALPHA)");
    const nebula = new Image();
    let nebulaReady = false;
    nebula.decoding = "async";
    nebula.onload = () => { nebulaReady = true; if (animated) updateLoopState(); else drawFrame(performance.now(), true); };
    nebula.onerror = () => { nebulaReady = false; if (!animated) drawFrame(performance.now(), true); };
    nebula.src = asset("img/sky-nebula.webp");

    const fallback = { gradient: null as CanvasGradient | null, vignette: null as CanvasGradient | null };
    const projectedX = new Float32Array(sky.stars.length);
    const projectedY = new Float32Array(sky.stars.length);
    const projectedDepth = new Float32Array(sky.stars.length);
    const projectedVisible = new Uint8Array(sky.stars.length);
    let lastProjection = { ax: Number.NaN, ay: Number.NaN, az: Number.NaN, cx: Number.NaN, cy: Number.NaN };
    let fieldLimit = fieldCount;
    let bandLimit = bandCount;

    const mouseTarget = { x: 0.35, y: 0.15, on: 0 };
    const mouse = { x: 0.35, y: 0.15, on: 0 };
    const camera = { x: 0, y: 0 };
    let sy = window.scrollY;
    let previousY = sy;
    let travel = 0;
    const dust = Array.from({ length: mode === "full" ? (lowEnd ? 260 : 560) : mode === "lite" ? 110 : 72 }, () => ({
      x: rnd(-9, 9), y: rnd(-6, 6), z: rnd(0, 16), seed: Math.random(),
    }));
    const meteors: Meteor[] = [
      { t0: -1, duration: 1, x: 0, y: 0, angle: 0, length: 0.3 },
      { t0: -1, duration: 1, x: 0, y: 0, angle: 0, length: 0.3 },
    ];
    let nextMeteor = 2.2;
    let averageFrame = 0;
    let measuredFrames = 0;

    const updateStage = () => {
      // Both themes use an opaque reading surface below the hero. Do not
      // keep painting a hidden sky underneath the gallery or experience chapter.
      const bottom = heroH - window.scrollY;
      const visible = bottom > 0;
      if (visible !== stageVisible) el.style.visibility = visible ? "" : "hidden";
      stageVisible = visible;
      if (visible) {
        const clip = bottom < H ? `inset(0 0 ${Math.ceil(H - bottom)}px 0)` : "";
        if (el.style.clipPath !== clip) el.style.clipPath = clip;
      }
      return stageVisible;
    };

    const paused = () => document.hidden || document.body.classList.contains("locked") || document.documentElement.style.overflow === "hidden";
    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const updateLoopState = () => {
      if (failed) return;
      updateStage();
      if (paused() || !animated || !stageVisible) stopLoop();
      else if (!raf) {
        last = performance.now();
        lastRenderAt = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    const resize = () => {
      if (failed) return;
      heroH = hero?.offsetHeight ?? window.innerHeight;
      W = el.clientWidth || window.innerWidth;
      H = el.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, resolutionCap, Math.sqrt(pixelBudget / Math.max(1, W * H)));
      // Floor the backing dimensions so rounding can never exceed the pixel budget.
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fallback.gradient = ctx.createLinearGradient(0, 0, 0, H);
      fallback.gradient.addColorStop(0, "#080b13");
      fallback.gradient.addColorStop(0.48, "#05070b");
      fallback.gradient.addColorStop(1, "#020307");
      fallback.vignette = ctx.createRadialGradient(W * 0.5, H * 0.43, Math.min(W, H) * 0.15, W * 0.5, H * 0.43, Math.max(W, H) * 0.8);
      fallback.vignette.addColorStop(0, "rgba(0,0,0,0)");
      fallback.vignette.addColorStop(0.72, "rgba(0,0,0,.08)");
      fallback.vignette.addColorStop(1, "rgba(0,0,0,.48)");
      lastProjection.ax = Number.NaN;
      updateLoopState();
      if (!paused() && stageVisible) drawFrame(performance.now(), true);
    };
    const scheduleResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize(); });
    };

    const projectStars = (ax: number, ay: number, az: number) => {
      const aspect = W / Math.max(1, H);
      const fovTan = Math.tan(((aspect < 1 ? 72 : 60) * Math.PI) / 360);
      const sx = Math.sin(ax), cx = Math.cos(ax);
      const syRot = Math.sin(ay), cy = Math.cos(ay);
      const sz = Math.sin(az), cz = Math.cos(az);
      // No per-star vector objects or trigonometry in the projection hot path.
      for (let i = 0; i < sky.stars.length; i++) {
        const star = sky.stars[i];
        const x = star.p.x * star.radius, y = star.p.y * star.radius, z = star.p.z * star.radius;
        const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
        const x2 = x * cy + z1 * syRot;
        const vx = x2 * cz - y1 * sz - camera.x;
        const vy = x2 * sz + y1 * cz - camera.y;
        const depth = -(-x * syRot + z1 * cy);
        projectedDepth[i] = depth;
        if (depth <= 0.2) { projectedVisible[i] = 0; continue; }
        const nx = vx / (depth * fovTan * aspect);
        const ny = vy / (depth * fovTan);
        projectedX[i] = (nx * 0.5 + 0.5) * W;
        projectedY[i] = (1 - (ny * 0.5 + 0.5)) * H;
        projectedVisible[i] = projectedX[i] > -24 && projectedX[i] < W + 24 && projectedY[i] > -24 && projectedY[i] < H + 24 ? 1 : 0;
      }
      lastProjection = { ax, ay, az, cx: camera.x, cy: camera.y };
    };

    const drawBackground = (time: number) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#05070b";
      ctx.fillRect(0, 0, W, H);
      if (nebulaReady && nebula.naturalWidth) {
        const scaleToCover = Math.max(W / nebula.naturalWidth, H / nebula.naturalHeight) * 1.08;
        const width = nebula.naturalWidth * scaleToCover;
        const height = nebula.naturalHeight * scaleToCover;
        const boundedX = Math.min(26, Math.abs(width - W) * 0.08);
        const boundedY = Math.min(24, Math.abs(height - H) * 0.08);
        const panX = Math.sin(time * 0.009) * boundedX + camera.x * 8;
        const panY = Math.sin(time * 0.006 + 1) * boundedY + camera.y * 6 + Math.sin(sy / Math.max(1, H)) * 10;
        ctx.drawImage(nebula, (W - width) / 2 + panX, (H - height) / 2 + panY, width, height);
        ctx.fillStyle = "rgba(3,5,10,.18)";
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = fallback.gradient || "#05070b";
        ctx.fillRect(0, 0, W, H);
      }
      if (fallback.vignette) {
        ctx.fillStyle = fallback.vignette;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const drawStars = (time: number) => {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1;
      const bandStart = sky.stars.length - bandCount;
      const fieldEnd = bandStart - fieldCount + fieldLimit;
      const bandEnd = bandStart + bandLimit;
      for (let i = 0; i < sky.stars.length; i++) {
        const star = sky.stars[i];
        if (!projectedVisible[i]) continue;
        if (star.constellation < 0) {
          if ((i < bandStart && i >= fieldEnd) || (i >= bandStart && i >= bandEnd)) continue;
        }
        const twinkle = 0.70 + 0.30 * (0.5 + 0.5 * Math.sin(time * (0.55 + star.seed * 2.4) + star.seed * 61)) * (0.65 + 0.35 * (0.5 + 0.5 * Math.sin(time * (0.19 + star.seed * 0.8) + star.seed * 13)));
        const bright = star.mag > 0.955;
        const sprite = sprites[star.color][bright ? "bright" : star.mag > 0.68 ? "medium" : "small"];
        const depthScale = Math.max(0.72, Math.min(1.45, 26 / Math.max(1, projectedDepth[i])));
        const base = bright ? 9 + 22 * star.mag : 1.15 + 2.25 * star.mag * star.mag;
        const size = Math.max(1.1, base * depthScale);
        ctx.globalAlpha = Math.min(1, (0.28 + 0.95 * star.mag * star.mag) * twinkle);
        ctx.drawImage(sprite, projectedX[i] - size / 2, projectedY[i] - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const drawConstellations = (time: number) => {
      ctx.strokeStyle = "rgba(220,181,108,.62)";
      ctx.lineWidth = Math.min(1.35, Math.max(0.8, dpr));
      ctx.lineCap = "round";
      for (let i = 0; i < sky.segments.length; i++) {
        const line = sky.segments[i];
        if (!projectedVisible[line.a] || !projectedVisible[line.b]) continue;
        let draw = 1;
        let alpha = 1;
        if (fullMotion) {
          const cycle = (((time + 1.5 - line.constellation * 4.3) / 22) % 1 + 1) % 1;
          const reveal = Math.min(1, cycle / 0.24);
          draw = 1 - Math.pow(1 - reveal, 3);
          alpha = Math.min(1, cycle / 0.03) * (1 - Math.min(1, Math.max(0, (cycle - 0.8) / 0.15)));
        }
        draw = Math.max(0, Math.min(1, (draw - line.order / line.length) * line.length));
        if (draw <= 0 || alpha <= 0) continue;
        const x1 = projectedX[line.a], y1 = projectedY[line.a];
        const x2 = projectedX[line.b], y2 = projectedY[line.b];
        const ex = x1 + (x2 - x1) * draw;
        const ey = y1 + (y2 - y1) * draw;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawDust = (time: number) => {
      ctx.globalCompositeOperation = "lighter";
      for (const particle of dust) {
        const z = ((particle.z + travel) % 16 + 16) % 16 - 15.5;
        const depth = -z;
        if (depth <= 0.3) continue;
        const x = particle.x + Math.sin(time * 0.11 + particle.seed * 30) * 0.12 - camera.x;
        const y = particle.y - camera.y;
        const aspect = W / Math.max(1, H);
        const tan = Math.tan(((aspect < 1 ? 72 : 60) * Math.PI) / 360);
        const sx = (x / (depth * tan * aspect) * 0.5 + 0.5) * W;
        const syScreen = (1 - (y / (depth * tan) * 0.5 + 0.5)) * H;
        if (sx < -4 || sx > W + 4 || syScreen < -4 || syScreen > H + 4) continue;
        const size = Math.max(0.6, Math.min(3.6, 5.5 / depth));
        ctx.globalAlpha = Math.max(0, Math.min(0.5, (1 - depth / 16) * (0.35 + 0.65 * particle.seed)));
        ctx.drawImage(dustSprite, sx - size / 2, syScreen - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const drawMeteors = (time: number) => {
      if (!fullMotion) return;
      if (time > nextMeteor) {
        const slot = meteors.find((meteor) => time - meteor.t0 > meteor.duration);
        if (slot) {
          const leftward = Math.random() < 0.5;
          slot.angle = (leftward ? rnd(200, 235) : rnd(-55, -20)) * Math.PI / 180;
          slot.x = leftward ? rnd(-0.1, 0.95) : rnd(-0.95, 0.1);
          slot.y = rnd(0.2, 0.95);
          slot.length = rnd(0.22, 0.42);
          slot.t0 = time;
          slot.duration = rnd(0.75, 1.35);
        }
        nextMeteor = time + rnd(2.5, 6);
      }
      ctx.globalCompositeOperation = "lighter";
      for (const meteor of meteors) {
        const progress = (time - meteor.t0) / meteor.duration;
        if (progress <= 0 || progress >= 1) continue;
        const env = Math.sin(Math.PI * progress);
        const dirX = Math.cos(meteor.angle), dirY = Math.sin(meteor.angle);
        const aspect = W / Math.max(1, H);
        const headX = (0.5 + (meteor.x + dirX * progress * meteor.length) / (2 * aspect)) * W;
        const headY = (0.5 - (meteor.y + dirY * progress * meteor.length) / 2) * H;
        const tail = meteor.length * (0.35 + 0.65 * env) * W / (2 * aspect);
        ctx.strokeStyle = `rgba(255,241,211,${0.82 * env})`;
        ctx.lineWidth = Math.max(0.8, 1.3 * dpr);
        ctx.beginPath();
        ctx.moveTo(headX - dirX * tail, headY + dirY * tail);
        ctx.lineTo(headX, headY);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,248,226,${Math.min(1, env * 1.4)})`;
        ctx.beginPath();
        ctx.arc(headX, headY, Math.max(1.1, 2.4 * env), 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const drawFrame = (now: number, force = false) => {
      if (failed || (!force && paused())) return;
      if (!updateStage()) return;
      const dtRaw = Math.max(0, (now - last) / 1000);
      const dt = Math.min(dtRaw, 0.05);
      last = now;
      const time = (now - startTime) / 1000;
      const y = window.scrollY;
      sy += (y - sy) * (force ? 1 : smooth(dt, 7));
      const velocity = dt > 0 ? (y - previousY) / dt : 0;
      previousY = y;
      const scrollVelocity = Math.max(0, Math.min(4, Math.abs(velocity) / Math.max(1, H)));
      travel += dt * (mode === "full" ? 0.18 + scrollVelocity * 0.65 : mode === "lite" ? 0.1 + scrollVelocity * 0.25 : 0);
      if (fullMotion) {
        mouse.x += (mouseTarget.x - mouse.x) * smooth(dt, 3.2);
        mouse.y += (mouseTarget.y - mouse.y) * smooth(dt, 3.2);
        mouse.on += (mouseTarget.on - mouse.on) * smooth(dt, 1.6);
        camera.x += (mouse.x * 0.55 * mouse.on - camera.x) * smooth(dt, 1.4);
        camera.y += (mouse.y * 0.32 * mouse.on - camera.y) * smooth(dt, 1.4);
      } else {
        mouse.on = 0;
        camera.x = 0;
        camera.y = 0;
      }
      const motionTime = mode === "full" ? time : mode === "lite" ? time * 0.32 : 0;
      const ax = (sy / Math.max(1, H)) * (mode === "full" ? 0.16 : 0.16);
      const ay = (fullMotion ? 0.16 : mode === "lite" ? 0.045 : 0) * Math.sin(motionTime * 0.019) + camera.x * 0.02;
      const az = (fullMotion ? 0.06 : mode === "lite" ? 0.018 : 0) * Math.sin(motionTime * 0.013 + 1) - (mode === "off" ? 0 : 0.04);
      if (!Number.isFinite(lastProjection.ax) || Math.abs(ax - lastProjection.ax) > 0.00015 || Math.abs(ay - lastProjection.ay) > 0.00015 || Math.abs(az - lastProjection.az) > 0.00015 || Math.abs(camera.x - lastProjection.cx) > 0.001 || Math.abs(camera.y - lastProjection.cy) > 0.001) projectStars(ax, ay, az);

      const started = performance.now();
      try {
        drawBackground(time);
        drawStars(motionTime + 10);
        drawConstellations(time);
        drawDust(motionTime);
        drawMeteors(time);
        if (fullMotion && mouse.on > 0.01) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = mouse.on;
          ctx.drawImage(pointerGlow, W * (0.5 + mouse.x * 0.5) - 96 + camera.x * 8, H * (0.5 - mouse.y * 0.5) - 96 + camera.y * 8, 192, 192);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
      } catch {
        failed = true;
        stopLoop();
        canvas.remove();
        el.classList.remove("on");
        document.documentElement.classList.remove("cosmos-on");
        return;
      }
      if (!el.classList.contains("on")) {
        el.classList.add("on");
        document.documentElement.classList.add("cosmos-on");
      }
      if (fullMotion && dtRaw > 0 && time > 2) {
        averageFrame += performance.now() - started;
        measuredFrames++;
        if (measuredFrames >= 45 && averageFrame / measuredFrames > (lowEnd ? 24 : 30) && qualityLevel < 3) {
          qualityLevel++;
          resolutionCap = qualityLevel === 1 ? Math.min(resolutionCap, 0.86) : qualityLevel === 2 ? Math.min(resolutionCap, 0.72) : Math.min(resolutionCap, 0.62);
          fieldLimit = Math.floor(fieldCount * (qualityLevel === 1 ? 0.82 : qualityLevel === 2 ? 0.66 : 0.52));
          bandLimit = Math.floor(bandCount * (qualityLevel === 1 ? 0.84 : qualityLevel === 2 ? 0.7 : 0.58));
          averageFrame = 0;
          measuredFrames = 0;
          scheduleResize();
        } else if (measuredFrames >= 45) {
          averageFrame = 0;
          measuredFrames = 0;
        }
      }
    };
    const startTime = performance.now();

    function loop(now: number) {
      raf = 0;
      if (failed || paused() || !animated || !stageVisible) return;
      if (now - lastRenderAt >= frameInterval) {
        lastRenderAt = now - ((now - lastRenderAt) % frameInterval);
        drawFrame(now);
      }
      if (!failed && !paused() && animated && stageVisible) raf = requestAnimationFrame(loop);
    }

    const onMove = (event: PointerEvent) => {
      if (!fullMotion || event.pointerType !== "mouse") return;
      mouseTarget.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseTarget.y = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      mouseTarget.on = 1;
    };
    const onLeave = () => { mouseTarget.on = 0; };
    const onScroll = () => { updateLoopState(); if (!animated && !paused() && stageVisible) drawFrame(performance.now(), true); };
    const onVisibility = () => { updateLoopState(); if (!paused() && !animated && stageVisible) drawFrame(performance.now(), true); };
    const onMutation = () => { updateLoopState(); if (!animated && !paused() && stageVisible) drawFrame(performance.now(), true); };
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(el);
    if (hero) ro.observe(hero);
    const mo = new MutationObserver(onMutation);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleResize, { passive: true });
    if (fullMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    resize();
    if (animated && !paused()) updateLoopState();

    return () => {
      failed = true;
      stopLoop();
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleResize);
      if (fullMotion) {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      }
      nebula.onload = null;
      nebula.onerror = null;
      nebula.src = "";
      document.documentElement.classList.remove("cosmos-on");
      el.classList.remove("on");
      canvas.remove();
    };
  }, [effectiveMode]);

  return <div ref={host} className="cosmos" aria-hidden />;
}
