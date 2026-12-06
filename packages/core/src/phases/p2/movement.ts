import type { Vec2 } from '../../schemas/common';
import type { P2State } from '../../schemas/p2-state';
import { clamp, wrapAngle } from '../../sim/math';
import type { P2Rules } from './rules';

/** Thrust and turn for this tick; the mouse direction wins over held keys. */
function steering(state: P2State, rules: P2Rules): { thrust: number; turn: number } {
  const { input, leader } = state;
  if (input.steerDirection === null) return { thrust: input.thrust, turn: input.turn };
  const offset = wrapAngle(input.steerDirection - leader.heading);
  return { thrust: 1, turn: clamp(offset / rules.turnRatePerTick, -1, 1) };
}

/** Grey movement of phase 2: turn at the turn rate, walk at the speed, stay inside the map. */
export function moveLeader(state: P2State, rules: P2Rules): void {
  const leader = state.leader;
  leader.prevPosition = { ...leader.position };
  leader.prevHeading = leader.heading;
  const { thrust, turn } = steering(state, rules);
  leader.heading = wrapAngle(leader.heading + turn * rules.turnRatePerTick);
  const step = thrust * rules.speedPerTick;
  leader.position = {
    x: clamp(leader.position.x + Math.cos(leader.heading) * step, 0, state.map.width) + 0,
    y: clamp(leader.position.y + Math.sin(leader.heading) * step, 0, state.map.height) + 0,
  };
}

/** Puts `follower` on the circle of `distance` around `target` if it is further away. */
function follow(follower: Vec2, target: Readonly<Vec2>, distance: number): Vec2 {
  const dx = follower.x - target.x;
  const dy = follower.y - target.y;
  const current = Math.hypot(dx, dy);
  if (current <= distance) return follower;
  const scale = distance / current;
  return { x: target.x + dx * scale + 0, y: target.y + dy * scale + 0 };
}

/**
 * Animals within the join radius of the leader join the group; each member follows the one
 * before it, the first follows the leader.
 */
export function moveGroup(state: P2State, rules: P2Rules): void {
  const leader = state.leader;
  for (const animal of state.animals) {
    animal.prevPosition = { ...animal.position };
    if (animal.joined) continue;
    const dx = animal.position.x - leader.position.x;
    const dy = animal.position.y - leader.position.y;
    if (dx * dx + dy * dy <= rules.joinRadiusSquared) {
      animal.joined = true;
      state.group.push(animal.id);
    }
  }
  let target: Readonly<Vec2> = leader.position;
  for (const id of state.group) {
    const member = state.animals.find((animal) => animal.id === id);
    if (!member) throw new Error(`group member ${id} is missing`);
    member.position = follow(member.position, target, rules.followDistance);
    target = member.position;
  }
}

/** Size of the group including the leader. */
export function groupSize(state: Readonly<P2State>): number {
  return state.group.length + 1;
}
