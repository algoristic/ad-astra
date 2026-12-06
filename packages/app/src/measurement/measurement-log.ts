import { Injectable } from '@angular/core';
import type { PhaseId } from '@ad-astra/core';
import { openAdAstraDb } from '../app/storage/db';

export interface RunMeasurement {
  seed: number;
  startedAt: string;
  /** Real play time per phase in ms; paused, menu, editor and hidden tab do not count. */
  phases: Partial<Record<PhaseId, { playTimeMs: number }>>;
  /** Each departure: real time from the confirming click until the new phase is controllable. */
  phaseChanges?: PhaseChange[];
  /** Each "continue" from the `resumeSave` (OKR-5). */
  resumes?: Resume[];
  /** Each restart of a phase from the `phaseStartSave` after a defeat (R10). */
  restarts?: Restart[];
}

/** A "continue" (OKR-5): from the click on "continue" to the first frame with ticks. */
export interface Resume {
  at: string;
  resumeToControlMs: number;
}

/** A restart of `phase` from its `phaseStartSave` after a defeat. */
export interface Restart {
  phase: PhaseId;
  at: string;
}

/** A phase change (OKR-4): from the click on "depart" to the first frame with ticks. */
export interface PhaseChange {
  from: PhaseId;
  to: PhaseId;
  departToControlMs: number;
}

/** Measurement log for the test guide (E6), outside the simulation state (AD-3). */
export interface MeasurementLog {
  runs: RunMeasurement[];
  loads: { at: string; loadToMenuMs: number }[];
}

const STORAGE_KEY = 'log';
export const FLUSH_INTERVAL_MS = 5000;

function emptyLog(): MeasurementLog {
  return { runs: [], loads: [] };
}

function isLog(value: unknown): value is MeasurementLog {
  if (typeof value !== 'object' || value === null) return false;
  const log = value as Partial<MeasurementLog>;
  return Array.isArray(log.runs) && Array.isArray(log.loads);
}

/** A fresh uint32 seed that differs from the previous run's seed (AD-9). */
export function freshSeed(previous: number | undefined, random: () => number): number {
  let seed = random() >>> 0;
  while (seed === previous) seed = random() >>> 0;
  return seed;
}

function cryptoUint32(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

/**
 * Keeps the measurement log in IndexedDB beside saves and key bindings; it is never discarded with
 * a save. Play time is written every 5 s and on `pagehide`.
 */
@Injectable({ providedIn: 'root' })
export class MeasurementLogService {
  private log: MeasurementLog | null = null;
  private current: RunMeasurement | null = null;
  private dirty = false;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    window.addEventListener('pagehide', () => void this.flush());
  }

  /** Load time from navigation start until the main menu is shown (OKR-3). */
  async recordLoad(loadToMenuMs: number): Promise<void> {
    const log = await this.read();
    log.loads.push({ at: new Date().toISOString(), loadToMenuMs: Math.round(loadToMenuMs) });
    this.dirty = true;
    await this.flush();
  }

  /** Starts a run with a fresh seed, logs it, and returns the seed. */
  async startRun(): Promise<number> {
    const log = await this.read();
    const seed = freshSeed(log.runs.at(-1)?.seed, cryptoUint32);
    this.current = { seed, startedAt: new Date().toISOString(), phases: {} };
    log.runs.push(this.current);
    this.dirty = true;
    await this.flush();
    this.timer ??= setInterval(() => void this.flush(), FLUSH_INTERVAL_MS);
    return seed;
  }

  /**
   * Goes on with the last logged run with this seed (a "continue" or a restart after a page load);
   * without one, e.g. after the log was lost, logs a new entry for the seed.
   */
  async resumeRun(seed: number): Promise<void> {
    const log = await this.read();
    const existing = log.runs.findLast((run) => run.seed === seed);
    if (existing) {
      this.current = existing;
    } else {
      this.current = { seed, startedAt: new Date().toISOString(), phases: {} };
      log.runs.push(this.current);
      this.dirty = true;
      await this.flush();
    }
    this.timer ??= setInterval(() => void this.flush(), FLUSH_INTERVAL_MS);
  }

  /** Logs the duration of a "continue" and writes the log at once (OKR-5). */
  async recordResume(resumeToControlMs: number): Promise<void> {
    if (!this.current) return;
    (this.current.resumes ??= []).push({
      at: new Date().toISOString(),
      resumeToControlMs: Math.round(resumeToControlMs),
    });
    this.dirty = true;
    await this.flush();
  }

  /** Logs a restart of `phase` from its `phaseStartSave` and writes the log at once (R10). */
  async recordRestart(phase: PhaseId): Promise<void> {
    if (!this.current) return;
    (this.current.restarts ??= []).push({ phase, at: new Date().toISOString() });
    this.dirty = true;
    await this.flush();
  }

  addPlayTime(phase: PhaseId, ms: number): void {
    if (!this.current) return;
    const entry = (this.current.phases[phase] ??= { playTimeMs: 0 });
    entry.playTimeMs += ms;
    this.dirty = true;
  }

  /** Logs a phase change and writes the log at once, so the measurement is not lost. */
  async recordPhaseChange(from: PhaseId, to: PhaseId, departToControlMs: number): Promise<void> {
    if (!this.current) return;
    (this.current.phaseChanges ??= []).push({
      from,
      to,
      departToControlMs: Math.round(departToControlMs),
    });
    this.dirty = true;
    await this.flush();
  }

  async endRun(): Promise<void> {
    await this.flush();
    this.current = null;
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  async flush(): Promise<void> {
    if (!this.dirty || !this.log) return;
    this.dirty = false;
    const snapshot: MeasurementLog = {
      runs: this.log.runs.map((run) => ({
        ...run,
        ...(run.phaseChanges ? { phaseChanges: run.phaseChanges.map((c) => ({ ...c })) } : {}),
        ...(run.resumes ? { resumes: run.resumes.map((r) => ({ ...r })) } : {}),
        ...(run.restarts ? { restarts: run.restarts.map((r) => ({ ...r })) } : {}),
        phases: Object.fromEntries(
          Object.entries(run.phases).map(([phase, value]) => [
            phase,
            { playTimeMs: Math.round(value.playTimeMs) },
          ]),
        ),
      })),
      loads: this.log.loads.map((load) => ({ ...load })),
    };
    try {
      await (await openAdAstraDb()).put('measurement', snapshot, STORAGE_KEY);
    } catch (error) {
      console.warn('measurement log not saved', error);
    }
  }

  private async read(): Promise<MeasurementLog> {
    if (this.log) return this.log;
    let stored: unknown;
    try {
      stored = await (await openAdAstraDb()).get('measurement', STORAGE_KEY);
    } catch (error) {
      console.warn('measurement log not loaded', error);
    }
    this.log ??= isLog(stored) ? stored : emptyLog();
    return this.log;
  }
}
