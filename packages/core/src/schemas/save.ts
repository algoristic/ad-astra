import { z } from 'zod';
import { runStateSchema } from './run-state';

/**
 * Format version of a save (AD-6). A save with another version is discarded, never migrated in the
 * MVP; raise it whenever the run state schema changes incompatibly.
 */
export const SAVE_FORMAT_VERSION = 1;

/** A save (`resumeSave` or `phaseStartSave`): only the format version and the run state. */
export const saveSchema = z.object({
  formatVersion: z.literal(SAVE_FORMAT_VERSION),
  state: runStateSchema,
});
export type Save = z.infer<typeof saveSchema>;
