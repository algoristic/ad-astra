import type { Snapshot, Vec2 } from '@ad-astra/core';
import { Container, Graphics, Text } from 'pixi.js';
import { pullBackZoom } from '../render-module';
import type { RenderModule } from '../render-module';
import type { RenderSurface } from '../renderer';
import { fromIso, toIso } from './iso';

/** World radius in screen pixels at zoom 1 and fit 1. */
const WORLD_RADIUS = 40;
const HOME_RING = 54;
const FLEET_SIZE = 12;
/** Standing fleets sit beside their world: the player's left, the antagonist's right. */
const FLEET_OFFSET = 70;
/** Share of the screen the system may fill, and the margin around the worlds in world units. */
const FIT = 0.8;
const MARGIN = 4;
const GREY = {
  route: 0x3a3a3a,
  playerWorld: 0x9a9a9a,
  antagonistWorld: 0x4a4a4a,
  ring: 0x6a6a6a,
  player: 0xe6e6e6,
  antagonist: 0x7a7a7a,
  edge: 0x111111,
  selected: 0xffffff,
  invading: 0xbdbdbd,
  label: 0xf0f0f0,
} as const;

/** Selection is UI state of the app (AD-13); the module only draws it. */
export interface P4aSelection {
  readonly fleetId: number | null;
}

type P4aSnapshot = Extract<Snapshot, { phaseId: 'p4a' }>;
type FleetView = P4aSnapshot['p4a']['fleets'][number];

export interface P4aRenderModule extends RenderModule<Snapshot> {
  setSelection(selection: P4aSelection): void;
  /** Where a fleet is drawn, in screen pixels (interpolated position plus its side offset). */
  fleetToScreen(fleet: Pick<FleetView, 'faction' | 'position' | 'travel'>): Vec2;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Phase 4a in grey, isometric: the neighbouring system with both home worlds, their owners, the
 * route between them, fleets with their ship count, the selection and invading fleets. The system
 * is fitted to the screen; no camera pan or zoom (E5).
 */
export function createP4aRenderModule(): P4aRenderModule {
  let surface: RenderSurface | null = null;
  const world = new Container();
  const worlds = new Graphics();
  const fleets = new Graphics();
  const labels = new Container();
  const texts = new Map<number, Text>();
  let selection: P4aSelection = { fleetId: null };
  const camera = { x: 0, y: 0, fit: 1, zoom: 1 };

  const scale = () => camera.fit * camera.zoom;

  const fitTo = (points: readonly Readonly<Vec2>[]) => {
    if (!surface || points.length === 0) return;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const corners = [
      { x: Math.min(...xs) - MARGIN, y: Math.min(...ys) - MARGIN },
      { x: Math.max(...xs) + MARGIN, y: Math.min(...ys) - MARGIN },
      { x: Math.max(...xs) + MARGIN, y: Math.max(...ys) + MARGIN },
      { x: Math.min(...xs) - MARGIN, y: Math.max(...ys) + MARGIN },
    ].map(toIso);
    const minX = Math.min(...corners.map((c) => c.x));
    const maxX = Math.max(...corners.map((c) => c.x));
    const minY = Math.min(...corners.map((c) => c.y));
    const maxY = Math.max(...corners.map((c) => c.y));
    camera.fit = Math.min(
      (surface.width * FIT) / (maxX - minX),
      (surface.height * FIT) / (maxY - minY),
    );
    camera.x = (minX + maxX) / 2;
    camera.y = (minY + maxY) / 2;
  };

  /** Screen offset of a fleet in the iso plane, independent of the zoom. */
  const offset = (fleet: Pick<FleetView, 'faction' | 'travel'>) =>
    fleet.travel ? 0 : (fleet.faction === 'player' ? -FLEET_OFFSET : FLEET_OFFSET) / scale();

  const isoOf = (fleet: Pick<FleetView, 'faction' | 'travel'>, position: Readonly<Vec2>) => {
    const iso = toIso(position);
    return { x: iso.x + offset(fleet), y: iso.y };
  };

  const label = (id: number): Text => {
    let text = texts.get(id);
    if (!text) {
      text = new Text({ text: '', style: { fill: GREY.label, fontSize: 14 } });
      text.anchor.set(0.5, 1);
      texts.set(id, text);
      labels.addChild(text);
    }
    return text;
  };

  return {
    mount(target) {
      surface = target;
      world.addChild(worlds, fleets, labels);
      target.stage.addChild(world);
    },

    draw(view, alpha) {
      if (!surface || view.phaseId !== 'p4a') return;
      const p4a = view.p4a;
      fitTo(p4a.worlds.map((w) => w.position));
      const s = scale();

      worlds.clear();
      const [first, ...rest] = p4a.worlds;
      if (first) {
        const a = toIso(first.position);
        for (const other of rest) {
          const b = toIso(other.position);
          worlds.moveTo(a.x, a.y).lineTo(b.x, b.y);
        }
        worlds.stroke({ width: 2 / s, color: GREY.route });
      }
      const isHome = (id: number) => id === p4a.homes.player || id === p4a.homes.antagonist;
      for (const w of p4a.worlds) {
        const c = toIso(w.position);
        if (isHome(w.id)) {
          worlds.ellipse(c.x, c.y, HOME_RING / s, HOME_RING / 2 / s).stroke({
            width: 2 / s,
            color: GREY.ring,
          });
        }
        worlds
          .circle(c.x, c.y, WORLD_RADIUS / s)
          .fill(w.owner === 'player' ? GREY.playerWorld : GREY.antagonistWorld)
          .stroke({ width: 2 / s, color: GREY.edge });
      }

      fleets.clear();
      const seen = new Set<number>();
      for (const fleet of p4a.fleets) {
        seen.add(fleet.id);
        const p = isoOf(fleet, {
          x: lerp(fleet.prevPosition.x, fleet.position.x, alpha),
          y: lerp(fleet.prevPosition.y, fleet.position.y, alpha),
        });
        const size = FLEET_SIZE / s;
        if (selection.fleetId === fleet.id) {
          fleets.circle(p.x, p.y, size * 1.8).stroke({ width: 2 / s, color: GREY.selected });
        }
        if (fleet.invading) {
          fleets.circle(p.x, p.y, size * 2.4).stroke({ width: 1 / s, color: GREY.invading });
        }
        fleets
          .poly([p.x, p.y - size, p.x + size, p.y + size * 0.8, p.x - size, p.y + size * 0.8])
          .fill(fleet.faction === 'player' ? GREY.player : GREY.antagonist)
          .stroke({ width: 1.5 / s, color: GREY.edge });
        const text = label(fleet.id);
        text.text = String(fleet.ships);
        text.scale.set(1 / s);
        text.position.set(p.x, p.y - size * 1.3);
      }
      for (const [id, text] of texts) {
        if (seen.has(id)) continue;
        text.destroy();
        texts.delete(id);
      }

      world.scale.set(s);
      world.position.set(surface.width / 2 - camera.x * s, surface.height / 2 - camera.y * s);
    },

    setSelection(next) {
      selection = next;
    },

    fleetToScreen(fleet) {
      if (!surface) return { x: fleet.position.x, y: fleet.position.y };
      const s = scale();
      const iso = isoOf(fleet, fleet.position);
      return {
        x: (iso.x - camera.x) * s + surface.width / 2,
        y: (iso.y - camera.y) * s + surface.height / 2,
      };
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
      texts.clear();
      surface = null;
    },
  };
}
