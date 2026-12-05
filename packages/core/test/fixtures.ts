import { createRun } from '../src/index';
import type { P1Content, PartsContent, Run } from '../src/index';
import { p1Module } from '../src/p1';

/** Test content; deliberately independent of `@ad-astra/content` (core imports no other package). */
export const parts: PartsContent = [
  { id: 'flagellum', partType: 'flagellum', maxLevel: 3 },
  { id: 'fin', partType: 'fin', maxLevel: 3 },
  { id: 'mouth-filter', partType: 'mouth', maxLevel: 3 },
  { id: 'mouth-biter', partType: 'mouth', maxLevel: 3 },
];

export const p1Content: P1Content = {
  movement: { thrust: 420, drag: 1.6, turnInertia: 0.65, maxSpeed: 220, turnRate: 2.5 },
  current: {
    calm: { min: 0, max: 20 },
    medium: { min: 45, max: 45 },
    strong: { min: 90, max: 90 },
  },
  map: { width: 4000, height: 4000, zoneColumns: 4, zoneRows: 4 },
  food: { count: 300, energy: 5, eatRadius: 20 },
  energy: { max: 100, start: 40, basalPerSecond: 0.1, thrustPerSecond: 0.5 },
  offspring: { energyThreshold: 80, cost: 60, offspringEnergy: 40 },
  startBody: [
    { partId: 'flagellum', level: 1 },
    { partId: 'mouth-filter', level: 1 },
  ],
};

export function newRun(seed = 42, content: P1Content = p1Content): Run {
  return createRun({
    seed,
    runWorld: { rivalCount: 3 },
    parts,
    startBody: content.startBody,
    phase: { module: p1Module, content },
  });
}

export function ticks(run: Run, count: number, step: (run: Run) => void): void {
  for (let i = 0; i < count; i += 1) step(run);
}

export const appearance = {
  shape: 'round',
  size: 1.5,
  color: '#336699',
  instances: [{ x: 1, y: 2, angle: 0.5 }],
};
