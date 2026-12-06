import { z } from 'zod';
import { uint32Schema } from './common';
import { commandLogEntrySchema } from './commands';
import { p1StateSchema } from './p1-state';
import { p2StateSchema } from './p2-state';
import { p3StateSchema } from './p3-state';
import { p4aStateSchema } from './p4a-state';
import { runWorldSchema } from './run-world';
import { speciesSchema } from './species';

/** Random stream key `<phaseId|run>.<subsystem>` (AD-9). */
export const streamKeySchema = z.string().regex(/^(run|p1|p2|p3|p4a)\.[a-z][A-Za-z]*$/);

/** State of the active phase; only the core moves it on with `run.depart` (AD-8). */
export const phaseStateSchema = z.discriminatedUnion('id', [
  z.object({ id: z.literal('p1'), state: p1StateSchema }),
  z.object({ id: z.literal('p2'), state: p2StateSchema }),
  z.object({ id: z.literal('p3'), state: p3StateSchema }),
  z.object({ id: z.literal('p4a'), state: p4aStateSchema }),
]);
export type PhaseState = z.infer<typeof phaseStateSchema>;

/** The complete, JSON-only simulation state of a run. */
export const runStateSchema = z.object({
  seed: uint32Schema,
  tick: z.number().int().nonnegative(),
  nextId: z.number().int().nonnegative(),
  runWorld: runWorldSchema,
  species: speciesSchema,
  phase: phaseStateSchema,
  rng: z.record(streamKeySchema, z.array(z.number())),
  commandLog: z.array(commandLogEntrySchema),
});
export type RunState = z.infer<typeof runStateSchema>;
