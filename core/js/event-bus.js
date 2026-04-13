export function createEventBus(channelName) {
  const handlers = new Map();
  const channel = new BroadcastChannel(channelName);

  channel.onmessage = (event) => {
    const message = event.data;
    if (!message || !message.type) {
      return;
    }
    emitLocal(message.type, message.payload);
  };

  function emitLocal(type, payload) {
    const callbacks = handlers.get(type);
    if (!callbacks) {
      return;
    }

    for (const cb of callbacks) {
      cb(payload);
    }
  }

  return {
    on(type, callback) {
      if (!handlers.has(type)) {
        handlers.set(type, new Set());
      }
      handlers.get(type).add(callback);
      return () => handlers.get(type).delete(callback);
    },
    emit(type, payload) {
      emitLocal(type, payload);
      channel.postMessage({ type, payload });
    }
  };
}
