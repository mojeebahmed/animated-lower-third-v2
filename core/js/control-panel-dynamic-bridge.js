(function () {
  var slots =
    window.ModularControlSlotConfig && Array.isArray(window.ModularControlSlotConfig.slots)
      ? window.ModularControlSlotConfig.slots
      : [];
  var panels = window.ModularPanels || {};
  var controllerRegistry = window.ModularPanelControllers || {};
  var mountedControllers = {};

  function getContainerByIndex(index) {
    return document.getElementById("alt_" + index);
  }

  function getControllerFactory(panelKey) {
    if (typeof controllerRegistry[panelKey] === "function") {
      return controllerRegistry[panelKey];
    }
    if (panels[panelKey] && typeof panels[panelKey].controllerFactory === "function") {
      return panels[panelKey].controllerFactory;
    }
    return null;
  }

  slots.forEach(function (slot, idx) {
    var slotIndex = idx + 1;
    var slotId = slot && slot.id ? slot.id : "slot-" + slotIndex;
    var slotPrefix = "alt-" + slotIndex;
    var slotDomId = "alt_" + slotIndex;
    var panelKey = (slot && (slot.panelKey || slot.componentId)) || "single-person";
    var componentId = (slot && slot.componentId) || panelKey;
    var container = getContainerByIndex(slotIndex);
    var factory;

    if (!container) {
      return;
    }

    // Safety fallback: inject panel HTML if container is still empty.
    if (!container.innerHTML && panels[panelKey] && panels[panelKey].html) {
      container.innerHTML = panels[panelKey].html;
    }

    factory = getControllerFactory(panelKey);
    if (!factory) {
      return;
    }

    try {
      mountedControllers[slotId] = factory({
        slotId: slotId,
        slotIndex: slotIndex,
        slotPrefix: slotPrefix,
        slotDomId: slotDomId,
        panelKey: panelKey,
        componentId: componentId,
        container: container,
        query: function (selector) {
          return container ? container.querySelector(selector) : null;
        },
        queryAll: function (selector) {
          return container ? container.querySelectorAll(selector) : [];
        },
        controlSlots: slots,
        busName: "obs-lower-thirds-modular"
      }) || null;
    } catch (error) {
      // Keep legacy runtime path alive even if a dynamic controller fails.
      console.warn("[control-panel-dynamic-bridge] controller mount failed for", panelKey, error);
    }
  });

  window.ModularControlRuntime = {
    mountedControllers: mountedControllers,
    getContainerBySlotId: function (slotId) {
      var slotsRef =
        window.ModularControlSlotConfig && Array.isArray(window.ModularControlSlotConfig.slots)
          ? window.ModularControlSlotConfig.slots
          : [];
      var index = slotsRef.findIndex(function (slot) {
        return slot && slot.id === slotId;
      });
      return index >= 0 ? getContainerByIndex(index + 1) : null;
    }
  };
})();
