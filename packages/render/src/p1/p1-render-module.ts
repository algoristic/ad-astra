import type { DeepReadonly, P1Zone, Part, Snapshot, Vec2 } from '@ad-astra/core';
import { Container, Graphics } from 'pixi.js';
import { pullBackZoom } from '../render-module';
import type { RenderModule } from '../render-module';
import type { RenderSurface } from '../renderer';

const CELL_RADIUS = 16;
const FOOD_RADIUS = 4;
const GREY = {
  border: 0x5a5a5a,
  zone: { calm: 0x232323, medium: 0x292929, strong: 0x303030 },
  current: 0x3c3c3c,
  food: 0x8c8c8c,
  cell: 0xbdbdbd,
  cellEdge: 0xe6e6e6,
  part: 0x9e9e9e,
} as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + delta * t;
}

function drawZones(g: Graphics, zones: readonly DeepReadonly<P1Zone>[], size: Vec2): void {
  g.clear();
  for (const zone of zones) {
    g.rect(zone.x, zone.y, zone.w, zone.h).fill(GREY.zone[zone.currentClass]);
    const cx = zone.x + zone.w / 2;
    const cy = zone.y + zone.h / 2;
    const length = Math.min(zone.w, zone.h) / 6;
    const tx = cx + Math.cos(zone.direction) * length;
    const ty = cy + Math.sin(zone.direction) * length;
    g.moveTo(cx, cy).lineTo(tx, ty).stroke({ width: 4, color: GREY.current });
    g.circle(tx, ty, 8).fill(GREY.current);
  }
  g.rect(0, 0, size.x, size.y).stroke({ width: 6, color: GREY.border });
}

/** Draws a part procedurally from its appearance only (AD-12), in cell-local coordinates. */
function drawPart(g: Graphics, part: DeepReadonly<Part>): void {
  const { appearance } = part;
  const s = appearance.size;
  for (const instance of appearance.instances) {
    switch (appearance.shape) {
      case 'flagellum': {
        const x = -CELL_RADIUS + instance.x;
        const y = instance.y;
        g.moveTo(x, y)
          .quadraticCurveTo(x - 10 * s, y - 6 * s, x - 18 * s, y)
          .quadraticCurveTo(x - 26 * s, y + 6 * s, x - 34 * s, y)
          .stroke({ width: 2 * s, color: GREY.part });
        break;
      }
      case 'mouth':
        g.circle(CELL_RADIUS - 2 + instance.x, instance.y, 5 * s).fill(GREY.part);
        break;
      case 'fin':
        for (const side of [-1, 1]) {
          g.poly([
            instance.x,
            side * (CELL_RADIUS - 2) + instance.y,
            instance.x - 12 * s,
            side * (CELL_RADIUS + 9 * s) + instance.y,
            instance.x - 8 * s,
            side * (CELL_RADIUS - 4) + instance.y,
          ]).fill(GREY.part);
        }
        break;
      default:
        g.circle(instance.x, instance.y, 4 * s).fill(GREY.part);
    }
  }
}

/** Phase 1 in grey: zones with their currents, food, and the cell; the camera follows the cell. */
export function createP1RenderModule(): RenderModule<Snapshot> {
  let surface: RenderSurface | null = null;
  const world = new Container();
  const zones = new Graphics();
  const food = new Graphics();
  const cell = new Container();
  const cellBody = new Graphics();
  let drawnZones: unknown = null;
  let drawnBodyKey = '';
  const camera = { x: 0, y: 0, zoom: 1 };

  return {
    mount(target) {
      surface = target;
      cell.addChild(cellBody);
      world.addChild(zones, food, cell);
      target.stage.addChild(world);
    },

    draw(view, alpha) {
      if (!surface || view.phaseId !== 'p1') return;
      const p1 = view.p1;
      if (drawnZones !== p1.zones) {
        drawZones(zones, p1.zones, { x: p1.mapSize.width, y: p1.mapSize.height });
        drawnZones = p1.zones;
      }

      food.clear();
      for (const item of p1.food) food.circle(item.position.x, item.position.y, FOOD_RADIUS);
      food.fill(GREY.food);

      const parts = view.species.body.parts;
      const bodyKey = JSON.stringify(parts);
      if (bodyKey !== drawnBodyKey) {
        cellBody.clear();
        for (const part of parts) drawPart(cellBody, part);
        cellBody
          .circle(0, 0, CELL_RADIUS)
          .fill(GREY.cell)
          .stroke({ width: 2, color: GREY.cellEdge });
        drawnBodyKey = bodyKey;
      }

      const c = p1.cell;
      const x = lerp(c.prevPosition.x, c.position.x, alpha);
      const y = lerp(c.prevPosition.y, c.position.y, alpha);
      cell.position.set(x, y);
      cell.rotation = lerpAngle(c.prevHeading, c.heading, alpha);

      camera.x = x;
      camera.y = y;
      world.scale.set(camera.zoom);
      world.position.set(
        surface.width / 2 - camera.x * camera.zoom,
        surface.height / 2 - camera.y * camera.zoom,
      );
    },

    pullBack(progress) {
      camera.zoom = pullBackZoom(progress);
    },

    screenToWorld(point) {
      if (!surface) return { x: point.x, y: point.y };
      return {
        x: (point.x - surface.width / 2) / camera.zoom + camera.x,
        y: (point.y - surface.height / 2) / camera.zoom + camera.y,
      };
    },

    worldToScreen(point) {
      if (!surface) return { x: point.x, y: point.y };
      return {
        x: (point.x - camera.x) * camera.zoom + surface.width / 2,
        y: (point.y - camera.y) * camera.zoom + surface.height / 2,
      };
    },

    destroy() {
      world.destroy({ children: true });
      surface = null;
    },
  };
}
