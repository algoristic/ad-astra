import { p3ContentSchema } from '@ad-astra/core';
import { p3Module } from '@ad-astra/core/p3';
import p3StartValues from '@ad-astra/content/p3/p3-start-values.json';
import { createP3RenderModule } from '@ad-astra/render/p3';
import type { PhaseBundle } from '../phase-bundle';
import { P3Pointer } from './p3-pointer';

/** Phase 3, loaded ahead once phase 2 may depart: units are selected and ordered with the mouse. */
export const p3Phase: PhaseBundle = {
  id: 'p3',
  module: p3Module,
  content: p3ContentSchema.parse(p3StartValues),
  createView(host) {
    const render = createP3RenderModule();
    return { render, pointer: new P3Pointer(render, host) };
  },
  hud(view) {
    if (view.phaseId !== 'p3') throw new Error('phase 3 HUD needs a phase 3 snapshot');
    const { p3 } = view;
    const count = (faction: 'player' | 'rival') =>
      p3.units.filter((unit) => unit.faction === faction).length;
    return {
      phase: 'p3',
      age: p3.age,
      nextAge: p3.nextAge,
      ageUpPoints: p3.ageUpPoints,
      gatherers: p3.gatherers,
      playerUnits: count('player'),
      rivalUnits: count('rival'),
      rivalTakenOver: p3.rival.takenOver,
      lost: p3.outcome === 'lost',
      departureReady: view.departure.ready,
    };
  },
};
