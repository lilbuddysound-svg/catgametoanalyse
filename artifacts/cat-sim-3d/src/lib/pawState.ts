type Listener = (v: boolean) => void;

let _active = false;
const _listeners: Listener[] = [];

export const pawState = {
  get active() { return _active; },
  set active(v: boolean) {
    if (v !== _active) {
      _active = v;
      _listeners.forEach(l => l(v));
    }
  },
  subscribe(fn: Listener) {
    _listeners.push(fn);
    return () => {
      const i = _listeners.indexOf(fn);
      if (i >= 0) _listeners.splice(i, 1);
    };
  },
};
