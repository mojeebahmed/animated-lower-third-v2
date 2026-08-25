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
  // are initialised. control-panel-modular.global.js is not loaded when a
  // controllerFactory is present, so it can no longer be relied on to call
  // initializeComponent(). This is the last script in the loading order, and all
  // controllerFactories have already run (data-controller-mounted is set), so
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

  window.initializeGlobalSettingsUI = initGlobalSettingsUI;
  initGlobalSettingsUI();
})();
