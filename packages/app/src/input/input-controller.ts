import type { Command, PhaseId, Vec2 } from '@ad-astra/core';
import { isPressAction } from './actions';
import type { PressAction } from './actions';
import { actionsForCode } from './key-bindings';
import type { KeyBindings } from './key-bindings';
import { isMovementPhase, setSteerDirection, setThrust, setTurn } from './movement-commands';
import type { MovementPhase } from './movement-commands';
import { steerDirection } from './steer-direction';

export interface InputTarget {
  /** Sends a state-setting command to the core. */
  dispatch(command: Command): void;
  /** A press action fired (menu, pause, offspring, departure, speed). */
  onPress(action: PressAction): void;
  /** While blocked (pause, menu, editor, dialog), held input counts as released. */
  isBlocked(): boolean;
}

/** Pointer input of a phase without movement controls, e.g. selection and orders in phase 3. */
export interface PointerHandler {
  down(event: PointerEvent, point: Vec2): void;
  move(event: PointerEvent, point: Vec2): void;
  up(event: PointerEvent, point: Vec2): void;
  /** Input is blocked or the phase ends: drop drags in progress. */
  cancel(): void;
}

/** Keys that press a focused button; other bound keys keep their action there. */
const BUTTON_KEYS = ['Space', 'Enter', 'NumpadEnter'];

const NO_INPUT = { thrust: 0, turn: 0, direction: null as number | null };

/**
 * Translates keys through the binding table into actions and actions into state-setting commands
 * (AD-3, AD-13). Commands go out only when a value changes, never once per frame. Phase 1 and 2
 * share the movement controls; other phases hand the pointer to their own handler.
 */
export class InputController {
  private readonly pressed = new Set<string>();
  private pointer: Vec2 | null = null;
  private mouseHeld = false;
  private wasBlocked = false;
  private sent = { ...NO_INPUT };
  private phase: PhaseId = 'p1';
  private pointerHandler: PointerHandler | null = null;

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

  /**
   * Switches to a new phase after a departure. Its input starts released, so held keys are sent
   * again with the commands of the new phase on the next update.
   */
  setPhase(phase: PhaseId, pointerHandler: PointerHandler | null): void {
    this.pointerHandler?.cancel();
    this.phase = phase;
    this.pointerHandler = pointerHandler;
    this.sent = { ...NO_INPUT };
    this.mouseHeld = false;
  }

  /** Called by the loop before the ticks of a frame; sends only changed key values. */
  update(): void {
    const blocked = this.target.isBlocked();
    if (blocked) this.pointerHandler?.cancel();
    const phase = this.phase;
    if (!isMovementPhase(phase)) return;
    const bindings = this.bindings();
    const held = (action: 'thrust' | 'turnLeft' | 'turnRight') =>
      !blocked && bindings[action].some((code) => this.pressed.has(code));

    const thrust = held('thrust') ? 1 : 0;
    const turn = (held('turnRight') ? 1 : 0) - (held('turnLeft') ? 1 : 0);
    if (thrust !== this.sent.thrust) {
      this.sent.thrust = thrust;
      this.target.dispatch(setThrust(phase, thrust));
    }
    if (turn !== this.sent.turn) {
      this.sent.turn = turn;
      this.target.dispatch(setTurn(phase, turn));
    }

    if (blocked) this.sendSteerDirection(phase, null);
    // A mouse held through a pause steers again once, when the block ends.
    else if (this.wasBlocked) this.steerToPointer();
    this.wasBlocked = blocked;
  }

  /** Mouse steering direction in radians; sent only when it changes (AD-3). */
  private sendSteerDirection(phase: MovementPhase, direction: number | null): void {
    if (direction === this.sent.direction) return;
    this.sent.direction = direction;
    this.target.dispatch(setSteerDirection(phase, direction));
  }

  /**
   * Turns the pointer into a direction once per pointer event or when a block ends, never per
   * frame. The camera keeps the player in the middle of the surface, so the direction stays valid
   * while it moves. Inside the dead zone around the player the last direction stays.
   */
  private steerToPointer(): void {
    const phase = this.phase;
    if (!isMovementPhase(phase)) return;
    if (!this.mouseHeld || !this.pointer || this.target.isBlocked()) return;
    const rect = this.surface.getBoundingClientRect();
    const direction = steerDirection(this.pointer, { x: rect.width / 2, y: rect.height / 2 });
    if (direction !== null) this.sendSteerDirection(phase, direction);
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    // Keys on focused fields keep their own meaning; on buttons Space and Enter press the button.
    if (event.target instanceof HTMLInputElement) return;
    if (event.target instanceof HTMLButtonElement && BUTTON_KEYS.includes(event.code)) return;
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
    this.pointerHandler?.cancel();
    if (isMovementPhase(this.phase)) this.sendSteerDirection(this.phase, null);
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.pointer = this.localPoint(event);
    if (this.pointerHandler) {
      if (this.target.isBlocked()) return;
      this.surface.setPointerCapture(event.pointerId);
      this.pointerHandler.down(event, this.pointer);
      return;
    }
    if (event.button !== 0) return;
    this.mouseHeld = true;
    this.surface.setPointerCapture(event.pointerId);
    this.steerToPointer();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    this.pointer = this.localPoint(event);
    if (this.pointerHandler) {
      if (!this.target.isBlocked()) this.pointerHandler.move(event, this.pointer);
      return;
    }
    this.steerToPointer();
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (this.pointerHandler) {
      const point = this.localPoint(event);
      if (event.type === 'pointercancel' || this.target.isBlocked()) this.pointerHandler.cancel();
      else this.pointerHandler.up(event, point);
      return;
    }
    if (event.button !== 0 && event.type !== 'pointercancel') return;
    this.mouseHeld = false;
    if (isMovementPhase(this.phase)) this.sendSteerDirection(this.phase, null);
  };

  private readonly preventDefault = (event: Event): void => event.preventDefault();

  private localPoint(event: PointerEvent): Vec2 {
    const rect = this.surface.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
