(function () {
  function initGlobalSettingsUI() {
    var root = document.getElementById("alt-main-config-content");
    var globalConfig = document.getElementById("global-configuration");
    var moreToggle;
    var morePanel;
    var globalMoreExpanded = false;

    if (!root) {
      return;
    }

    moreToggle = root.querySelector("#global-more-toggle");
    morePanel = root.querySelector("#global-more-settings");
    if (!moreToggle || !morePanel) {
      return;
    }

    // Ensure the "show more" panel is hidden by default on every page load.
    morePanel.style.display = "none";

    // Replace the node to drop any legacy onclick/addEventListener handlers.
    (function () {
      var isolatedMore = moreToggle.cloneNode(true);
      moreToggle.parentNode.replaceChild(isolatedMore, moreToggle);
      moreToggle = isolatedMore;
    })();

    function refreshHeights() {
      if (globalConfig && globalConfig.style.maxHeight) {
        globalConfig.style.maxHeight = globalConfig.scrollHeight + "px";
      }
    }

    // #global-more-toggle and #global-more-settings live inside
    // #global-configuration (a ".hidable" accordion panel collapsed to
    // max-height:0 by default). Expanding the "Show More" panel is useless
    // unless the ancestor is also expanded to make room for it — previously
    // that only happened if the user separately clicked the outer
    // (unlabeled) accordion arrow first. Manage it here instead so "Show
    // More" works on its own.
    function ensureGlobalConfigExpanded() {
      if (!globalConfig) { return; }
      globalConfig.style.maxHeight = globalConfig.scrollHeight + "px";
      var outerAccordion = globalConfig.previousElementSibling;
      if (outerAccordion && outerAccordion.classList.contains("accordion")) {
        outerAccordion.classList.add("active");
      }
    }

    function collapseGlobalConfigIfNotPinned() {
      if (!globalConfig) { return; }
      var outerAccordion = globalConfig.previousElementSibling;
      var pinnedOpen = outerAccordion && outerAccordion.classList.contains("accordion") && outerAccordion.classList.contains("active");
      if (!pinnedOpen) {
        globalConfig.style.maxHeight = null;
      } else {
        refreshHeights();
      }
    }

    function openGlobalTab(tabName) {
      var links = morePanel.querySelectorAll(".global-tablinks");
      var contents = morePanel.querySelectorAll(".global-tabcontent");
      var target = morePanel.querySelector('#global-tab-' + tabName);

      Array.prototype.forEach.call(links, function (btn) {
        btn.classList.remove("active");
      });
      Array.prototype.forEach.call(contents, function (panel) {
        panel.style.display = "none";
      });

      if (target) {
        target.style.display = "block";
      }

      Array.prototype.forEach.call(links, function (btn) {
        if (btn.getAttribute("data-tab") === tabName) {
          btn.classList.add("active");
        }
      });

      refreshHeights();
    }

    Array.prototype.forEach.call(morePanel.querySelectorAll(".global-tablinks"), function (btn) {
      var tab = btn.getAttribute("data-tab");
      var cleanBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(cleanBtn, btn);
      cleanBtn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (tab) {
          openGlobalTab(tab);
        }
      });
    });

    moreToggle.addEventListener("click", function (event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === "function") {
          event.stopImmediatePropagation();
        }
      }
      globalMoreExpanded = !globalMoreExpanded;
      moreToggle.classList.toggle("active", globalMoreExpanded);
      if (!globalMoreExpanded) {
        morePanel.style.display = "none";
        collapseGlobalConfigIfNotPinned();
        return;
      }
      morePanel.style.display = "block";
      openGlobalTab("appearance");
      ensureGlobalConfigExpanded();
    }, true);
  }

  // Ensure shared handlers (theme, main accordion, data handlers, logo popups, etc.)
  // are initialised. Both components use controllerFactory (see panel.global.js),
  // so nothing else calls this. This is the last script in the loading order, and
  // all controllerFactories have already run (data-controller-mounted is set), so
  // bindAccordionAndMoreHandlers() will correctly skip slot-managed accordions.
  if (window.ControlPanelRuntimeV4 && typeof window.ControlPanelRuntimeV4.ensureSharedHandlers === "function") {
    window.ControlPanelRuntimeV4.ensureSharedHandlers();
  }

  // Restore and persist global storable inputs (master switch, global times,
  // appearance checkboxes, etc.) that live outside slot containers.
  (function () {
    var mainConfig = document.getElementById("alt-main-config-content");
    var utils = window.ControlPanelModularUtils;
    if (mainConfig && utils) {
      if (typeof utils.loadStorableData === "function") {
        utils.loadStorableData(mainConfig, utils);
      }
      if (typeof utils.bindStorableSave === "function") {
        utils.bindStorableSave(mainConfig, utils);
      }
    }
  }());

  // Highlight the Main Settings panel with the blue "active" border while
  // the master switch is on (matches each LT panel's own active/inactive
  // highlighting, and the legacy control panel's behavior — see legacy
  // control-panel.html around its masterswitch "change" handler). This had
  // no v2 equivalent at all: the CSS rule for #alt-main-config-content.active
  // already existed, nothing ever added the class.
  (function () {
    var mainConfig = document.getElementById("alt-main-config-content");
    var masterSwitch = document.getElementById("lower-thirds-masterswitch");

    function applyMainConfigActiveState() {
      if (!mainConfig) { return; }
      mainConfig.classList.toggle("active", !!(masterSwitch && masterSwitch.checked));
    }

    if (masterSwitch) {
      masterSwitch.addEventListener("change", applyMainConfigActiveState);
    }
    applyMainConfigActiveState();
  }());

  // Wire up preview panel toggle and enable/disable checkbox.
  (function () {
    var toggleBtn = document.getElementById("toggle-preview");
    var altPreview = document.getElementById("alt-preview");
    var setPreview = document.getElementById("set-preview");

    function applyPreviewVisibility() {
      if (!altPreview) { return; }
      var previewBtns = document.querySelectorAll(".preview-btn");
      if (setPreview && setPreview.checked) {
        altPreview.classList.remove("hide");
        Array.prototype.forEach.call(previewBtns, function (btn) { btn.classList.remove("hide"); });
      } else {
        altPreview.classList.add("hide");
        Array.prototype.forEach.call(previewBtns, function (btn) { btn.classList.add("hide"); });
      }
    }

    if (toggleBtn && altPreview) {
      toggleBtn.addEventListener("click", function () {
        toggleBtn.classList.toggle("active");
        altPreview.classList.toggle("active");
      });
    }

    if (setPreview) {
      setPreview.addEventListener("change", applyPreviewVisibility);
    }
    applyPreviewVisibility();
  }());

  // Wire up the 3 Appearance-tab checkboxes that had markup and localStorage
  // persistence (.checkbox-storable) but no actual behavior anywhere in v2 —
  // ported from the legacy control panel's equivalent handlers.

  // "Hide numbers of the memory slots": toggle .hide on every .slot-number.
  (function () {
    var setSlotNumbers = document.getElementById("set-slot-numbers");

    function applySlotNumberVisibility() {
      var hide = !!(setSlotNumbers && setSlotNumbers.checked);
      Array.prototype.forEach.call(document.querySelectorAll(".slot-number"), function (el) {
        el.classList.toggle("hide", hide);
      });
    }

    if (setSlotNumbers) {
      setSlotNumbers.addEventListener("change", applySlotNumberVisibility);
    }
    applySlotNumberVisibility();
  }());

  // "Switches on the left": reposition each panel's on/off switch via a
  // .switch-left class on .switch, .drag-handle, and .main-title (legacy
  // applied the same 3 classes).
  (function () {
    var setSwitchPosition = document.getElementById("set-switch-position");

    function applySwitchPosition() {
      var left = !!(setSwitchPosition && setSwitchPosition.checked);
      ["switch", "drag-handle", "main-title"].forEach(function (cls) {
        Array.prototype.forEach.call(document.querySelectorAll("." + cls), function (el) {
          el.classList.toggle("switch-left", left);
        });
      });
    }

    if (setSwitchPosition) {
      setSwitchPosition.addEventListener("change", applySwitchPosition);
    }
    applySwitchPosition();
  }());

  // "Show tooltips with the stored content": a hover tooltip on each stored
  // memory slot showing its resolved Content Library entry (or entries, for
  // two-person's left+right pair) — legacy showed the raw stored name/info
  // text directly; v2 stores a library entryId reference instead (see
  // CLAUDE.md's Content Library section), so this resolves the id(s)
  // against the library rather than reading stored text.
  (function () {
    var setTooltips = document.getElementById("set-tooltips");

    function entryLabel(entryId) {
      if (!entryId) { return null; }
      var library = window.ControlPanelLibrary;
      var entries = library && typeof library.readEntries === "function" ? library.readEntries() : [];
      var entry = entries.filter(function (e) { return e.id === entryId; })[0];
      return entry ? entry.name + "\n" + entry.info : null;
    }

    function tooltipTextForSlot(li) {
      var entryIdEl = li.querySelector(".stored-entry-id");
      var leftEl = li.querySelector(".stored-left-entry-id");
      var rightEl = li.querySelector(".stored-right-entry-id");

      if (entryIdEl) {
        return entryLabel((entryIdEl.textContent || "").trim());
      }
      if (leftEl || rightEl) {
        var left = leftEl ? entryLabel((leftEl.textContent || "").trim()) : null;
        var right = rightEl ? entryLabel((rightEl.textContent || "").trim()) : null;
        if (!left && !right) { return null; }
        return "L: " + (left || "—") + "\nR: " + (right || "—");
      }
      return null;
    }

    // applyTooltips() both reads the memory-slot lists it's inserting/
    // removing/rewriting .tooltiptext nodes into AND is invoked by a
    // MutationObserver watching those same lists. A same-tick reentrancy
    // flag alone isn't enough here: MutationObserver callbacks run as a
    // microtask AFTER the current call stack unwinds, so its own DOM
    // writes would still queue and fire a follow-up call once this one
    // returns — an async ping-pong loop that freezes the page just as
    // badly as true (synchronous) infinite recursion would. Disconnect the
    // observer for the duration of the DOM writes so they're never queued
    // as mutations to react to in the first place.
    var tooltipObserver = null;

    function applyTooltips() {
      if (tooltipObserver) { tooltipObserver.disconnect(); }
      var enabled = !!(setTooltips && setTooltips.checked);
      Array.prototype.forEach.call(document.querySelectorAll(".panel-bottom > ul > li"), function (li) {
        var existing = li.querySelector(".tooltiptext");
        if (!enabled) {
          if (existing) { existing.remove(); }
          return;
        }
        var text = tooltipTextForSlot(li);
        if (!text) {
          if (existing) { existing.remove(); }
          return;
        }
        if (!existing) {
          existing = document.createElement("span");
          existing.className = "tooltiptext";
          li.insertBefore(existing, li.firstChild);
        }
        if (existing.textContent !== text) {
          existing.textContent = text;
        }
      });
      observeTooltipSources();
    }

    function observeTooltipSources() {
      if (!tooltipObserver) {
        tooltipObserver = new MutationObserver(applyTooltips);
      }
      Array.prototype.forEach.call(document.querySelectorAll('[id$="-memory-slots"]'), function (ul) {
        tooltipObserver.observe(ul, { childList: true, subtree: true, characterData: true });
      });
    }

    if (setTooltips) {
      setTooltips.addEventListener("change", applyTooltips);
    }
    // Slot content changes constantly (save/load/hold-delete, all handled
    // independently inside each component's own controllerFactory) and the
    // library can change from its own section — rather than threading a
    // callback through every one of those paths, observe the memory-slot
    // lists directly and recompute on any mutation (see observeTooltipSources
    // above; applyTooltips() re-arms it after each of its own DOM writes).
    // Cheap: this only walks a handful of <li> elements per LT.
    window.addEventListener("library:changed", applyTooltips);
    applyTooltips();
  }());

  window.initializeGlobalSettingsUI = initGlobalSettingsUI;
  initGlobalSettingsUI();
})();
