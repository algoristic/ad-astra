import type { Snapshot, Vec2 } from '@ad-astra/core';
import { Container, Graphics } from 'pixi.js';
import { pullBackZoom } from '../render-module';
import type { RenderModule } from '../render-module';
import type { RenderSurface } from '../renderer';
import { fromIso, TILE_H, TILE_W, toIso } from './iso';

const UNIT_RADIUS = 7;
const GATHERER_RADIUS = 3;
/** Share of the screen the map may fill. */
const FIT = 0.92;
const GREY = {
  tile: 0x2a2a2a,
  tileAlt: 0x2f2f2f,
  tileEdge: 0x3a3a3a,
  home: 0x8a8a8a,
  rival: 0x4a4a4a,
  takenOver: 0x6a6a6a,
  radius: 0x555555,
  player: 0xdedede,
  rivalUnit: 0x707070,
  edge: 0x111111,
  health: 0x9a9a9a,
  selected: 0xffffff,
  gatherer: 0xc0c0c0,
  frame: 0xe0e0e0,
} as const;

/** Selection is UI state of the app (AD-13); the module only draws it. */
export interface P3Selection {
  readonly unitIds: ReadonlySet<number>;
  /** Selection frame in screen pixels while the player drags, else `null`. */
  readonly frame: { readonly from: Readonly<Vec2>; readonly to: Readonly<Vec2> } | null;
}

export interface P3RenderModule extends RenderModule<Snapshot> {
  setSelection(selection: P3Selection): void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function diamond(g: Graphics, center: Readonly<Vec2>, w: number, h: number): Graphics {
  return g.poly([
    center.x,
    center.y - h / 2,
    center.x + w / 2,
    center.y,
    center.x,
    center.y + h / 2,
    center.x - w / 2,
    center.y,
  ]);
}

/**
 * Phase 3 in grey, isometric: tiles, the two settlements with their takeover radius, gatherers as
 * dots at home, units with health, selection rings and the selection frame. No camera pan or zoom
 * in phase 3 yet (E4): the map is fitted to the screen.
 */
export function createP3RenderModule(): P3RenderModule {
  let surface: RenderSurface | null = null;
  const world = new Container();
  const ground = new Graphics();
  const settlements = new Graphics();
  const units = new Graphics();
  const overlay = new Graphics();
  let drawnSize = '';
  let selection: P3Selection = { unitIds: new Set(), frame: null };
  const camera = { x: 0, y: 0, fit: 1, zoom: 1 };

  const scale = () => camera.fit * camera.zoom;

  const fitTo = (width: number, height: number) => {
    if (!surface) return;
    const top = toIso({ x: 0, y: 0 });
    const right = toIso({ x: width, y: 0 });
    const bottom = toIso({ x: width, y: height });
    const left = toIso({ x: 0, y: height });
    const isoWidth = right.x - left.x;
    const isoHeight = bottom.y - top.y;
    camera.fit = Math.min((surface.width * FIT) / isoWidth, (surface.height * FIT) / isoHeight);
    camera.x = (left.x + right.x) / 2;
    camera.y = (top.y + bottom.y) / 2;
  };

  return {
    mount(target) {
      surface = target;
      world.addChild(ground, settlements, units);
      target.stage.addChild(world, overlay);
    },

    draw(view, alpha) {
      if (!surface || view.phaseId !== 'p3') return;
      const p3 = view.p3;
      const { width, height } = p3.mapSize;
      fitTo(width, height);
      const sizeKey = `${width}x${height}`;
      if (sizeKey !== drawnSize) {
        ground.clear();
        for (let ty = 0; ty < height; ty += 1) {
          for (let tx = 0; tx < width; tx += 1) {
            const c = toIso({ x: tx + 0.5, y: ty + 0.5 });
            diamond(ground, c, TILE_W, TILE_H)
              .fill((tx + ty) % 2 === 0 ? GREY.tile : GREY.tileAlt)
              .stroke({ width: 1, color: GREY.tileEdge });
          }
        }
        drawnSize = sizeKey;
      }

      settlements.clear();
      const radius = p3.takeoverRadius;
      const drawSettlement = (at: Readonly<Vec2>, color: number) => {
        const c = toIso(at);
        diamond(settlements, c, radius * 2 * TILE_W, radius * 2 * TILE_H).stroke({
          width: 2,
          color: GREY.radius,
        });
        diamond(settlements, c, TILE_W * 1.4, TILE_H * 1.4).fill(color);
      };
      drawSettlement(p3.home.position, GREY.home);
      drawSettlement(p3.rival.position, p3.rival.takenOver ? GREY.takenOver : GREY.rival);
      const home = toIso(p3.home.position);
      for (let i = 0; i < p3.gatherers; i += 1) {
        const angle = (i / Math.max(1, p3.gatherers)) * Math.PI * 2;
        settlements
          .circle(
            home.x + Math.cos(angle) * TILE_W * 0.55,
            home.y + Math.sin(angle) * TILE_H * 0.55,
            GATHERER_RADIUS,
          )
          .fill(GREY.gatherer);
      }

      units.clear();
      const sorted = [...p3.units].sort(
        (a, b) => a.position.x + a.position.y - (b.position.x + b.position.y),
      );
      for (const unit of sorted) {
        const p = toIso({
          x: lerp(unit.prevPosition.x, unit.position.x, alpha),
          y: lerp(unit.prevPosition.y, unit.position.y, alpha),
        });
        if (selection.unitIds.has(unit.id)) {
          units
            .ellipse(p.x, p.y, UNIT_RADIUS + 5, (UNIT_RADIUS + 5) / 2)
            .stroke({ width: 2, color: GREY.selected });
        }
        units
          .circle(p.x, p.y - UNIT_RADIUS, UNIT_RADIUS)
          .fill(unit.faction === 'player' ? GREY.player : GREY.rivalUnit)
          .stroke({ width: 1.5, color: GREY.edge });
        const share = Math.max(0, unit.hitPoints) / p3.maxHitPoints;
        units
          .rect(
            p.x - UNIT_RADIUS,
            p.y - UNIT_RADIUS * 2 - 5,
            UNIT_RADIUS * 2 * Math.min(1, share),
            2,
          )
          .fill(GREY.health);
      }

      const s = scale();
      world.scale.set(s);
      world.position.set(surface.width / 2 - camera.x * s, surface.height / 2 - camera.y * s);

      overlay.clear();
      if (selection.frame) {
        const { from, to } = selection.frame;
        overlay
          .rect(
            Math.min(from.x, to.x),
            Math.min(from.y, to.y),
            Math.abs(to.x - from.x),
            Math.abs(to.y - from.y),
          )
          .stroke({ width: 1, color: GREY.frame });
      }
    },

    setSelection(next) {
      selection = next;
    },

    pullBack(progress) {
      camera.zoom = pullBackZoom(progress);
    },

    screenToWorld(point) {
      if (!surface) return { x: point.x, y: point.y };
      const s = scale();
      return fromIso({
        x: (point.x - surface.width / 2) / s + camera.x,
        y: (point.y - surface.height / 2) / s + camera.y,
      });
    },

    worldToScreen(point) {
      if (!surface) return { x: point.x, y: point.y };
      const s = scale();
      const iso = toIso(point);
      return {
        x: (iso.x - camera.x) * s + surface.width / 2,
        y: (iso.y - camera.y) * s + surface.height / 2,
      };
    },

    destroy() {
      world.destroy({ children: true });
      overlay.destroy();
      surface = null;
    },
  };
}
