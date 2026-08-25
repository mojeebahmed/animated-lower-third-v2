(function () {
  function startBootstrap() {
  var runtime = window.ModularRuntime;
  var registry = runtime.createPluginRegistry();
  var bus = runtime.createEventBus("obs-lower-thirds-modular");

  function buildDefaultSlots() {
    // Slot list can be overridden via window.ModularSlotConfig.slots.
    // Keeping a fallback preserves current two-slot behavior.
    var configured = window.ModularSlotConfig && Array.isArray(window.ModularSlotConfig.slots)
      ? window.ModularSlotConfig.slots
      : null;
    var fallback = [
      {
        id: "slot-1",
        componentId: "single-person",
        styleId: "original-style-1",
        settings: {
          name: "Jane Doe",
          info: "Creative Director",
          logo: "../logos/logo_1.png",
          visible: false
        },
        styleSettings: {}
      },
      {
        id: "slot-2",
        componentId: "single-person",
        styleId: "original-style-1",
        settings: {
          name: "",
          info: "",
          logo: "../logos/logo_2.png",
          visible: false
        },
        styleSettings: {}
      }
    ];

    return (configured && configured.length ? configured : fallback).map(function (slot, index) {
      return {
        id: slot.id || ("slot-" + (index + 1)),
        componentId: slot.componentId || "single-person",
        styleId: slot.styleId || "original-style-1",
        settings: slot.settings || {},
        styleSettings: slot.styleSettings || {}
      };
    });
  }

  var initialState = {
    slots: buildDefaultSlots()
  };

  var store = runtime.createStateStore(initialState);
  var root = document.getElementById("slots-root");
  var host = runtime.createRendererHost(root, registry);

  var slotRuntime = {};

  function disposeSlotRuntime(rt) {
    if (!rt) {
      return;
    }
    clearTimeout(rt.activeTimeout);
    clearTimeout(rt.inactiveTimeout);
    clearTimeout(rt.hideTimeout);
  }

  function reconcileSlotRuntime(state) {
    var nextSlots = state && Array.isArray(state.slots) ? state.slots : [];
    var nextIds = {};

    nextSlots.forEach(function (slot, index) {
      nextIds[slot.id] = true;
      if (!slotRuntime[slot.id]) {
        slotRuntime[slot.id] = createSlotRuntime(slot.id, index + 1);
      }
    });

    Object.keys(slotRuntime).forEach(function (slotId) {
      if (!nextIds[slotId]) {
        disposeSlotRuntime(slotRuntime[slotId]);
        delete slotRuntime[slotId];
      }
    });
  }

  function ensureSlotRuntime(slotId) {
    var state;
    var index;

    if (slotRuntime[slotId]) {
      return slotRuntime[slotId];
    }

    state = store.getState();
    index = state.slots.findIndex(function (slot) {
      return slot.id === slotId;
    });

    slotRuntime[slotId] = createSlotRuntime(slotId, index >= 0 ? index + 1 : (Object.keys(slotRuntime).length + 1));
    applyStyleVariablesForSlot({}, slotId);
    return slotRuntime[slotId];
  }

  reconcileSlotRuntime(store.getState());

  function createSlotRuntime(slotId, index) {
    return {
      slotId: slotId,
      index: index,
      keyPrefix: "alt_" + index,
      cssPrefix: "--alt-" + index + "-",
      canIn: false,
      activeIsOn: false,
      inactiveIsOn: false,
      activeCounter: 0,
      inactiveCounter: 0,
      activeTimeout: null,
      inactiveTimeout: null,
      hideTimeout: null
    };
  }

  var helpers = window.BrowserBootstrapHelpers || {};

  function getUrlParameter(sParam) {
    if (typeof helpers.getUrlParameter === "function") {
      return helpers.getUrlParameter(sParam);
    }
    return undefined;
  }

  function getSetting(styleSettings, keyPrefix, suffix, fallback) {
    if (typeof helpers.getSetting === "function") {
      return helpers.getSetting(styleSettings, keyPrefix, suffix, fallback);
    }
    var key = keyPrefix + "_" + suffix;
    if (styleSettings && styleSettings[key] !== undefined) {
      return styleSettings[key];
    }
    return fallback;
  }

  function getAnimationDurationMs(styleSettings, keyPrefix) {
    if (typeof helpers.getAnimationDurationMs === "function") {
      return helpers.getAnimationDurationMs(styleSettings, keyPrefix);
    }
    var value = getSetting(styleSettings, keyPrefix, "animation_time", 4);
    var seconds = Number(value);
    if (!isFinite(seconds) || seconds <= 0) {
      seconds = 4;
    }
    return seconds * 1000;
  }

  function getStyleId(styleValue) {
    if (typeof helpers.getStyleId === "function") {
      return helpers.getStyleId(styleValue);
    }
    if (String(styleValue) === "2") {
      return "original-style-2";
    }
    if (String(styleValue) === "3") {
      return "original-style-3";
    }
    return "original-style-1";
  }

  function setCssVar(name, value) {
    if (typeof helpers.setCssVar === "function") {
      helpers.setCssVar(name, value);
      return;
    }
    document.documentElement.style.setProperty(name, value);
  }

  var mode = getUrlParameter("mode");
  if (mode === "preview") {
    document.body.classList.add("preview");
    }

  function getSlotElement(slotId) {
    var slotContainer = root.querySelector('[data-slot-id="' + slotId + '"]');
    return slotContainer ? slotContainer.firstElementChild : null;
  }

  function getSlotConfig(slotId) {
    var state = store.getState();
    var i;
    for (i = 0; i < state.slots.length; i++) {
      if (state.slots[i].id === slotId) {
        return state.slots[i];
      }
    }
    return null;
  }

  function emitSlotStatus(slotId) {
    var rt = ensureSlotRuntime(slotId);
    if (!rt) {
      return;
    }

    bus.emit("slot/status", {
      slotId: slotId,
      activeCounter: rt.activeCounter,
      inactiveCounter: rt.inactiveCounter,
      activeIsOn: rt.activeIsOn,
      inactiveIsOn: rt.inactiveIsOn,
      canIn: rt.canIn
    });
  }

  function animationIn(slotId) {
    var rt = ensureSlotRuntime(slotId);
    var el = getSlotElement(slotId);
    if (!rt || !el) {
      return;
    }

    clearTimeout(rt.hideTimeout);
    rt.hideTimeout = null;
    el.classList.remove("hide-anim");
    el.classList.remove("animation-out");
    void el.offsetWidth;
    el.classList.add("animation-in");
  }

  function animationOut(slotId, hideAfterOut) {
    var rt = ensureSlotRuntime(slotId);
    var slotConfig = getSlotConfig(slotId);
    var styleSettings = slotConfig ? slotConfig.styleSettings || {} : {};
    var el = getSlotElement(slotId);

    if (!rt || !el) {
      return;
    }

    el.classList.remove("animation-in");
    void el.offsetWidth;
    el.classList.add("animation-out");

    clearTimeout(rt.hideTimeout);
    rt.hideTimeout = null;

    if (hideAfterOut) {
      rt.hideTimeout = setTimeout(function () {
        var current = getSlotElement(slotId);
        if (current && !rt.canIn) {
          current.classList.add("hide-anim");
        }
      }, getAnimationDurationMs(styleSettings, rt.keyPrefix));
    }
  }

  function activeCount(slotId, activeTime) {
    var rt = ensureSlotRuntime(slotId);
    if (!rt) {
      return;
    }

    if (rt.activeCounter <= activeTime) {
      rt.activeCounter = rt.activeCounter + 1;
      emitSlotStatus(slotId);
      rt.activeTimeout = setTimeout(function () {
        activeCount(slotId, activeTime);
      }, 1000);
    } else {
      stopTimeCount(slotId, false);
      startInactiveCount(slotId);
    }
  }

  function inactiveCount(slotId, inactiveTime, oneshot) {
    var rt = ensureSlotRuntime(slotId);
    if (!rt) {
      return;
    }

    if (rt.inactiveCounter <= inactiveTime) {
      rt.inactiveCounter = rt.inactiveCounter + 1;
      emitSlotStatus(slotId);
      rt.inactiveTimeout = setTimeout(function () {
        inactiveCount(slotId, inactiveTime, oneshot);
      }, 1000);
    } else {
      startActiveCount(slotId);
      rt.inactiveCounter = 0;
      clearTimeout(rt.inactiveTimeout);
      rt.inactiveIsOn = false;
      emitSlotStatus(slotId);
    }
  }

  function startActiveCount(slotId) {
    var rt = ensureSlotRuntime(slotId);
    var slotConfig = getSlotConfig(slotId);
    var styleSettings = slotConfig ? slotConfig.styleSettings || {} : {};
    var activeTime;
    var lockActive;

    if (!rt || rt.activeIsOn) {
      return;
    }

    rt.activeIsOn = true;
    activeTime = getSetting(styleSettings, rt.keyPrefix, "active_time", 25);
    lockActive = getSetting(styleSettings, rt.keyPrefix, "lock_active", false);
    if (lockActive === true || lockActive === "true") {
      activeTime = Infinity;
    }
    activeTime = (activeTime === "Infinity" || activeTime === Infinity) ? Infinity : Number(activeTime);

    activeCount(slotId, activeTime);
    animationIn(slotId);
    emitSlotStatus(slotId);
  }

  function startInactiveCount(slotId) {
    var rt = ensureSlotRuntime(slotId);
    var slotConfig = getSlotConfig(slotId);
    var styleSettings = slotConfig ? slotConfig.styleSettings || {} : {};
    var inactiveTime;
    var oneshot;

    if (!rt || rt.inactiveIsOn) {
      return;
    }

    rt.inactiveIsOn = true;
    inactiveTime = getSetting(styleSettings, rt.keyPrefix, "inactive_time", 420);
    oneshot = getSetting(styleSettings, rt.keyPrefix, "oneshot", false);
    oneshot = oneshot === true || oneshot === "true";

    if (!oneshot) {
      inactiveCount(slotId, inactiveTime, oneshot);
    }
    animationOut(slotId, false);
    emitSlotStatus(slotId);
  }

  function stopTimeCount(slotId, hideAfterOut) {
    var rt = ensureSlotRuntime(slotId);
    if (!rt) {
      return;
    }

    rt.activeCounter = 0;
    rt.inactiveCounter = 0;
    rt.activeIsOn = false;
    rt.inactiveIsOn = false;
    clearTimeout(rt.activeTimeout);
    clearTimeout(rt.inactiveTimeout);
    animationOut(slotId, !!hideAfterOut);
    emitSlotStatus(slotId);
  }

  // Returns the slot frame element (the [data-slot-id] container).
  function getSlotFrame(slotId) {
    return root.querySelector('[data-slot-id="' + slotId + '"]');
  }

  function applyStyleVariablesForSlot(styleSettings, slotId) {
    var rt = ensureSlotRuntime(slotId);
    var keyPrefix;
    var cssPrefix;
    var slotFrame;
    var shadowAmount;
    var borderThickness;
    var bgOn;
    var borderOn;

    if (!rt || !styleSettings) {
      return;
    }

    keyPrefix = rt.keyPrefix;
    cssPrefix = rt.cssPrefix;
    slotFrame = getSlotFrame(slotId);

    function v(suffix, fallback) {
      return getSetting(styleSettings, keyPrefix, suffix, fallback);
    }

    // Write --slot-* on the slot frame element (slot-scoped, generic name used by style CSS).
    // Also write --alt-N-* on :root for backward compatibility with style plugins not yet updated.
    function setVar(suffix, value) {
      if (slotFrame) {
        slotFrame.style.setProperty("--slot-" + suffix, value);
      }
      setCssVar(cssPrefix + suffix, value);
    }

    setVar("animation-time", v("animation_time", 4) + "s");
    setVar("size", v("size", 24) + "px");
    setVar("margin-h", v("margin_h", 4) + "rem");
    setVar("margin-v", v("margin_v", 4) + "rem");
    setVar("line-spacing", (Number(v("line_spacing", 0)) * 0.1) + "em");
    setVar("name-size", v("name_size", 1.9) + "em");
    setVar("info-size", v("info_size", 1.1) + "em");
    setVar("name-transform", v("name_transform", "uppercase"));
    setVar("info-transform", v("info_transform", "normal"));
    setVar("name-weight", v("name_weight", "bold"));
    setVar("info-weight", v("info_weight", "lighter"));
    setVar("name-color", v("name_color", "#F2F2F2"));
    setVar("info-color", v("info_color", "#8A8A8A"));
    setVar("style-color-1", v("style_color_1", "#D54141"));
    setVar("style-color-2", v("style_color_2", "#222222"));
    setVar("style-color-3", v("style_color_3", "#D54141"));
    setVar("style-color-4", v("style_color_4", "#222222"));
    setVar("font", v("font", "'Open Sans', sans-serif"));
    setVar("logo-size", v("logo_size", 3.5) + "em");
    setVar("corners", v("corners", 0) + "em");

    borderOn = v("border_switch", "false");
    borderThickness = Number(v("border_thickness_amount", 0));
    if (borderOn === false || borderOn === "false") {
      borderThickness = 0;
      setVar("style-color-3", "none");
      setVar("style-color-4", "none");
    }
    setVar("border_thickness_amount", (borderThickness * 0.1) + "rem");

    shadowAmount = Number(v("shadow_amount", 0.5));
    if (v("shadows", "false") === "true" || v("shadows", false) === true) {
      setVar("shadows", "0.1rem 0.1rem 0.2rem rgba(0,0,0," + shadowAmount + ")");
      if (v("background_switch", "true") === "true") {
        setVar("shadows-graph", "0.1rem 0.1rem 0.2rem rgba(0,0,0," + shadowAmount + ")");
      } else {
        setVar("shadows-graph", "none");
      }
    } else {
      setVar("shadows", "none");
      setVar("shadows-graph", "none");
    }

    bgOn = v("background_switch", "true");
    if (bgOn === false || bgOn === "false") {
      setVar("style-color-1", "none");
      setVar("style-color-2", "none");
      setVar("background", "0");
    } else {
      setVar("background", "1");
    }
  }

  store.subscribe(function (state) {
    reconcileSlotRuntime(state);
    host.render(state);
  });

  bus.on("state/replace", function (payload) {
    store.replace(payload);
    reconcileSlotRuntime(store.getState());
  });

  // Named handler so it can be called from both the BroadcastChannel bus
  // AND the localStorage relay (which covers cross-context / cross-process
  // scenarios such as OBS browser sources vs. custom browser docks).
  var _lastRelayTs = {};
  function handleSlotUpdate(event) {
    var slotId;
    var rt;
    var patch;
    var styleSettings;
    var currentSlot;
    var previousStyleId;
    var componentId;
    var name;
    var info;
    var rightName;
    var rightInfo;
    var hasLeft;
    var hasRight;
    var switchState;
    var shouldShow;
    var styleChanged;
    var el;

    if (!event || !event.slotId || !event.patch) {
      return;
    }

    slotId = event.slotId;
    rt = ensureSlotRuntime(slotId);
    if (!rt) {
      return;
    }

    patch = event.patch;
    styleSettings = patch.styleSettings || {};
    currentSlot = getSlotConfig(slotId) || {};
    previousStyleId = currentSlot.styleId;

    if (styleSettings[rt.keyPrefix + "_align"]) {
      patch.settings = patch.settings || {};
      patch.settings.align = styleSettings[rt.keyPrefix + "_align"];
    }

    componentId = patch.componentId || currentSlot.componentId || "single-person";
    name =
      getSetting(styleSettings, rt.keyPrefix, "name", undefined) ||
      (patch.settings && patch.settings.name) ||
      (patch.settings && patch.settings.leftName) ||
      (currentSlot.settings && (currentSlot.settings.name || currentSlot.settings.leftName)) ||
      "";
    info =
      getSetting(styleSettings, rt.keyPrefix, "info", undefined) ||
      (patch.settings && patch.settings.info) ||
      (patch.settings && patch.settings.leftInfo) ||
      (currentSlot.settings && (currentSlot.settings.info || currentSlot.settings.leftInfo)) ||
      "";

    rightName =
      (patch.settings && patch.settings.rightName) ||
      (currentSlot.settings && currentSlot.settings.rightName) ||
      getSetting(styleSettings, rt.keyPrefix, "right_name", "") ||
      "";
    rightInfo =
      (patch.settings && patch.settings.rightInfo) ||
      (currentSlot.settings && currentSlot.settings.rightInfo) ||
      getSetting(styleSettings, rt.keyPrefix, "right_info", "") ||
      "";

    hasLeft = name.length > 0 && info.length > 0;
    hasRight = rightName.length > 0 && rightInfo.length > 0;
    switchState = getSetting(styleSettings, rt.keyPrefix, "switch", undefined);
    if (switchState === undefined) {
      switchState = (patch.settings && patch.settings.visible === false) ? "false" : "true";
    }

    shouldShow = switchState === "true" && (hasLeft || (componentId === "two-person" && hasRight));

    if (mode === "preview") {
      styleSettings[rt.keyPrefix + "_active_time"] = Infinity;
    }

    store.updateSlot(slotId, patch);
    applyStyleVariablesForSlot(styleSettings, slotId);

    styleChanged = !!patch.styleId && patch.styleId !== previousStyleId;
    if (shouldShow) {
      if (!rt.canIn) {
        rt.canIn = true;
        startActiveCount(slotId);
      } else {
        el = getSlotElement(slotId);
        if (el) {
          el.classList.remove("hide-anim");
          if (styleChanged) {
            // Use rAF to guarantee the browser commits the class removal before
            // re-adding animation-in, reliably restarting the keyframe animation.
            el.classList.remove("animation-out");
            el.classList.remove("animation-in");
            (function (target) {
              requestAnimationFrame(function () {
                target.classList.add("animation-in");
              });
            }(el));
          }
        }
      }
    } else {
      rt.canIn = false;
      stopTimeCount(slotId, true);
    }
    emitSlotStatus(slotId);
  }

  bus.on("slot/update", function (event) {
    // Record the current relay timestamp (if any) so the localStorage relay
    // deduplication can skip if BroadcastChannel already delivered this update.
    if (event && event.slotId) {
      try {
        var relayRaw = localStorage.getItem("lt_su_" + event.slotId);
        if (relayRaw) {
          var sep = relayRaw.lastIndexOf("|");
          if (sep >= 0) {
            _lastRelayTs[event.slotId] = Number(relayRaw.substring(sep + 1));
          }
        }
      } catch (_) {}
    }
    handleSlotUpdate(event);
  });

  // localStorage relay: fallback for when BroadcastChannel cannot reach the
  // browser source (e.g. different browser contexts, cross-process OBS setup).
  // The control panel writes `lt_su_<slotId>` to localStorage; `storage` events
  // fire in all same-origin pages that did NOT make the write.
  function consumeRelayValue(relayKey, relayValue) {
    if (!relayKey || relayKey.indexOf("lt_su_") !== 0 || !relayValue) {
      return;
    }
    try {
      var sep = relayValue.lastIndexOf("|");
      var ts = sep >= 0 ? Number(relayValue.substring(sep + 1)) : 0;
      var jsonStr = sep >= 0 ? relayValue.substring(0, sep) : relayValue;
      var slotKey = relayKey.substring("lt_su_".length);

      // Deduplicate: skip if this exact timestamp was already processed.
      if (_lastRelayTs[slotKey] === ts) {
        return;
      }
      _lastRelayTs[slotKey] = ts;
      handleSlotUpdate(JSON.parse(jsonStr));
    } catch (_) {
      // Silently ignore malformed relay payloads.
    }
  }

  window.addEventListener("storage", function (e) {
    consumeRelayValue(e && e.key, e && e.newValue);
  });

  // Some host environments do not reliably deliver `storage` events across
  // processes. Polling relay keys ensures updates still arrive.
  setInterval(function () {
    var slots = (store.getState() && store.getState().slots) || [];
    var seen = {};
    var i;
    var slotId;
    var relayKey;
    var relayRaw;

    for (i = 0; i < slots.length; i++) {
      slotId = slots[i] && slots[i].id;
      if (!slotId || seen[slotId]) {
        continue;
      }
      seen[slotId] = true;
      relayKey = "lt_su_" + slotId;
      relayRaw = localStorage.getItem(relayKey);
      if (relayRaw) {
        consumeRelayValue(relayKey, relayRaw);
      }
    }
  }, 200);

  // Ensure initial slot style mappings are available before first render animation.
  store.getState().slots.forEach(function (slot) {
    applyStyleVariablesForSlot({}, slot.id);
  });

  // ── Custom fonts ────────────────────────────────────────────────────────
  // The control panel's "Custom Font" section (Show More > Customs) lets an
  // operator paste an @import/@font-face rule and pick it in a slot's font
  // dropdown. That rule has to actually be injected into this document's
  // <head> for the font to render — the dropdown alone only ever supplies a
  // font-family *name* via the --slot-font CSS variable. Previously nothing
  // read/injected the saved font CSS here, so custom fonts silently fell
  // back to the system font.
  //
  // Font data is written directly to localStorage by the control panel
  // (globals.customFonts / globals.fontNameAdded.N / globals.fontUrlAdded.N)
  // the moment "Add" is clicked — no BroadcastChannel event needed. Since a
  // `storage` event fires in every *other* same-origin document (not the one
  // that made the write), listening for it here is enough to pick up fonts
  // added after this page has already loaded; polling is a fallback for
  // hosts that don't deliver `storage` reliably across processes.
  var _injectedFontKeys = {};

  function injectFontCss(name, rawCss) {
    var css = String(rawCss || "")
      .replace(/^\s*<style>\s*/i, "")
      .replace(/\s*<\/style>\s*$/i, "");
    var styleEl;
    if (!css) {
      return;
    }
    styleEl = document.createElement("style");
    styleEl.setAttribute("data-custom-font", name || "");
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  function syncCustomFonts() {
    var storageUtils = window.ControlPanelStorageUtils;
    var readGlobal = storageUtils && storageUtils.storageReadGlobalKey;
    var count;
    var i;
    var name;
    var css;

    if (typeof readGlobal !== "function") {
      return;
    }

    count = Number(readGlobal("customFonts")) || 0;
    for (i = 1; i <= count; i++) {
      name = readGlobal("font-name-added-" + i);
      css = readGlobal("font-url-added-" + i);
      if (!name || !css || _injectedFontKeys[i] === css) {
        continue;
      }
      _injectedFontKeys[i] = css;
      injectFontCss(name, css);
    }
  }

  syncCustomFonts();

  window.addEventListener("storage", function (e) {
    var key = e && e.key;
    if (!key) {
      return;
    }
    if (key === "globals.customFonts" || key === "customFonts" ||
        key.indexOf("globals.fontNameAdded.") === 0 || key.indexOf("globals.fontUrlAdded.") === 0 ||
        key.indexOf("font-name-added-") === 0 || key.indexOf("font-url-added-") === 0) {
      syncCustomFonts();
    }
  });

  // Some host environments do not reliably deliver `storage` events across
  // processes (mirrors the slot-update relay polling below).
  setInterval(syncCustomFonts, 1000);

  // ── Content Library (CONTENT-LIBRARY-PLAN.md, phase 2) ────────────────────
  // Resolution only, for now: the library is kept in sync here so a later
  // phase can have a slot reference a library entryId and resolve it to
  // {name, info} at render time. Nothing calls resolveLibraryEntry() from the
  // actual render path yet — no LT slot references entries until phase 3/4 —
  // so this has no user-visible effect today. It's built and tested in
  // isolation first to de-risk the sync/resolve logic before phase 3 wires
  // slot pickers into it.
  //
  // The control panel resolves nothing itself: it only ever writes entryIds
  // into a slot's settings. This mirrors how styleId -> style plugin is
  // already resolved here rather than by the control panel, keeping "browser
  // source renders, control panel edits" a clean boundary — and it means an
  // entry edited in the library propagates to every LT already showing it
  // without a slot/update event, the same way a custom font applies live.
  var LIBRARY_STORAGE_KEY = "globals.library.entries";
  var libraryEntries = [];
  var libraryById = {};

  function indexLibrary(entries) {
    libraryEntries = Array.isArray(entries) ? entries : [];
    libraryById = {};
    libraryEntries.forEach(function (entry) {
      if (entry && entry.id) {
        libraryById[entry.id] = entry;
      }
    });
  }

  function syncLibrary() {
    var raw;
    try {
      raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
      indexLibrary(raw ? JSON.parse(raw) : []);
    } catch (_err) {
      indexLibrary([]);
    }
  }

  // Returns the resolved {id, type, name, info, ...} entry, or null if
  // entryId is empty/unset or no longer exists in the library (e.g. it was
  // deleted) — the null case is what makes a slot referencing a deleted
  // entry fall back to empty per CONTENT-LIBRARY-PLAN.md §4.
  function resolveLibraryEntry(entryId) {
    if (!entryId) {
      return null;
    }
    return libraryById[entryId] || null;
  }

  syncLibrary();

  window.addEventListener("storage", function (e) {
    if (e && e.key === LIBRARY_STORAGE_KEY) {
      syncLibrary();
    }
  });

  setInterval(syncLibrary, 1000);

  window.modularLowerThird = {
    registry: registry,
    store: store,
    bus: bus,
    slotRuntime: slotRuntime,
    getStyleId: getStyleId,
    library: {
      getEntries: function () {
        return libraryEntries.slice();
      },
      resolveEntry: resolveLibraryEntry
    }
  };

  }

  if (window.ModularBrowserAssetsReady && typeof window.ModularBrowserAssetsReady.then === "function") {
    window.ModularBrowserAssetsReady.then(startBootstrap, function (error) {
      setTimeout(function () {
        throw error;
      }, 0);
    });
    return;
  }

  startBootstrap();
})();
