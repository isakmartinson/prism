export const sectionSnapConfig = {
  threshold: 0.3,
  duration: 0.95,
  idleDetectionMs: 260,
  touchIdleDetectionMs: 360,
  sensitivity: 1,
  easing: (progress: number) => 1 - (1 - progress) ** 4,
} as const;
