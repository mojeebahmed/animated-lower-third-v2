(function () {
  function getManifestComponents() {
    var manifest = window.ModularPluginManifest || {};
    if (!Array.isArray(manifest.components) || !manifest.components.length) {
      return [];
    }
    return manifest.components.filter(function (id) {
      return typeof id === "string" && id;
    });
  }

  function getDefaultSlots() {
    var components = getManifestComponents();
    var first = components[0] || "single-person";
    var second = components[1] || first;

    return [
      { id: "slot-1", componentId: first, panelKey: first },
      { id: "slot-2", componentId: second, panelKey: second }
    ];
  }

  function getDemoSlotsThree() {
    var base = getDefaultSlots();
    var first = base[0] && base[0].componentId ? base[0].componentId : "single-person";
    var second = base[1] && base[1].componentId ? base[1].componentId : first;

    return [
      { id: "slot-1", componentId: first, panelKey: first },
      { id: "slot-2", componentId: second, panelKey: second },
      { id: "slot-3", componentId: first, panelKey: first }
    ];
  }

  function toNormalizedSlot(slot, index) {
    var componentId = slot.componentId || "single-person";
    return {
      id: slot.id || ("slot-" + (index + 1)),
      componentId: componentId,
      panelKey: slot.panelKey || componentId
    };
  }

  function buildControlSlots(demoSlots) {
    var explicitControlSlots =
      window.ModularControlSlotConfig && Array.isArray(window.ModularControlSlotConfig.slots)
        ? window.ModularControlSlotConfig.slots
        : [];
    var rendererSlots =
      window.ModularSlotConfig && Array.isArray(window.ModularSlotConfig.slots)
        ? window.ModularSlotConfig.slots
        : [];
    var defaults = getDefaultSlots();
    var source = explicitControlSlots.length
      ? explicitControlSlots
      : (rendererSlots.length ? rendererSlots : defaults);
    var slots = source.map(toNormalizedSlot);
    var defaultsByIndex = getDefaultSlots();

    while (slots.length < 2) {
      slots.push(toNormalizedSlot(defaultsByIndex[slots.length] || defaultsByIndex[0], slots.length));
    }

    while (demoSlots > 0 && slots.length < demoSlots) {
      var fallback = defaultsByIndex[0] || { componentId: "single-person", panelKey: "single-person" };
      slots.push(toNormalizedSlot(fallback, slots.length));
    }

    return slots;
  }

  function resolveModularControlContainer(componentId, fallbackId, options) {
    var sortableRef = document.getElementById("sortable");
    var explicitTargets = window.ModularControlPanelTargets || {};
    var slots = window.ModularControlSlotConfig && Array.isArray(window.ModularControlSlotConfig.slots)
      ? window.ModularControlSlotConfig.slots
      : [];
    var opts = options || {};
    var panelKey = opts.panelKey || componentId;
    var slotId = opts.slotId || null;
    var i;
    var byMeta;
    var byTarget;
    var targetId;

    if (slotId && explicitTargets.bySlotId && explicitTargets.bySlotId[slotId]) {
      targetId = explicitTargets.bySlotId[slotId];
      byTarget = document.getElementById(targetId);
      if (byTarget) {
        return byTarget;
      }
    }

    if (panelKey && explicitTargets.byPanelKey && explicitTargets.byPanelKey[panelKey]) {
      targetId = explicitTargets.byPanelKey[panelKey];
      byTarget = document.getElementById(targetId);
      if (byTarget) {
        return byTarget;
      }
    }

    if (componentId && explicitTargets.byComponentId && explicitTargets.byComponentId[componentId]) {
      targetId = explicitTargets.byComponentId[componentId];
      byTarget = document.getElementById(targetId);
      if (byTarget) {
        return byTarget;
      }
    }

    if (slotId) {
      byMeta = sortableRef ? sortableRef.querySelector('.sortees[data-slot-id="' + slotId + '"]') : null;
      if (byMeta) {
        return byMeta;
      }
    }

    for (i = 0; i < slots.length; i++) {
      if ((slots[i] && slots[i].panelKey) === panelKey || (slots[i] && slots[i].componentId) === componentId) {
        byMeta = document.getElementById("alt_" + (i + 1));
        if (byMeta) {
          return byMeta;
        }
      }
    }

    if (sortableRef) {
      byMeta = sortableRef.querySelector('.sortees[data-panel-key="' + panelKey + '"]');
      if (byMeta) {
        return byMeta;
      }
      byMeta = sortableRef.querySelector('.sortees[data-component-id="' + componentId + '"]');
      if (byMeta) {
        return byMeta;
      }
    }

    return document.getElementById(fallbackId);
  }

  function remapPanelHtmlForSlot(panelConfig, html, slotIndex) {
    var sourceIndex = panelConfig && Number(panelConfig.baseSlotIndex) ? Number(panelConfig.baseSlotIndex) : slotIndex;
    var mapped = html || "";

    mapped = mapped.replace(new RegExp("alt-" + sourceIndex, "g"), "alt-" + slotIndex);
    mapped = mapped.replace(new RegExp("alt_" + sourceIndex, "g"), "alt_" + slotIndex);
    mapped = mapped.replace(new RegExp("lower-thirds-switch" + sourceIndex, "g"), "lower-thirds-switch" + slotIndex);
    mapped = mapped.replace(new RegExp("Lower Third " + sourceIndex, "g"), "Lower Third " + slotIndex);
    mapped = mapped.replace(new RegExp("LT" + sourceIndex + " Times", "g"), "LT" + slotIndex + " Times");

    return mapped;
  }

  function ensurePanelAssets(panels, slots) {
    var seen = {};

    slots.forEach(function (slot) {
      var key = slot.panelKey || slot.componentId;
      var panel = panels[key] || panels[slot.componentId] || null;
      var cssPaths = panel && Array.isArray(panel.cssPaths) ? panel.cssPaths : [];

      cssPaths.forEach(function (href) {
        if (!href || seen[href]) {
          return;
        }

        seen[href] = true;
        if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) {
          return;
        }

        var link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      });
    });
  }

  function renderSlotContainers(slots) {
    var sortable = document.getElementById("sortable");
    var i;

    if (!sortable) {
      return false;
    }

    sortable.innerHTML = "";
    for (i = 0; i < slots.length; i++) {
      var slotConfig = slots[i];
      var slotEl = document.createElement("div");

      slotEl.className = "sortees";
      slotEl.id = "alt_" + (i + 1);
      slotEl.setAttribute("data-slot-id", slotConfig.id);
      slotEl.setAttribute("data-component-id", slotConfig.componentId);
      slotEl.setAttribute("data-panel-key", slotConfig.panelKey || slotConfig.componentId);
      sortable.appendChild(slotEl);
    }

    return true;
  }

  function renderPanels(slots) {
    var panels = window.ModularPanels || {};
    var targets = {
      byComponentId: {},
      byPanelKey: {},
      bySlotId: {}
    };
    var i;

    ensurePanelAssets(panels, slots);

    for (i = 0; i < slots.length; i++) {
      var slot = slots[i] || {};
      var componentId = slot.componentId;
      var panelKey = slot.panelKey || componentId;
      var panelConfig = panelKey && panels[panelKey] ? panels[panelKey] : null;
      var panel = panelConfig && panelConfig.html ? panelConfig.html : null;
      var container;
      var panelHtml;

      if (!panel && componentId && panels[componentId] && panels[componentId].html) {
        panelConfig = panels[componentId];
        panel = panelConfig.html;
      }

      if (!componentId || !panel) {
        continue;
      }

      container = document.getElementById("alt_" + (i + 1));
      if (!container) {
        continue;
      }

      panelHtml = remapPanelHtmlForSlot(panelConfig || {}, panel, i + 1);
      container.innerHTML = panelHtml;

      if (!targets.byComponentId[componentId]) {
        targets.byComponentId[componentId] = container.id;
      }
      if (!targets.byPanelKey[panelKey]) {
        targets.byPanelKey[panelKey] = container.id;
      }
      targets.bySlotId[slot.id] = container.id;
    }

    window.ModularControlPanelTargets = targets;

    if (window.jscolor && typeof window.jscolor.install === "function") {
      window.jscolor.install();
    }
  }

  function keepPreviewInSync(demoSlots, params) {
    var iframe;
    var disableEmbeddedPreview;
    var nextSrc;

    iframe = document.getElementById("myiframe");
    if (!iframe) {
      return;
    }

    disableEmbeddedPreview = !!params && (
      params.get("automation") === "1" ||
      params.get("noPreview") === "1"
    );

    if (disableEmbeddedPreview) {
      if (iframe.getAttribute("src") !== "about:blank") {
        iframe.setAttribute("src", "about:blank");
      }
      return;
    }

    nextSrc = "./browser-source-modular.html?mode=preview";
    if (demoSlots > 0) {
      nextSrc += "&demoSlots=" + demoSlots;
    }

    // Avoid redundant iframe reloads that destabilize automation.
    if (iframe.getAttribute("src") !== nextSrc) {
      iframe.setAttribute("src", nextSrc);
    }
  }

  function ensurePanelScriptsLoaded(slots, retriesLeft) {
    if (window.loadModularPanelScripts && typeof window.loadModularPanelScripts === "function") {
      window.loadModularPanelScripts(slots);
      return;
    }

    if (retriesLeft <= 0) {
      return;
    }

    window.setTimeout(function () {
      ensurePanelScriptsLoaded(slots, retriesLeft - 1);
    }, 25);
  }

  function initControlPanelComposition() {
    var params = new URLSearchParams(window.location.search || "");
    var demoSlots = Number(params.get("demoSlots") || 0);
    var slots;

    if (demoSlots === 3 && (!window.ModularSlotConfig || !Array.isArray(window.ModularSlotConfig.slots))) {
      window.ModularSlotConfig = { slots: getDemoSlotsThree() };
    }

    slots = buildControlSlots(demoSlots);
    window.ModularControlSlotConfig = { slots: slots };
    window.resolveModularControlContainer = resolveModularControlContainer;

    if (!renderSlotContainers(slots)) {
      return;
    }

    renderPanels(slots);
    keepPreviewInSync(demoSlots, params);

    ensurePanelScriptsLoaded(slots, 40);
  }

  window.initializeModularControlPanelComposition = initControlPanelComposition;
  initControlPanelComposition();
})();
