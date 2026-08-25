(function () {
  if (!window.ControlPanelRuntimeV4) {
    return;
  }

  window.ControlPanelRuntimeV4.initializeComponent = function (config) {
    if (!config || !config.slotIndex) {
      console.error("ControlPanelRuntimeV4.initializeComponent: missing config.slotIndex");
      return;
    }

    if (
      window.ControlPanelRuntimeV4 &&
      typeof window.ControlPanelRuntimeV4.ensureSharedHandlers === "function"
    ) {
      window.ControlPanelRuntimeV4.ensureSharedHandlers();
    }

    var utils = window.ControlPanelModularUtils || {};
    var slotIndex = config.slotIndex;

    if (typeof config.settingsTooltips === "function") {
      config.settingsTooltips();
    }
    if (typeof config.loadDefaultValues === "function") {
      config.loadDefaultValues();
    }
    if (typeof config.loadData === "function") {
      config.loadData();
    }
    // After data is loaded, refresh memory-slot visual state (stored/active-slot
    // classes) so slots populated by loadData are reflected immediately.
    if (typeof config.refreshMemorySlots === "function") {
      config.refreshMemorySlots();
    }
    if (typeof config.enforceFixedLtTypes === "function") {
      config.enforceFixedLtTypes();
    }

    if (typeof config.setupMemorySlots === "function" && utils.isControllerManagedSlot) {
      if (!utils.isControllerManagedSlot(slotIndex)) {
        config.setupMemorySlots();
      }
    }

    if (typeof config.bindTooltipRefreshTriggers === "function") {
      config.bindTooltipRefreshTriggers();
    }
    if (typeof config.updateCustomFontList === "function") {
      config.updateCustomFontList();
    }
    if (typeof config.refreshData === "function") {
      config.refreshData();
    }
    if (typeof config.checkSwitches === "function") {
      config.checkSwitches();
    }
    if (typeof config.saveData === "function") {
      config.saveData();
    }
    if (typeof config.syncLtTypeUI === "function") {
      config.syncLtTypeUI();
    }

    if (config.eventBusListeners && Array.isArray(config.eventBusListeners)) {
      var bus = utils.getEventBus ? utils.getEventBus("obs-lower-thirds-modular") : {
        on: function () { return function () {}; }
      };
      config.eventBusListeners.forEach(function (listener) {
        if (listener.event && typeof listener.handler === "function") {
          bus.on(listener.event, listener.handler);
        }
      });
    }
  };
})();
