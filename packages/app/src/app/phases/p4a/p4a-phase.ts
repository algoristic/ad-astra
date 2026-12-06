import { p4aContentSchema } from '@ad-astra/core';
import { p4aModule } from '@ad-astra/core/p4a';
import p4aStartValues from '@ad-astra/content/p4a/p4a-start-values.json';
import { createP4aRenderModule } from '@ad-astra/render/p4a';
import type { PhaseBundle } from '../phase-bundle';
import { invadableFleets, P4aPointer } from './p4a-pointer';

/** Phase 4a, loaded ahead once phase 3 may depart: fleets are selected and sent with the mouse. */
export const p4aPhase: PhaseBundle = {
  id: 'p4a',
  module: p4aModule,
  content: p4aContentSchema.parse(p4aStartValues),
  createView(host) {
    const render = createP4aRenderModule();
    const pointer = new P4aPointer(render, host);
    return {
      render,
      pointer,
      afterTick: () => pointer.afterTick(),
      press(action) {
        if (action === 'buildShip') return host.dispatch({ type: 'p4a.buildShip' });
        if (action !== 'invade') return null;
        const fleetIds = invadableFleets(host.snapshot());
        if (fleetIds.length === 0) return { ok: false, reason: 'p4a.invade.notAtEnemy' };
        const results = fleetIds.map((fleetId) => host.dispatch({ type: 'p4a.invade', fleetId }));
        return results.find((result) => !result.ok) ?? { ok: true };
      },
    };
  },
  hud(view) {
    if (view.phaseId !== 'p4a') throw new Error('phase 4a HUD needs a phase 4a snapshot');
    const { p4a } = view;
    const running = p4a.outcome === 'running';
    return {
      phase: 'p4a',
      material: Math.floor(p4a.material),
      shipCost: p4a.shipCost,
      queue: p4a.queue,
      buildProgress: Math.floor(p4a.buildProgress * 100),
      playerShips: p4a.playerShips,
      maxShips: p4a.maxShips,
      antagonistShips: p4a.antagonistShips,
      canBuild:
        running && p4a.material >= p4a.shipCost && p4a.playerShips + p4a.queue < p4a.maxShips,
      canInvade: running && invadableFleets(view).length > 0,
      lastCombat: p4a.lastCombat ? { ...p4a.lastCombat } : null,
      won: p4a.outcome === 'won',
      lost: p4a.outcome === 'lost',
      departureReady: view.departure.ready,
    };
  },
};
