(function () {
  var runtime = window.ModularRuntime;
  var registry = runtime.createPluginRegistry();
  var bus = runtime.createEventBus("obs-lower-thirds-modular");

  var initialState = {
    slots: [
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
    ]
  };

  var store = runtime.createStateStore(initialState);
  var root = document.getElementById("slots-root");
  var host = runtime.createRendererHost(root, registry);

  var slotRuntime = {
    "slot-1": createSlotRuntime("slot-1", 1),
    "slot-2": createSlotRuntime("slot-2", 2)
  };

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

  function getUrlParameter(sParam) {
    var sPageURL = window.location.search.substring(1);
    var sURLVariables = sPageURL.split("&");
    var sParameterName;
    var i;
    for (i = 0; i < sURLVariables.length; i++) {
      sParameterName = sURLVariables[i].split("=");
      if (sParameterName[0] === sParam) {
        return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
      }
    }
    return undefined;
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

  function getSetting(styleSettings, keyPrefix, suffix, fallback) {
    var key = keyPrefix + "_" + suffix;
    if (styleSettings && styleSettings[key] !== undefined) {
      return styleSettings[key];
    }
    return fallback;
  }

  function getAnimationDurationMs(styleSettings, keyPrefix) {
    var value = getSetting(styleSettings, keyPrefix, "animation_time", 4);
    var seconds = Number(value);
    if (!isFinite(seconds) || seconds <= 0) {
      seconds = 4;
    }
    return seconds * 1000;
  }

  function emitSlotStatus(slotId) {
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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
    var rt = slotRuntime[slotId];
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

  function setCssVar(name, value) {
    document.documentElement.style.setProperty(name, value);
  }

  function applyStyleVariablesForSlot(styleSettings, slotId) {
    var rt = slotRuntime[slotId];
    var keyPrefix;
    var cssPrefix;
    var shadowAmount;
    var borderThickness;
    var bgOn;
    var borderOn;

    if (!rt || !styleSettings) {
      return;
    }

    keyPrefix = rt.keyPrefix;
    cssPrefix = rt.cssPrefix;

    function v(suffix, fallback) {
      return getSetting(styleSettings, keyPrefix, suffix, fallback);
    }

    setCssVar(cssPrefix + "animation-time", v("animation_time", 4) + "s");
    setCssVar(cssPrefix + "size", v("size", 24) + "px");
    setCssVar(cssPrefix + "margin-h", v("margin_h", 4) + "rem");
    setCssVar(cssPrefix + "margin-v", v("margin_v", 4) + "rem");
    setCssVar(cssPrefix + "line-spacing", (Number(v("line_spacing", 0)) * 0.1) + "em");
    setCssVar(cssPrefix + "name-size", v("name_size", 1.9) + "em");
    setCssVar(cssPrefix + "info-size", v("info_size", 1.1) + "em");
    setCssVar(cssPrefix + "name-transform", v("name_transform", "uppercase"));
    setCssVar(cssPrefix + "info-transform", v("info_transform", "normal"));
    setCssVar(cssPrefix + "name-weight", v("name_weight", "bold"));
    setCssVar(cssPrefix + "info-weight", v("info_weight", "lighter"));
    setCssVar(cssPrefix + "name-color", v("name_color", "#F2F2F2"));
    setCssVar(cssPrefix + "info-color", v("info_color", "#8A8A8A"));
    setCssVar(cssPrefix + "style-color-1", v("style_color_1", "#D54141"));
    setCssVar(cssPrefix + "style-color-2", v("style_color_2", "#222222"));
    setCssVar(cssPrefix + "style-color-3", v("style_color_3", "#D54141"));
    setCssVar(cssPrefix + "style-color-4", v("style_color_4", "#222222"));
    setCssVar(cssPrefix + "font", v("font", "'Open Sans', sans-serif"));
    setCssVar(cssPrefix + "logo-size", v("logo_size", 3.5) + "em");
    setCssVar(cssPrefix + "corners", v("corners", 0) + "em");

    borderOn = v("border_switch", "false");
    borderThickness = Number(v("border_thickness_amount", 0));
    if (borderOn === false || borderOn === "false") {
      borderThickness = 0;
      setCssVar(cssPrefix + "style-color-3", "none");
      setCssVar(cssPrefix + "style-color-4", "none");
    }
    setCssVar(cssPrefix + "border_thickness_amount", (borderThickness * 0.1) + "rem");

    shadowAmount = Number(v("shadow_amount", 0.5));
    if (v("shadows", "false") === "true" || v("shadows", false) === true) {
      setCssVar(cssPrefix + "shadows", "0.1rem 0.1rem 0.2rem rgba(0,0,0," + shadowAmount + ")");
      if (v("background_switch", "true") === "true") {
        setCssVar(cssPrefix + "shadows-graph", "0.1rem 0.1rem 0.2rem rgba(0,0,0," + shadowAmount + ")");
      } else {
        setCssVar(cssPrefix + "shadows-graph", "none");
      }
    } else {
      setCssVar(cssPrefix + "shadows", "none");
      setCssVar(cssPrefix + "shadows-graph", "none");
    }

    bgOn = v("background_switch", "true");
    if (bgOn === false || bgOn === "false") {
      setCssVar(cssPrefix + "style-color-1", "none");
      setCssVar(cssPrefix + "style-color-2", "none");
      setCssVar(cssPrefix + "background", "0");
    } else {
      setCssVar(cssPrefix + "background", "1");
    }
  }

  function getStyleId(styleValue) {
    if (String(styleValue) === "2") {
      return "original-style-2";
    }
    if (String(styleValue) === "3") {
      return "original-style-3";
    }
    return "original-style-1";
  }

  store.subscribe(function (state) {
    host.render(state);
  });

  bus.on("state/replace", function (payload) {
    store.replace(payload);
  });

  bus.on("slot/update", function (event) {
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
    rt = slotRuntime[slotId];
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
            el.classList.remove("animation-out");
            el.classList.add("animation-in");
          }
        }
      }
    } else {
      rt.canIn = false;
      stopTimeCount(slotId, true);
    }
    emitSlotStatus(slotId);
  });

  // Ensure initial slot style mappings are available before first render animation.
  applyStyleVariablesForSlot({}, "slot-1");
  applyStyleVariablesForSlot({}, "slot-2");

  window.modularLowerThird = {
    registry: registry,
    store: store,
    bus: bus,
    slotRuntime: slotRuntime,
    getStyleId: getStyleId
  };
})();
