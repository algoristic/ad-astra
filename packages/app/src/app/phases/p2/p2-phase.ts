import { p2ContentSchema } from '@ad-astra/core';
import { p2Module } from '@ad-astra/core/p2';
import p2StartValues from '@ad-astra/content/p2/p2-start-values.json';
import { createP2RenderModule } from '@ad-astra/render/p2';
import type { PhaseBundle } from '../phase-bundle';

/** Phase 2, loaded ahead once phase 1 may depart: walking with the shared movement controls. */
export const p2Phase: PhaseBundle = {
  id: 'p2',
  module: p2Module,
  content: p2ContentSchema.parse(p2StartValues),
  createView: () => ({ render: createP2RenderModule(), pointer: null }),
  hud(view) {
    if (view.phaseId !== 'p2') throw new Error('phase 2 HUD needs a phase 2 snapshot');
    return {
      phase: 'p2',
      groupSize: view.p2.groupSize,
      minGroupSize: view.p2.minGroupSize,
      communication: view.species.axes.communication.value,
      departureReady: view.departure.ready,
    };
  },
};
