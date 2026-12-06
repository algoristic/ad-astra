import { createRun, dispatch, prepareDeparture, tick } from '../src/index';
import type {
  P1Content,
  P1State,
  P2Content,
  P2State,
  P3State,
  P3Content,
  PartsContent,
  Run,
  RunState,
  Snapshot,
} from '../src/index';
import { p1Module } from '../src/p1';
import { p2Module } from '../src/p2';
import { p3Module } from '../src/p3';

/** Test content; deliberately independent of `@ad-astra/content` (core imports no other package). */
export const parts: PartsContent = [
  { id: 'flagellum', partType: 'flagellum', maxLevel: 3 },
  { id: 'fin', partType: 'fin', maxLevel: 3 },
  { id: 'mouth-filter', partType: 'mouth', maxLevel: 3 },
  { id: 'mouth-biter', partType: 'mouth', maxLevel: 3 },
];

export const p1Content: P1Content = {
  movement: { thrust: 420, drag: 1.6, turnInertia: 0.65, maxSpeed: 220, turnRate: 2.5 },
  current: {
    calm: { min: 0, max: 20 },
    medium: { min: 45, max: 45 },
    strong: { min: 90, max: 90 },
  },
  map: { width: 4000, height: 4000, zoneColumns: 4, zoneRows: 4 },
  food: { count: 300, energy: 5, eatRadius: 20 },
  energy: { max: 100, start: 40, basalPerSecond: 0.1, thrustPerSecond: 0.5 },
  offspring: { energyThreshold: 80, cost: 60, offspringEnergy: 40 },
  departure: { minComplexity: 3, basePoints: { ascensionPath: 2 } },
  startBody: [
    { partId: 'flagellum', level: 1 },
    { partId: 'mouth-filter', level: 1 },
  ],
};

export const p2Content: P2Content = {
  map: { width: 2000, height: 2000 },
  movement: { speed: 160, turnRate: 3 },
  wildlife: { count: 8 },
  group: { joinRadius: 60, followDistance: 50 },
  departure: { minGroupSize: 3, basePoints: { ascensionPath: 2, values: 2 } },
};

export const p3Content: P3Content = {
  map: { width: 24, height: 24 },
  warrior: { speed: 1.5, hitPoints: 100, damagePerSecond: 10, range: 1, engageRange: 3 },
  settlements: { home: { x: 4, y: 4 }, rival: { x: 20, y: 20 }, spawnRadius: 1.5 },
  player: { warriors: 6 },
  rival: { defenders: 3, attackers: 4, attackAfterSeconds: 120 },
  takeover: { radius: 2, holdSeconds: 5 },
  ageUp: { points: 3, ages: ['tribe', 'village'] },
};

/** A run known to be in phase 1, so tests of phase 1 reach its state without narrowing. */
export type P1Run = Run & { readonly state: RunState & { phase: { id: 'p1'; state: P1State } } };

export function newRun(seed = 42, content: P1Content = p1Content): P1Run {
  return createRun({
    seed,
    runWorld: { rivalCount: 3 },
    parts,
    startBody: content.startBody,
    phase: { module: p1Module, content },
  }) as P1Run;
}

/** Hands the core the module of the phase after the active one, as the app does when it is ready. */
export function prepareNext(run: Run, content = { p2: p2Content, p3: p3Content }): void {
  if (run.phase.id === 'p1') prepareDeparture(run, p2Module, content.p2);
  else if (run.phase.id === 'p2') prepareDeparture(run, p3Module, content.p3);
}

/** The snapshot of phase `id`; fails the test if another phase is active. */
export function viewOf<Id extends Snapshot['phaseId']>(
  view: Snapshot,
  id: Id,
): Extract<Snapshot, { phaseId: Id }> {
  if (view.phaseId !== id) throw new Error(`snapshot is of ${view.phaseId}, not ${id}`);
  return view as Extract<Snapshot, { phaseId: Id }>;
}

export function ticks(run: Run, count: number, step: (run: Run) => void): void {
  for (let i = 0; i < count; i += 1) step(run);
}

export const appearance = {
  shape: 'round',
  size: 1.5,
  color: '#336699',
  instances: [{ x: 1, y: 2, angle: 0.5 }],
};

/** Called after every command and tick of a journey, e.g. for the JSON round trip. */
export type StepCheck = (run: Run) => void;

function send(run: Run, command: unknown, check?: StepCheck): void {
  const result = dispatch(run, command);
  if (!result.ok) throw new Error(`${JSON.stringify(command)} rejected: ${result.reason}`);
  check?.(run);
}

function step(run: Run, check?: StepCheck): void {
  tick(run);
  check?.(run);
}

/** Meets the grey condition of phase 1 through commands: one editor level and a body plan. */
export function readyP1(run: Run, check?: StepCheck): void {
  send(run, { type: 'editor.addPart', partId: 'flagellum', appearance }, check);
  send(run, { type: 'editor.setBodyPlan', bodyPlan: 'segmented' }, check);
}

/** Phase 1 → phase 2 through commands. */
export function toP2(run: Run, check?: StepCheck): void {
  readyP1(run, check);
  prepareNext(run);
  const choices = { ascensionPath: { biology: 1, ingenuity: 1 } };
  send(run, { type: 'run.depart', choices }, check);
}

/** Steers the leader to the nearest wild animal until the group has `size` members. */
export function gatherGroup(run: Run, size: number, check?: StepCheck): void {
  for (let guard = 0; guard < 60 * 600; guard += 1) {
    const state = run.state.phase.state as P2State;
    if (state.group.length + 1 >= size) {
      send(run, { type: 'p2.setSteerDirection', direction: null }, check);
      return;
    }
    const leader = state.leader.position;
    const free = state.animals.filter((animal) => !animal.joined);
    const distance = (a: { position: { x: number; y: number } }) =>
      Math.hypot(a.position.x - leader.x, a.position.y - leader.y);
    const target = free.reduce((best, animal) =>
      distance(animal) < distance(best) ? animal : best,
    );
    const direction = Math.atan2(target.position.y - leader.y, target.position.x - leader.x);
    if (state.input.steerDirection !== direction) {
      send(run, { type: 'p2.setSteerDirection', direction }, check);
    }
    step(run, check);
  }
  throw new Error('group not gathered');
}

/** Phase 2 → phase 3 through commands: a group of three, the acoustic organ, departure. */
export function toP3(run: Run, check?: StepCheck): void {
  gatherGroup(run, 3, check);
  send(run, { type: 'p2.setCommunication', communication: 'acoustic' }, check);
  prepareNext(run);
  const choices = {
    ascensionPath: { biology: 2, ingenuity: 0 },
    values: { military: 1, economy: 1 },
  };
  send(run, { type: 'run.depart', choices }, check);
}

/** Runs `seconds` of game time. */
export function play(run: Run, seconds: number, check?: StepCheck): void {
  for (let i = 0; i < seconds * 60; i += 1) step(run, check);
}

/** Recursively frozen copy target: any write throws in strict mode. */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const item of Object.values(value)) deepFreeze(item);
    Object.freeze(value);
  }
  return value;
}

function p3StateOf(run: Run): P3State {
  if (run.state.phase.id !== 'p3') throw new Error('not in phase 3');
  return run.state.phase.state;
}

/** Defends the home against the attack, then conquers the rival's settlement through commands. */
export function conquer(run: Run, check?: StepCheck): void {
  play(run, 150, check);
  const state = p3StateOf(run);
  const own = state.units.filter((unit) => unit.faction === 'player').map((unit) => unit.id);
  send(run, { type: 'p3.moveUnits', unitIds: own, target: state.rival.position }, check);
  for (let i = 0; i < 60 * 60; i += 1) {
    if (p3StateOf(run).rival.takenOver) return;
    step(run, check);
  }
  throw new Error('rival not conquered');
}
