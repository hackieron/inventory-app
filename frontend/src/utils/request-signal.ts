/** Tells the tab bar's counts that a request was answered, without a shared store. */
const listeners = new Set<() => void>();

export function requestsChanged() {
  listeners.forEach((listener) => listener());
}

export function onRequestsChanged(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
