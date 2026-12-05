import { z } from 'zod';
import { uint32Schema } from './common';
import { commandLogEntrySchema } from './commands';
import { p1StateSchema } from './p1-state';
import { runWorldSchema } from './run-world';
import { speciesSchema } from './species';

/** Random stream key `<phaseId|run>.<subsystem>` (AD-9). */
export const streamKeySchema = z.string().regex(/^(run|p1|p2|p3|p4a)\.[a-z][A-Za-z]*$/);

/** State of the active phase; Story 1.2 extends this union. */
export const phaseStateSchema = z.discriminatedUnion('id', [
  z.object({ id: z.literal('p1'), state: p1StateSchema }),
]);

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
