type Listener = (event: string, data: string) => void;

const globalStore = globalThis as unknown as {
  __soninkaraListeners?: Map<string, Set<Listener>>;
};

function getListeners(): Map<string, Set<Listener>> {
  if (!globalStore.__soninkaraListeners) {
    globalStore.__soninkaraListeners = new Map();
  }
  return globalStore.__soninkaraListeners;
}

export function subscribe(userId: string, listener: Listener): () => void {
  const listeners = getListeners();
  let set = listeners.get(userId);
  if (!set) {
    set = new Set();
    listeners.set(userId, set);
  }
  set.add(listener);

  return () => {
    const current = listeners.get(userId);
    if (!current) return;
    current.delete(listener);
    if (current.size === 0) {
      listeners.delete(userId);
    }
  };
}

export function publish(userId: string, event: string, data: unknown): void {
  const listeners = getListeners();
  const set = listeners.get(userId);
  if (!set) return;

  const payload = JSON.stringify(data);
  for (const listener of set) {
    try {
      listener(event, payload);
    } catch {
      // Ignore individual listener failures
    }
  }
}
