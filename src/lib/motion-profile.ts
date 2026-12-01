/** Shared calm motion: short entrances, responsive travel and no spring overshoot. */
export const SOFT_EASE = [0.22, 1, 0.36, 1] as const;

export const easeOutCubic = (progress: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, progress)), 3);

/** Avoid a long, floaty scroll for nearby targets while keeping long travel bounded. */
export const sectionScrollDuration = (distance: number) => Math.min(1.05, Math.max(0.45, Math.abs(distance) / 2400));

/** Exponential damping is consistent on 60/90/120 Hz screens and after tab resume. */
export const dampingFactor = (elapsedMs: number, rate = 14) => 1 - Math.exp(-Math.min(64, Math.max(0, elapsedMs)) * rate / 1000);
