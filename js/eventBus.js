const EventBus = (() => {
  const listeners = {};
  const on  = (e, cb) => { (listeners[e] = listeners[e] || []).push(cb); };
  const off = (e, cb) => { if (listeners[e]) listeners[e] = listeners[e].filter(f => f !== cb); };
  const emit = (e, d) => {
    (listeners[e] || []).forEach(cb => {
      try { cb(d); }
      catch(err) { console.error(`[EventBus] listener error on "${e}":`, err); }
    });
  };
  return { on, off, emit };
})();

if(typeof window!=='undefined') window.EventBus = EventBus;
