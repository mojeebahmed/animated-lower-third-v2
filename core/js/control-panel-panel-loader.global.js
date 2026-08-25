(function () {
  function loadPanelScripts(slots) {
    var panels = window.ModularPanels || {};
    var seen = {};
    var toLoad = [];

    slots.forEach(function (slot) {
      var key = slot.panelKey || slot.componentId;
      var panel = panels[key] || panels[slot.componentId] || null;
      var hasDynamicController = !!(panel && typeof panel.controllerFactory === "function");
      var scripts = !hasDynamicController && panel && Array.isArray(panel.panelScripts) ? panel.panelScripts : [];

      scripts.forEach(function (src) {
        if (!src || seen[src]) {
          return;
        }
        seen[src] = true;
        toLoad.push(src);
      });
    });

    toLoad.forEach(function (src) {
      var script = document.createElement("script");
      script.src = src;
      document.body.appendChild(script);
    });
  }

  window.loadModularPanelScripts = loadPanelScripts;
})();
