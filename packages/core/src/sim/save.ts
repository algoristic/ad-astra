import { SAVE_FORMAT_VERSION, saveSchema } from '../schemas/save';
import type { Save } from '../schemas/save';
import { cloneJson } from './clone';
import type { Run } from './run';

/** A save of the run as it is now: a deep copy of the state with the format version (AD-6). */
export function toSave(run: Readonly<Run>): Save {
  return { formatVersion: SAVE_FORMAT_VERSION, state: cloneJson(run.state) };
}

/**
 * Checks a stored value against the save format (AD-6). Another format version, a schema error or
 * anything that is no save gives `null`; it never throws.
 */
export function parseSave(value: unknown): Save | null {
  const parsed = saveSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
