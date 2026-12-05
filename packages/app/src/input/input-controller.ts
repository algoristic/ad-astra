import type { Command, Vec2 } from '@ad-astra/core';
import { isPressAction } from './actions';
import type { PressAction } from './actions';
import { actionsForCode } from './key-bindings';
import type { KeyBindings } from './key-bindings';

export interface InputTarget {
  /** Sends a state-setting command to the core. */
  dispatch(command: Command): void;
  screenToWorld(point: Vec2): Vec2;
  /** A press action fired (menu, pause, offspring). */
  onPress(action: PressAction): void;
  /** While blocked (pause, menu, editor), held input counts as released. */
  isBlocked(): boolean;
}

/**
 * Translates keys through the binding table into actions and actions into state-setting commands
 * (AD-3, AD-13). Commands go out only when a value changes, never once per frame.
 */
export class InputController {
  private readonly pressed = new Set<string>();
  private pointer: Vec2 | null = null;
  private mouseHeld = false;
  private sent = { thrust: 0, turn: 0, target: null as Vec2 | null };

  constructor(
    private readonly bindings: () => KeyBindings,
    private readonly target: InputTarget,
    private readonly surface: HTMLElement,
  ) {}

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.releaseAll);
    this.surface.addEventListener('pointerdown', this.onPointerDown);
    this.surface.addEventListener('pointermove', this.onPointerMove);
    this.surface.addEventListener('pointerup', this.onPointerUp);
    this.surface.addEventListener('pointercancel', this.onPointerUp);
    this.surface.addEventListener('contextmenu', this.preventDefault);
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.releaseAll);
    this.surface.removeEventListener('pointerdown', this.onPointerDown);
    this.surface.removeEventListener('pointermove', this.onPointerMove);
    this.surface.removeEventListener('pointerup', this.onPointerUp);
    this.surface.removeEventListener('pointercancel', this.onPointerUp);
    this.surface.removeEventListener('contextmenu', this.preventDefault);
  }

  /** Called by the loop before the ticks of a frame; sends only changed key values. */
  update(): void {
    const blocked = this.target.isBlocked();
    const bindings = this.bindings();
    const held = (action: 'thrust' | 'turnLeft' | 'turnRight') =>
      !blocked && bindings[action].some((code) => this.pressed.has(code));

    const thrust = held('thrust') ? 1 : 0;
    const turn = (held('turnRight') ? 1 : 0) - (held('turnLeft') ? 1 : 0);
    if (thrust !== this.sent.thrust) {
      this.sent.thrust = thrust;
      this.target.dispatch({ type: 'p1.setThrust', thrust });
    }
    if (turn !== this.sent.turn) {
      this.sent.turn = turn;
      this.target.dispatch({ type: 'p1.setTurn', turn });
    }

    if (blocked) this.sendSteerTarget(null);
  }

  /** Mouse steering target in world coordinates; sent only when it changes (AD-3). */
  private sendSteerTarget(target: Vec2 | null): void {
    const last = this.sent.target;
    if (target?.x === last?.x && target?.y === last?.y) return;
    this.sent.target = target;
    this.target.dispatch({ type: 'p1.setSteerTarget', target });
  }

  /** Converts the pointer to world coordinates once per pointer event, never once per frame. */
  private steerToPointer(): void {
    if (!this.mouseHeld || !this.pointer || this.target.isBlocked()) return;
    const world = this.target.screenToWorld(this.pointer);
    this.sendSteerTarget({ x: Math.round(world.x), y: Math.round(world.y) });
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.target instanceof HTMLInputElement) return;
    const actions = actionsForCode(this.bindings(), event.code);
    if (actions.length === 0) return;
    event.preventDefault();
    this.pressed.add(event.code);
    if (event.repeat) return;
    for (const action of actions) if (isPressAction(action)) this.target.onPress(action);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };

  private readonly releaseAll = (): void => {
    this.pressed.clear();
    this.mouseHeld = false;
    this.sendSteerTarget(null);
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    this.mouseHeld = true;
    this.pointer = this.localPoint(event);
    this.surface.setPointerCapture(event.pointerId);
    this.steerToPointer();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    this.pointer = this.localPoint(event);
    this.steerToPointer();
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (event.button !== 0 && event.type !== 'pointercancel') return;
    this.mouseHeld = false;
    this.sendSteerTarget(null);
  };

  private readonly preventDefault = (event: Event): void => event.preventDefault();

  private localPoint(event: PointerEvent): Vec2 {
    const rect = this.surface.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
