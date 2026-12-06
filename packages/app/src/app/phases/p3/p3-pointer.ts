import type { Vec2 } from '@ad-astra/core';
import type { P3RenderModule } from '@ad-astra/render/p3';
import type { PointerHandler } from '../../../input/input-controller';
import type { PhaseViewHost } from '../phase-bundle';

/** Drags shorter than this (screen pixels) are clicks. */
const CLICK_PX = 5;
/** A click selects the nearest own unit within this distance (screen pixels). */
const PICK_PX = 16;
const LEFT = 0;
const RIGHT = 2;

/**
 * Selection and orders of phase 3 (GDD *Controls and Input*): left click or frame selects own
 * units, right click sends them to the point. The selection is UI state (AD-13); only the order is
 * a command, with world coordinates (AD-2).
 */
export class P3Pointer implements PointerHandler {
  private selected = new Set<number>();
  private frame: { from: Vec2; to: Vec2 } | null = null;

  constructor(
    private readonly render: P3RenderModule,
    private readonly host: PhaseViewHost,
  ) {}

  down(event: PointerEvent, point: Vec2): void {
    if (event.button === LEFT) this.frame = { from: point, to: point };
    else if (event.button === RIGHT) this.order(point);
    this.sync();
  }

  move(_event: PointerEvent, point: Vec2): void {
    if (!this.frame) return;
    this.frame.to = point;
    this.sync();
  }

  up(event: PointerEvent, point: Vec2): void {
    if (event.button !== LEFT || !this.frame) return;
    const { from } = this.frame;
    this.frame = null;
    const own = this.ownUnits();
    if (Math.abs(point.x - from.x) < CLICK_PX && Math.abs(point.y - from.y) < CLICK_PX) {
      let best: { id: number; distance: number } | null = null;
      for (const unit of own) {
        const distance = Math.hypot(unit.screen.x - point.x, unit.screen.y - point.y);
        if (distance <= PICK_PX && (!best || distance < best.distance))
          best = { id: unit.id, distance };
      }
      this.selected = new Set(best ? [best.id] : []);
    } else {
      const [minX, maxX] = [Math.min(from.x, point.x), Math.max(from.x, point.x)];
      const [minY, maxY] = [Math.min(from.y, point.y), Math.max(from.y, point.y)];
      this.selected = new Set(
        own
          .filter(
            (u) =>
              u.screen.x >= minX && u.screen.x <= maxX && u.screen.y >= minY && u.screen.y <= maxY,
          )
          .map((u) => u.id),
      );
    }
    this.sync();
  }

  cancel(): void {
    if (!this.frame) return;
    this.frame = null;
    this.sync();
  }

  private ownUnits(): { id: number; screen: Vec2 }[] {
    const view = this.host.snapshot();
    if (view.phaseId !== 'p3') return [];
    return view.p3.units
      .filter((unit) => unit.faction === 'player')
      .map((unit) => ({ id: unit.id, screen: this.render.worldToScreen(unit.position) }));
  }

  private order(point: Vec2): void {
    const view = this.host.snapshot();
    if (view.phaseId !== 'p3') return;
    const alive = new Set(this.ownUnits().map((unit) => unit.id));
    const unitIds = [...this.selected].filter((id) => alive.has(id));
    this.selected = new Set(unitIds);
    if (unitIds.length === 0) return;
    const world = this.render.screenToWorld(point);
    const { width, height } = view.p3.mapSize;
    const target = {
      x: Math.min(Math.max(world.x, 0), width),
      y: Math.min(Math.max(world.y, 0), height),
    };
    this.host.dispatch({ type: 'p3.moveUnits', unitIds, target });
  }

  private sync(): void {
    this.render.setSelection({ unitIds: this.selected, frame: this.frame });
  }
}
