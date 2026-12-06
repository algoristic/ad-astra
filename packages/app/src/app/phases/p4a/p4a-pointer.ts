import type { Snapshot, Vec2 } from '@ad-astra/core';
import type { P4aRenderModule } from '@ad-astra/render/p4a';
import type { PointerHandler } from '../../../input/input-controller';
import type { PhaseViewHost } from '../phase-bundle';

/** A click selects the nearest own fleet within this distance (screen pixels). */
const PICK_FLEET_PX = 24;
/** A right click targets the nearest world within this distance (screen pixels). */
const PICK_WORLD_PX = 60;
const LEFT = 0;
const RIGHT = 2;

/** Own standing fleets at a foreign world that are not invading yet. */
export function invadableFleets(view: Snapshot): number[] {
  if (view.phaseId !== 'p4a') return [];
  const { worlds, fleets } = view.p4a;
  return fleets
    .filter((fleet) => fleet.faction === 'player' && fleet.travel === null && !fleet.invading)
    .filter((fleet) => worlds.find((world) => world.id === fleet.worldId)?.owner !== 'player')
    .map((fleet) => fleet.id);
}

function nearest<T>(items: readonly T[], at: Vec2, max: number, screen: (item: T) => Vec2) {
  let best: { item: T; distance: number } | null = null;
  for (const item of items) {
    const p = screen(item);
    const distance = Math.hypot(p.x - at.x, p.y - at.y);
    if (distance <= max && (!best || distance < best.distance)) best = { item, distance };
  }
  return best?.item ?? null;
}

/**
 * Selection and orders of phase 4a: left click selects an own fleet, right click on a world sends
 * all its ships there. A fleet sent to a foreign world invades as soon as it stands there; a right
 * click on the foreign world a selected fleet stands at invades at once. Selection and the
 * invasion on arrival are UI state (AD-13); only the orders are commands, with ids (AD-2).
 */
export class P4aPointer implements PointerHandler {
  private selected: number | null = null;
  /** Fleet id → the foreign world it was sent to; it invades once it stands there. */
  private readonly invadeOnArrival = new Map<number, number>();

  constructor(
    private readonly render: P4aRenderModule,
    private readonly host: PhaseViewHost,
  ) {}

  down(event: PointerEvent, point: Vec2): void {
    if (event.button === LEFT) this.select(point);
    else if (event.button === RIGHT) this.order(point);
    this.render.setSelection({ fleetId: this.selected });
  }

  move(): void {}

  up(): void {}

  cancel(): void {}

  /**
   * Sends the invasions ordered in advance once their fleet arrived at the foreign world. An
   * arrival may merge into an own fleet already standing there (the ordered id disappears), so
   * the order goes to the player's standing fleet at the target world.
   */
  afterTick(): void {
    if (this.invadeOnArrival.size === 0) return;
    const view = this.host.snapshot();
    if (view.phaseId !== 'p4a') return;
    const ready = new Set(invadableFleets(view));
    for (const [fleetId, worldId] of [...this.invadeOnArrival]) {
      const fleet = view.p4a.fleets.find((candidate) => candidate.id === fleetId);
      if (fleet?.travel) continue;
      this.invadeOnArrival.delete(fleetId);
      const standing = view.p4a.fleets.find(
        (candidate) =>
          candidate.faction === 'player' &&
          candidate.travel === null &&
          candidate.worldId === worldId,
      );
      if (standing && ready.has(standing.id)) {
        this.host.dispatch({ type: 'p4a.invade', fleetId: standing.id });
      }
    }
  }

  private ownFleets() {
    const view = this.host.snapshot();
    return view.phaseId === 'p4a' ? view.p4a.fleets.filter((f) => f.faction === 'player') : [];
  }

  private select(point: Vec2): void {
    const fleet = nearest(this.ownFleets(), point, PICK_FLEET_PX, (f) =>
      this.render.fleetToScreen(f),
    );
    this.selected = fleet?.id ?? null;
  }

  private order(point: Vec2): void {
    const view = this.host.snapshot();
    if (view.phaseId !== 'p4a') return;
    const fleet = view.p4a.fleets.find(
      (candidate) => candidate.id === this.selected && candidate.faction === 'player',
    );
    if (!fleet) {
      this.selected = null;
      return;
    }
    const world = nearest(view.p4a.worlds, point, PICK_WORLD_PX, (w) =>
      this.render.worldToScreen(w.position),
    );
    if (!world || fleet.travel) return;
    if (world.id === fleet.worldId) {
      if (world.owner !== 'player') this.host.dispatch({ type: 'p4a.invade', fleetId: fleet.id });
      return;
    }
    const result = this.host.dispatch({
      type: 'p4a.moveFleet',
      fleetId: fleet.id,
      worldId: world.id,
      ships: fleet.ships,
    });
    if (result.ok && world.owner !== 'player') this.invadeOnArrival.set(fleet.id, world.id);
  }
}
