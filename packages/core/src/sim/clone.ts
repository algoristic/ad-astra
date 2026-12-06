/** Deep copy of JSON-only data; the state holds only JSON (convention *Zustand*). */
export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
