export function createStateStore(initialState) {
  let state = structuredClone(initialState);
  const listeners = new Set();

  function notify() {
    for (const listener of listeners) {
      listener(state);
    }
  }

  return {
    getState() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
      return () => listeners.delete(listener);
    },
    replace(nextState) {
      state = structuredClone(nextState);
      notify();
    },
    updateSlot(slotId, patch) {
      const nextSlots = state.slots.map((slot) => {
        if (slot.id !== slotId) {
          return slot;
        }
        return {
          ...slot,
          ...patch,
          settings: {
            ...slot.settings,
            ...(patch.settings || {})
          }
        };
      });

      state = {
        ...state,
        slots: nextSlots
      };
      notify();
    }
  };
}
