// Minimal readable/writable store. It follows the Svelte store contract
// (subscribe returns an unsubscribe function and emits the current value
// immediately), plus get() for synchronous reads outside components.
export function writable(value) {
  const listeners = new Set();
  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(value);
      return () => listeners.delete(listener);
    },
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const listener of listeners) listener(value);
    },
    get: () => value,
  };
}
