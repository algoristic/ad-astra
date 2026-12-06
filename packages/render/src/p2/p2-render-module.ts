import type { Snapshot } from '@ad-astra/core';
import { Container, Graphics } from 'pixi.js';
import { pullBackZoom } from '../render-module';
import type { RenderModule } from '../render-module';
import type { RenderSurface } from '../renderer';

const LEADER_RADIUS = 14;
const ANIMAL_RADIUS = 10;
const GRID_STEP = 200;
const GREY = {
  ground: 0x262626,
  grid: 0x2e2e2e,
  border: 0x5a5a5a,
  wild: 0x6e6e6e,
  member: 0xb0b0b0,
  leader: 0xd6d6d6,
  edge: 0xf0f0f0,
} as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function lerpAngle(a: number, b: number, t: number): number {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
}

/** Phase 2 in grey, top-down: ground, wild animals, the group and the leader; camera follows. */
export function createP2RenderModule(): RenderModule<Snapshot> {
  let surface: RenderSurface | null = null;
  const world = new Container();
  const ground = new Graphics();
  const animals = new Graphics();
  const leader = new Graphics();
  let drawnSize = '';
  const camera = { x: 0, y: 0, zoom: 1 };

  return {
    mount(target) {
      surface = target;
      world.addChild(ground, animals, leader);
      target.stage.addChild(world);
    },

    draw(view, alpha) {
      if (!surface || view.phaseId !== 'p2') return;
      const p2 = view.p2;
      const { width, height } = p2.mapSize;
      const sizeKey = `${width}x${height}`;
      if (sizeKey !== drawnSize) {
        ground.clear().rect(0, 0, width, height).fill(GREY.ground);
        for (let x = GRID_STEP; x < width; x += GRID_STEP) {
          ground.moveTo(x, 0).lineTo(x, height);
        }
        for (let y = GRID_STEP; y < height; y += GRID_STEP) {
          ground.moveTo(0, y).lineTo(width, y);
        }
        ground.stroke({ width: 2, color: GREY.grid });
        ground.rect(0, 0, width, height).stroke({ width: 6, color: GREY.border });
        drawnSize = sizeKey;
      }

      animals.clear();
      for (const animal of p2.animals) {
        const x = lerp(animal.prevPosition.x, animal.position.x, alpha);
        const y = lerp(animal.prevPosition.y, animal.position.y, alpha);
        animals.circle(x, y, ANIMAL_RADIUS).fill(animal.joined ? GREY.member : GREY.wild);
      }

      const l = p2.leader;
      const x = lerp(l.prevPosition.x, l.position.x, alpha);
      const y = lerp(l.prevPosition.y, l.position.y, alpha);
      const heading = lerpAngle(l.prevHeading, l.heading, alpha);
      leader
        .clear()
        .circle(0, 0, LEADER_RADIUS)
        .fill(GREY.leader)
        .stroke({ width: 2, color: GREY.edge })
        .moveTo(0, 0)
        .lineTo(LEADER_RADIUS + 8, 0)
        .stroke({ width: 3, color: GREY.edge });
      leader.position.set(x, y);
      leader.rotation = heading;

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
