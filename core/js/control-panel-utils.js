(function () {
  function getSlotContainer(index) {
    return document.getElementById("alt_" + index);
  }

  function isControllerManagedSlot(index) {
    var container = getSlotContainer(index);
    return !!(container && container.getAttribute("data-controller-mounted") === "true");
  }

  function isControllerManagedElement(element) {
    if (!element || typeof element.closest !== "function") {
      return false;
    }
    return !!element.closest('[data-controller-mounted="true"]');
  }

  function getConfiguredControlSlots() {
    return window.ModularControlSlotConfig && Array.isArray(window.ModularControlSlotConfig.slots)
      ? window.ModularControlSlotConfig.slots
      : [];
  }

  function getControlSlotIndexes() {
    var controlSlots = getConfiguredControlSlots();
    if (controlSlots.length) {
      return controlSlots.map(function (slot, idx) { return idx + 1; });
    }
    return [1, 2];
  }

  function getTargetSlotIndexes(defaultIndex, componentKey) {
    var indexes = [];
    var controlSlots = getConfiguredControlSlots();
    if (controlSlots.length) {
      controlSlots.forEach(function (slot, idx) {
        var key = slot && (slot.panelKey || slot.componentId);
        if (key === componentKey) {
          indexes.push(idx + 1);
        }
      });
    }
    if (!indexes.length) {
      indexes.push(defaultIndex);
    }
    return indexes;
  }

  function createNoopBus() {
    return {
      emit: function () {},
      on: function () {
        return function () {};
      }
    };
  }

  function getEventBus(busName) {
    var runtime = window.ModularRuntime;
    var channel;
    var bus;
    var originalEmit;
    if (!runtime || typeof runtime.createEventBus !== "function") {
      return createNoopBus();
    }
    channel = busName || "obs-lower-thirds-modular";
    bus = runtime.createEventBus(channel);

    // Wrap emit once so every slot/update path (controller + legacy runtime)
    // also mirrors payloads into localStorage relay keys.
    if (!bus || bus.__relayWrapped) {
      return bus;
    }

    originalEmit = bus.emit;
    bus.emit = function (type, payload) {
      if (type === "slot/update" && payload && payload.slotId) {
        try {
          localStorage.setItem("lt_su_" + payload.slotId, JSON.stringify(payload) + "|" + Date.now());
        } catch (_) {}
      }
      return originalEmit.call(bus, type, payload);
    };
    bus.__relayWrapped = true;
    return bus;
  }

  function getCachedEventBus(state, busName) {
    if (state && state.bus) {
      return state.bus;
    }
    if (state) {
      state.bus = getEventBus(busName);
      return state.bus;
    }
    return getEventBus(busName);
  }

  function triggerChange(element) {
    var jq = window.jQuery || window.$;
    if (!element) {
      return;
    }
    if (jq) {
      jq(element).change();
      return;
    }
    if (typeof Event === "function" && typeof element.dispatchEvent === "function") {
      element.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function setValueAndNotify(element, value) {
    var jq = window.jQuery || window.$;
    if (!element) {
      return;
    }
    if (jq) {
      jq(element).val(value).change();
      return;
    }
    element.value = value;
    triggerChange(element);
  }

  function setAttributeAndNotify(element, attrName, value) {
    var jq = window.jQuery || window.$;
    if (!element) {
      return;
    }
    if (jq) {
      jq(element).attr(attrName, value).change();
      return;
    }
    element.setAttribute(attrName, value);
    triggerChange(element);
  }

  function colorToCSS(value, fallback) {
    if (value === undefined || value === null) {
      return fallback;
    }
    var raw = String(value).trim();
    if (!raw) {
      return fallback;
    }
    if (/^(rgba?|hsla?)\(/i.test(raw) || raw === "transparent" || raw === "none") {
      return raw;
    }
    if (raw.charAt(0) === "#") {
      return raw;
    }
    if (/^[0-9a-fA-F]{3,8}$/.test(raw)) {
      return "#" + raw;
    }
    return raw;
  }

  function styleIdFromStyle(styleValue) {
    if (String(styleValue) === "2") {
      return "original-style-2";
    }
    if (String(styleValue) === "3") {
      return "original-style-3";
    }
    return "original-style-1";
  }

  function getMemorySlotState(slotEl) {
    var slotNumberEl = slotEl && slotEl.querySelector ? slotEl.querySelector(".slot-number") : null;
    var storedName = slotEl && slotEl.querySelector ? slotEl.querySelector(".stored-name") : null;
    var storedInfo = slotEl && slotEl.querySelector ? slotEl.querySelector(".stored-info") : null;
    var storedRightName = slotEl && slotEl.querySelector ? slotEl.querySelector(".stored-right-name") : null;
    var storedRightInfo = slotEl && slotEl.querySelector ? slotEl.querySelector(".stored-right-info") : null;
    var state = {
      slotNumber: slotNumberEl ? Number(slotNumberEl.textContent) : 0,
      name: storedName ? storedName.textContent : "",
      info: storedInfo ? storedInfo.textContent : "",
      rightName: storedRightName ? storedRightName.textContent : "",
      rightInfo: storedRightInfo ? storedRightInfo.textContent : ""
    };

    state.empty = !state.name && !state.info && !state.rightName && !state.rightInfo;
    return state;
  }

  function memorySlotMatches(currentValues, slotState) {
    var values = currentValues || {};
    var state = slotState || {};
    var leftMatches = values.name === state.name && values.info === state.info;
    var rightMatches = true;

    if (values.hasRightFields) {
      rightMatches = values.rightName === state.rightName && values.rightInfo === state.rightInfo;
    }

    return !state.empty && leftMatches && rightMatches;
  }

  function findNextMemorySlotNumber(slotElements, currentValues) {
    var findNext = false;
    var findFirst = false;
    var firstStoredSlot = 0;
    var nextSlotNum = 0;
    var toLoad = 0;

    Array.prototype.forEach.call(slotElements || [], function (slotEl) {
      var state = getMemorySlotState(slotEl);
      if (!findFirst && !state.empty) {
        findFirst = true;
        firstStoredSlot = state.slotNumber;
      }
      if (memorySlotMatches(currentValues, state)) {
        findNext = true;
        nextSlotNum = state.slotNumber + 1;
      }
      if (findNext && state.slotNumber === nextSlotNum && !state.empty) {
        findNext = false;
        toLoad = state.slotNumber;
      }
      if (findNext && (nextSlotNum > 10 || state.empty)) {
        findNext = false;
        toLoad = firstStoredSlot;
      }
    });

    return toLoad;
  }

  function syncBorderControls(elements) {
    var refs = elements || {};
    var thickness = refs.thickness;
    var color = refs.color;
    var thicknessAmount = refs.thicknessAmount;
    var borderAppearance = refs.borderAppearance;
    var enabled;

    if (!thickness || !color) {
      return;
    }

    enabled = !!(thickness.checked || color.checked);
    thickness.checked = enabled;
    color.checked = enabled;

    if (thicknessAmount) {
      thicknessAmount.classList.toggle("disable", !enabled);
    }
    if (borderAppearance) {
      borderAppearance.classList.toggle("disable", !enabled);
    }
  }

  function updateCustomTimeIndicators(elements) {
    var refs = elements || {};
    var animationTime = refs.animationTime;
    var activeTime = refs.activeTime;
    var inactiveTime = refs.inactiveTime;
    var lockActive = refs.lockActive;
    var oneshot = refs.oneshot;
    var customTimes = refs.customTimes;
    var customTimesIcon;
    var hasCustomTimes;

    if (!customTimes) {
      return;
    }

    hasCustomTimes = !!(
      (animationTime && animationTime.value) ||
      (activeTime && activeTime.value && activeTime.value !== "Infinity") ||
      (inactiveTime && inactiveTime.value) ||
      (lockActive && lockActive.checked) ||
      (oneshot && oneshot.checked)
    );

    customTimesIcon = customTimes.querySelector(".icon-btn");
    if (customTimesIcon) {
      customTimesIcon.classList.toggle("active", hasCustomTimes);
    }

    if (activeTime) {
      activeTime.classList.toggle("disable", !!(lockActive && lockActive.checked));
    }
  }

  function updateTimeMonitors(elements, payload) {
    var refs = elements || {};
    if (!payload) {
      return;
    }
    if (refs.activeMonitor) {
      refs.activeMonitor.textContent = String(payload.activeCounter || 0);
    }
    if (refs.inactiveMonitor) {
      refs.inactiveMonitor.textContent = String(payload.inactiveCounter || 0);
    }
  }

  function updatePanelVisualState(elements, state) {
    var refs = elements || {};
    var configContent = refs.configContent;
    var masterSwitch = refs.masterSwitch;
    var slotSwitch = refs.slotSwitch;
    var panelState = state || {};

    if (!configContent || !slotSwitch) {
      return false;
    }

    if (masterSwitch && masterSwitch.checked && slotSwitch.checked) {
      if (panelState.hasContent && !panelState.inactiveIsOn) {
        configContent.classList.remove("inactive");
        configContent.classList.add("active");
        return true;
      }
      configContent.classList.remove("active");
      configContent.classList.add("inactive");
      return false;
    }

    configContent.className = "";
    return false;
  }

  function buildSlotStyleSettings(data) {
    var d = data || {};
    var key = d.key || "alt_1";
    var settings = {};

    settings.global_animation_time = d.globalAnimationTime || "4";
    settings.global_active_time = d.globalActiveTime || "25";
    settings.global_inactive_time = d.globalInactiveTime || "420";
    settings.global_oneshot = !!d.globalOneshot;
    settings[key + "_switch"] = d.switchState ? "true" : "false";
    settings[key + "_preview"] = d.preview ? "true" : "false";
    settings[key + "_style"] = d.style;
    settings[key + "_component_type"] = d.componentType;
    settings[key + "_name"] = d.name || "";
    settings[key + "_info"] = d.info || "";
    settings[key + "_right_name"] = d.rightName || "";
    settings[key + "_right_info"] = d.rightInfo || "";
    settings[key + "_right_logo_image"] = d.logoSwitch ? (d.rightLogoImage || "") : "";
    settings[key + "_name_size"] = 1 + Number(d.inverseRatio || 0) * 0.1;
    settings[key + "_info_size"] = 2 - Number(d.inverseRatio || 0) * 0.1;
    settings[key + "_name_transform"] = d.nameTransform || "normal";
    settings[key + "_info_transform"] = d.infoTransform || "normal";
    settings[key + "_name_weight"] = d.nameWeight || "lighter";
    settings[key + "_info_weight"] = d.infoWeight || "lighter";
    settings[key + "_right_name_transform"] = d.rightNameTransform || "normal";
    settings[key + "_right_info_transform"] = d.rightInfoTransform || "normal";
    settings[key + "_right_name_weight"] = d.rightNameWeight || "lighter";
    settings[key + "_right_info_weight"] = d.rightInfoWeight || "lighter";
    settings[key + "_name_color"] = d.nameColor;
    settings[key + "_info_color"] = d.infoColor;
    settings[key + "_right_name_color"] = d.rightNameColor;
    settings[key + "_right_info_color"] = d.rightInfoColor;
    settings[key + "_logo_switch"] = d.logoSwitch ? "true" : "false";
    settings[key + "_background_switch"] = d.backgroundSwitch ? "true" : "false";
    settings[key + "_shadows"] = d.shadows ? "true" : "false";
    settings[key + "_align"] = d.align || "left";
    settings[key + "_size"] = d.size;
    settings[key + "_margin_h"] = d.marginH;
    settings[key + "_margin_v"] = d.marginV;
    settings[key + "_font"] = d.font;
    settings[key + "_logo_image"] = d.logoSwitch ? (d.logoImage || "") : "";
    settings[key + "_logo_size"] = d.logoSize;
    settings[key + "_shadow_amount"] = d.shadowAmount;
    settings[key + "_corners"] = d.corners;
    settings[key + "_border_switch"] = d.borderSwitch ? "true" : "false";
    settings[key + "_style_color_1"] = d.styleColor1;
    settings[key + "_style_color_2"] = d.styleColor2;
    settings[key + "_style_color_3"] = d.styleColor3;
    settings[key + "_style_color_4"] = d.styleColor4;
    settings[key + "_line_spacing"] = d.lineSpacing;
    settings[key + "_border_thickness_amount"] = d.borderThickness;
    settings[key + "_animation_time"] = d.animationTime;
    settings[key + "_active_time"] = d.activeTime;
    settings[key + "_inactive_time"] = d.inactiveTime;
    settings[key + "_oneshot"] = d.oneshot;
    settings[key + "_autoload"] = d.autoload;
    settings[key + "_autotrigger"] = d.autotrigger;
    settings[key + "_lock_active"] = d.lockActive;

    return settings;
  }

  function buildSlotUpdatePayload(data) {
    var d = data || {};
    return {
      slotId: d.slotId,
      patch: {
        componentId: d.componentType,
        styleId: styleIdFromStyle(d.style),
        settings: {
          name: d.name || "",
          info: d.info || "",
          logo: d.logoSwitch ? (d.logoImage || "") : "",
          leftName: d.leftName || d.name || "",
          leftInfo: d.leftInfo || d.info || "",
          leftLogo: d.logoSwitch ? (d.leftLogo || d.logoImage || "") : "",
          rightName: d.rightName || "",
          rightInfo: d.rightInfo || "",
          rightLogo: d.logoSwitch ? (d.rightLogo || "") : "",
          rightNameColor: d.rightNameColor || "",
          rightInfoColor: d.rightInfoColor || "",
          rightNameTransform: d.rightNameTransform || "",
          rightInfoTransform: d.rightInfoTransform || "",
          rightNameWeight: d.rightNameWeight || "",
          rightInfoWeight: d.rightInfoWeight || "",
          visible: !!d.visible,
          align: d.align || "left",
          style: d.style
        },
        styleSettings: d.styleSettings || {}
      }
    };
  }

  function clearPanelInputs(elements) {
    var refs = elements || {};
    var logoDefaultSrc = refs.logoDefault && refs.logoDefault.getAttribute ? refs.logoDefault.getAttribute("src") : "";

    setValueAndNotify(refs.nameInput, "");
    setValueAndNotify(refs.infoInput, "");
    if (logoDefaultSrc) {
      setAttributeAndNotify(refs.logoPreview, "src", logoDefaultSrc);
      setAttributeAndNotify(refs.rightLogoPreview, "src", logoDefaultSrc);
    }
    setValueAndNotify(refs.rightNameInput, "");
    setValueAndNotify(refs.rightInfoInput, "");
  }

  function bindRenameableHandlers(container, bindFn) {
    if (!container || !container.querySelectorAll || typeof bindFn !== "function") {
      return;
    }

    Array.prototype.forEach.call(container.querySelectorAll(".renameable"), function (titleNode) {
      if (titleNode.__modularRenameBound) {
        return;
      }
      titleNode.__modularRenameBound = true;
      bindFn(titleNode, "dblclick", function () {
        var original = titleNode.textContent || "";
        var input;

        if (titleNode.querySelector("input")) {
          return;
        }

        titleNode.textContent = "";
        input = document.createElement("input");
        input.type = "text";
        input.maxLength = 40;
        input.value = original;
        titleNode.appendChild(input);
        input.focus();

        bindFn(input, "change", function () {
          titleNode.textContent = input.value;
          triggerChange(titleNode);
        });
        bindFn(input, "blur", function () {
          titleNode.textContent = input.value;
          triggerChange(titleNode);
        });
      });
    });
  }

  function maybeAutotrigger(slotSwitch, autotrigger) {
    var jq = window.jQuery || window.$;
    if (!autotrigger || !slotSwitch || !autotrigger.checked) {
      return;
    }
    if (!slotSwitch.checked) {
      if (jq) {
        jq(slotSwitch).prop("checked", true).change();
        return;
      }
      slotSwitch.checked = true;
      triggerChange(slotSwitch);
    }
  }

  function toggleExpandable(trigger, target, options, onOpen) {
    var shouldClose;
    if (!trigger || !target) {
      return;
    }
    trigger.classList.toggle("active");
    shouldClose = !!target.style.maxHeight;
    if (shouldClose) {
      target.style.maxHeight = null;
      if (options && options.resetDisplayOnClose) {
        target.style.display = "";
      }
      return;
    }
    if (typeof onOpen === "function") {
      onOpen(target);
    }
    if (options && options.displayBlockOnOpen) {
      target.style.display = "block";
    }
    target.style.maxHeight = target.scrollHeight + "px";
  }

  function bindAccordionHandlers(root, onToggle) {
    if (!root || !root.querySelectorAll) {
      return;
    }
    Array.prototype.forEach.call(root.querySelectorAll(".accordion"), function (accordion) {
      if (accordion.__modularAccordionBound) {
        return;
      }
      accordion.__modularAccordionBound = true;
      accordion.addEventListener("click", function () {
        toggleExpandable(accordion, accordion.nextElementSibling, null, onToggle);
      });
    });
  }

  function bindMoreHandlers(root, onToggle) {
    if (!root || !root.querySelectorAll) {
      return;
    }
    Array.prototype.forEach.call(root.querySelectorAll(".more"), function (moreToggle) {
      if (moreToggle.__modularMoreBound) {
        return;
      }
      moreToggle.__modularMoreBound = true;
      moreToggle.addEventListener("click", function () {
        var hideMore = moreToggle.nextElementSibling;
        if (hideMore && !hideMore.style.maxHeight) {
          var activeTab = root.querySelector(".tablinks.active");
          var defaultTab = root.querySelector('[id$="defaultTab"]');
          if (!activeTab && defaultTab && typeof defaultTab.click === "function") {
            defaultTab.click();
          }
        }
        toggleExpandable(moreToggle, hideMore, {
          displayBlockOnOpen: true,
          resetDisplayOnClose: true
        }, onToggle);
      });
    });
  }

  var storageUtils = window.ControlPanelStorageUtils || {
    toScopedSettingsKey: function (controlId) { return null; },
    toScopedGlobalKey: function (key) { return null; },
    storageReadByControlId: function (controlId) { return localStorage.getItem(controlId); },
    storageWriteByControlId: function (controlId, value) { localStorage.setItem(controlId, value); },
    storageReadGlobalKey: function (key) { return localStorage.getItem(key); },
    storageWriteGlobalKey: function (key, value) { localStorage.setItem(key, value); },
    storageRemoveGlobalKey: function (key) { localStorage.removeItem(key); },
    migrateLegacySlotSettings: function () {},
    migrateLegacyGlobalSettings: function () {},
    getStorageMigrationReport: function () { return {}; },
    getPhase5MigrationReport: function () { return {}; }
  };

  function toScopedGlobalKey(key) {
    return storageUtils.toScopedGlobalKey(key);
  }

  function toScopedSettingsKey(controlId) {
    return storageUtils.toScopedSettingsKey(controlId);
  }

  function storageReadByControlId(controlId) {
    return storageUtils.storageReadByControlId(controlId);
  }

  function storageWriteByControlId(controlId, value) {
    storageUtils.storageWriteByControlId(controlId, value);
  }

  function storageReadGlobalKey(key) {
    return storageUtils.storageReadGlobalKey(key);
  }

  function storageWriteGlobalKey(key, value) {
    storageUtils.storageWriteGlobalKey(key, value);
  }

  function storageRemoveGlobalKey(key) {
    storageUtils.storageRemoveGlobalKey(key);
  }

  function migrateLegacySlotSettings() {
    storageUtils.migrateLegacySlotSettings();
  }

  function migrateLegacyGlobalSettings() {
    storageUtils.migrateLegacyGlobalSettings();
  }

  function getStorageMigrationReport() {
    return storageUtils.getStorageMigrationReport();
  }

  function getPhase5MigrationReport() {
    return storageUtils.getPhase5MigrationReport();
  }

  // ── Storable data load / save ─────────────────────────────────────────────
  // loadStorableData: restore all storable inputs inside `root` from localStorage.
  // bindStorableSave: attach delegated change/input handlers to persist values.
  // Both replace the role of control-panel-modular.global.js loadData()/saveData()
  // for slot containers managed by a controllerFactory.

  function loadStorableData(root, utils) {
    var read = utils && typeof utils.storageReadByControlId === "function"
      ? function (id) { return utils.storageReadByControlId(id); }
      : function (id) { return localStorage.getItem(id); };

    // text/number inputs and jscolor pickers
    Array.prototype.forEach.call(root.querySelectorAll(".storable"), function (el) {
      var id = el.id;
      if (!id) { return; }
      var val = read(id);
      var def = el.getAttribute("value");
      if (val !== null && val !== "") {
        el.value = val;
        if (el.jscolor) { el.jscolor.fromString(val); }
      } else if (def) {
        el.value = def;
      }
    });

    // checkboxes and radio buttons
    Array.prototype.forEach.call(root.querySelectorAll(".checkbox-storable, .radio-storable"), function (el) {
      var id = el.id;
      if (!id) { return; }
      var val = read(id);
      if (val !== null) { el.checked = (val === "true"); }
    });

    // logo images — restore src
    Array.prototype.forEach.call(root.querySelectorAll(".logo-storable"), function (el) {
      var id = el.id;
      if (!id) { return; }
      var val = read(id);
      if (val && val !== "undefined" && val !== "") { el.setAttribute("src", val); }
    });

    // title divs (slot/panel labels)
    Array.prototype.forEach.call(root.querySelectorAll(".title-storable"), function (el) {
      var id = el.id;
      if (!id) { return; }
      var val = read(id);
      if (val) { el.textContent = val; }
    });

    // select elements (theme, font, component-type)
    Array.prototype.forEach.call(root.querySelectorAll(".select-settings-storable, .font-storable"), function (el) {
      var id = el.id;
      if (!id) { return; }
      var val = read(id);
      if (val) { el.value = val; }
    });
  }

  function bindStorableSave(root, utils) {
    var write = utils && typeof utils.storageWriteByControlId === "function"
      ? function (id, val) { utils.storageWriteByControlId(id, val); }
      : function (id, val) { localStorage.setItem(id, val); };

    function onChangeOrInput(e) {
      var el = e.target;
      if (!el || !el.id) { return; }
      var cl = el.classList;

      if (cl.contains("storable") || cl.contains("select-settings-storable") || cl.contains("font-storable")) {
        write(el.id, el.value);
      } else if (cl.contains("checkbox-storable")) {
        write(el.id, String(el.checked));
      } else if (cl.contains("radio-storable")) {
        var name = el.name;
        if (name) {
          Array.prototype.forEach.call(root.querySelectorAll('input[name="' + name + '"]'), function (r) {
            if (r.id) { write(r.id, String(r.checked)); }
          });
        } else {
          write(el.id, String(el.checked));
        }
      } else if (cl.contains("logo-storable")) {
        write(el.id, el.getAttribute("src") || "");
      } else if (cl.contains("title-storable")) {
        write(el.id, el.textContent || "");
      }
    }

    root.addEventListener("change", onChangeOrInput);
    root.addEventListener("input", function (e) {
      var el = e.target;
      if (el && el.id && el.classList.contains("storable")) {
        write(el.id, el.value);
      }
    });
  }

  migrateLegacySlotSettings();
  migrateLegacyGlobalSettings();

  window.ControlPanelModularUtils = {
    getSlotContainer: getSlotContainer,
    isControllerManagedSlot: isControllerManagedSlot,
    isControllerManagedElement: isControllerManagedElement,
    getConfiguredControlSlots: getConfiguredControlSlots,
    getControlSlotIndexes: getControlSlotIndexes,
    getTargetSlotIndexes: getTargetSlotIndexes,
    getEventBus: getEventBus,
    getCachedEventBus: getCachedEventBus,
    colorToCSS: colorToCSS,
    styleIdFromStyle: styleIdFromStyle,
    getMemorySlotState: getMemorySlotState,
    memorySlotMatches: memorySlotMatches,
    findNextMemorySlotNumber: findNextMemorySlotNumber,
    syncBorderControls: syncBorderControls,
    updateCustomTimeIndicators: updateCustomTimeIndicators,
    updateTimeMonitors: updateTimeMonitors,
    updatePanelVisualState: updatePanelVisualState,
    buildSlotStyleSettings: buildSlotStyleSettings,
    buildSlotUpdatePayload: buildSlotUpdatePayload,
    clearPanelInputs: clearPanelInputs,
    bindRenameableHandlers: bindRenameableHandlers,
    maybeAutotrigger: maybeAutotrigger,
    toScopedSettingsKey: toScopedSettingsKey,
    toScopedGlobalKey: toScopedGlobalKey,
    storageReadByControlId: storageReadByControlId,
    storageWriteByControlId: storageWriteByControlId,
    storageReadGlobalKey: storageReadGlobalKey,
    storageWriteGlobalKey: storageWriteGlobalKey,
    storageRemoveGlobalKey: storageRemoveGlobalKey,
    migrateLegacySlotSettings: migrateLegacySlotSettings,
    migrateLegacyGlobalSettings: migrateLegacyGlobalSettings,
    getStorageMigrationReport: getStorageMigrationReport,
    getPhase5MigrationReport: getPhase5MigrationReport,
    toggleExpandable: toggleExpandable,
    bindAccordionHandlers: bindAccordionHandlers,
    bindMoreHandlers: bindMoreHandlers,
    loadStorableData: loadStorableData,
    bindStorableSave: bindStorableSave
  };
})();
