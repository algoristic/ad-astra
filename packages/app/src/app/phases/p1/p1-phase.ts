import { p1ContentSchema, partsContentSchema } from '@ad-astra/core';
import { p1Module } from '@ad-astra/core/p1';
import p1StartValues from '@ad-astra/content/p1/p1-start-values.json';
import partsJson from '@ad-astra/content/p1/parts.json';
import { createP1RenderModule } from '@ad-astra/render/p1';
import type { PhaseBundle } from '../phase-bundle';

/** Phase 1, loaded lazily: swimming with the shared movement controls. */
export const p1Phase: PhaseBundle = {
  id: 'p1',
  module: p1Module,
  content: p1ContentSchema.parse(p1StartValues),
  parts: partsContentSchema.parse(partsJson),
  createView: () => ({ render: createP1RenderModule(), pointer: null }),
  hud(view) {
    if (view.phaseId !== 'p1') throw new Error('phase 1 HUD needs a phase 1 snapshot');
    const { p1 } = view;
    return {
      phase: 'p1',
      energy: Math.floor(p1.cell.energy),
      energyMax: p1.energyMax,
      generation: p1.generation,
      canSpawnOffspring: p1.canSpawnOffspring,
      departureReady: view.departure.ready,
    };
  },
};
