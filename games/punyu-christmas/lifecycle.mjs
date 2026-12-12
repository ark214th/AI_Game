// All coordinates below are CSS pixels. The canvas has its own logical resolution.
export function measure(viewWidth, viewHeight, safe, width, height) {
  const w = Math.max(1, viewWidth - safe.left - safe.right);
  const h = Math.max(1, viewHeight - safe.top - safe.bottom);
  const zoom = Math.min(w / width, h / height);
  return {
    portrait: viewHeight > viewWidth,
    width: width * zoom,
    height: height * zoom,
    left: safe.left + (w - width * zoom) / 2,
    top: safe.top + (h - height * zoom) / 2
  };
}

export function atEdge(x, width) {
  return x <= 24 || x >= width - 24;
}

function canBlockTouch(event) {
  return event.cancelable && !event.target.closest?.('a,button,input,textarea,select,[contenteditable]');
}

export function preventGameScroll(event) {
  if (canBlockTouch(event)) event.preventDefault();
}

export function protectEdges(event, width) {
  if (!canBlockTouch(event)) return;
  for (const touch of Array.from(event.changedTouches)) {
    if (atEdge(touch.clientX, width)) {
      event.preventDefault();
      return;
    }
  }
}

// Keep track of scheduled notes too. Suspending the context alone freezes the
// audio clock, allowing old effects to play on the first tap after returning.
export function soundBus(createContext) {
  let context, enabled = false;
  const notes = new Map();
  function drop(source) {
    const gain = notes.get(source);
    if (!gain) return;
    notes.delete(source);
    source.onended = null;
    source.disconnect();
    gain.disconnect();
  }
  function stop() {
    if (!enabled) return;
    enabled = false;
    for (const source of notes.keys()) {
      drop(source);
      try { source.stop(0); } catch { /* already ended */ }
    }
    if (context && context.state !== 'closed') context.suspend().catch(() => {});
  }
  function start() {
    try {
      if (!context || context.state === 'closed') context = createContext();
      const waking = !enabled;
      enabled = true;
      // A rapid return can precede the suspend() promise settling.
      if (waking || context.state !== 'running') context.resume().catch(() => {});
    } catch { /* Play silently if Web Audio is unavailable. */ }
  }
  function note(source, gain, startTime, endTime) {
    if (!enabled) return;
    notes.set(source, gain);
    source.onended = () => drop(source);
    source.connect(gain);
    gain.connect(context.destination);
    source.start(startTime);
    source.stop(endTime);
  }
  return { start, stop, note, get active() { return enabled ? context : null; } };
}
