const target = new EventTarget();

export function on(event, handler) {
  const listener = (e) => handler(e.detail);
  target.addEventListener(event, listener);
  return () => target.removeEventListener(event, listener);
}

export function emit(event, detail) {
  target.dispatchEvent(new CustomEvent(event, { detail }));
}
