(function () {
  var runtime = window.ModularRuntime;
  var bus = runtime.createEventBus("obs-lower-thirds-modular");

  var defaultState = {
    slots: [
      {
        id: "slot-1",
        componentId: "single-person",
        styleId: "clean-slide",
        settings: {
          name: "Jane Doe",
          info: "Creative Director",
          logo: "../logos/logo_1.png"
        },
        styleSettings: {
          accent: "#00d4ff",
          panel: "rgba(12, 14, 16, 0.88)",
          text: "#ffffff"
        }
      }
    ]
  };

  var localDefaults = {
    "global-animation-time": 4,
    "global-active-time": 6,
    "global-inactive-time": 6,
    "alt-1-animation-time": 4,
    "alt-1-active-time": 6,
    "alt-1-inactive-time": 6,
    "alt-1-name": "Jane Doe",
    "alt-1-info": "Creative Director",
    "alt-1-logo-preview": "../logos/logo_1.png",
    "alt-1-name-color": "rgba(255,255,255,1)",
    "alt-1-info-color": "rgba(255,255,255,0.95)",
    "alt-1-style": 1,
    "alt-1-size": 24
  };

  hydrateDefaults();
  setupAccordions();
  setupMoreToggle();
  setupTabs();

  var applyBtn = document.getElementById("apply-modular");
  var resetBtn = document.getElementById("reset-modular");

  if (applyBtn) {
    applyBtn.addEventListener("click", applyUpdate);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      bus.emit("state/replace", defaultState);
      hydrateDefaults(true);
      applyUpdate();
    });
  }

  document.body.addEventListener("change", function (event) {
    var target = event.target;
    if (!target || !target.id) {
      return;
    }
    if (
      target.id.indexOf("global-") === 0 ||
      target.id.indexOf("alt-1-") === 0 ||
      target.id === "lower-thirds-masterswitch" ||
      target.id === "lower-thirds-switch1"
    ) {
      applyUpdate();
    }
  });

  function applyUpdate() {
    var settingsPayload = collectSettings();
    var nameValue = getValue("alt-1-name", "");
    var infoValue = getValue("alt-1-info", "");
    var logoValue = getValue("alt-1-logo-preview", "");
    var accentValue = getValue("alt-1-name-color", "#00d4ff");

    bus.emit("slot/update", {
      slotId: "slot-1",
      patch: {
        componentId: "single-person",
        styleId: "clean-slide",
        settings: {
          name: nameValue,
          info: infoValue,
          logo: logoValue,
          raw: settingsPayload
        },
        styleSettings: {
          accent: normalizeColor(accentValue)
        }
      }
    });

    persistSettings(settingsPayload);
  }

  function collectSettings() {
    var settings = {};
    var fields = document.querySelectorAll(".storable, .checkbox-storable, .radio-storable, .font-storable, .select-settings-storable");

    fields.forEach(function (field) {
      if (!field.id) {
        return;
      }

      if (field.type === "radio") {
        if (field.checked) {
          settings[field.id] = field.value;
        }
        return;
      }

      if (field.type === "checkbox") {
        settings[field.id] = field.checked;
        return;
      }

      settings[field.id] = field.value;
    });

    return settings;
  }

  function persistSettings(settings) {
    Object.keys(settings).forEach(function (key) {
      try {
        window.localStorage.setItem(key, String(settings[key]));
      } catch (error) {
      }
    });
  }

  function hydrateDefaults(forceReset) {
    Object.keys(localDefaults).forEach(function (id) {
      var node = document.getElementById(id);
      if (!node) {
        return;
      }

      var stored = forceReset ? null : window.localStorage.getItem(id);
      var nextValue = stored !== null ? stored : String(localDefaults[id]);

      if (node.type === "checkbox") {
        node.checked = nextValue === "true";
      } else {
        node.value = nextValue;
      }
    });
  }

  function setupAccordions() {
    var accordions = document.getElementsByClassName("accordion");
    for (var i = 0; i < accordions.length; i++) {
      accordions[i].addEventListener("click", function () {
        this.classList.toggle("active");
        var hidable = this.nextElementSibling;
        if (!hidable) {
          return;
        }
        if (hidable.style.maxHeight) {
          hidable.style.maxHeight = null;
        } else {
          hidable.style.maxHeight = hidable.scrollHeight + "px";
        }
      });
    }
  }

  function setupMoreToggle() {
    var moreButtons = document.getElementsByClassName("more");
    for (var i = 0; i < moreButtons.length; i++) {
      moreButtons[i].addEventListener("click", function () {
        this.classList.toggle("active");
        var hideMore = this.nextElementSibling;
        if (!hideMore) {
          return;
        }
        if (hideMore.style.maxHeight) {
          hideMore.style.maxHeight = null;
        } else {
          hideMore.style.maxHeight = hideMore.scrollHeight + "px";
        }
      });
    }
  }

  function setupTabs() {
    window.openTab = function (element, tabName) {
      var tabcontent = document.getElementsByClassName("tabcontent");
      for (var i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
      }

      var tablinks = document.getElementsByClassName("tablinks");
      for (var j = 0; j < tablinks.length; j++) {
        tablinks[j].classList.remove("active");
      }

      var panel = document.getElementById("tab-" + tabName);
      if (panel) {
        panel.style.display = "block";
      }
      if (element) {
        element.classList.add("active");
      }
    };

    var defaultTab = document.getElementById("defaultTab");
    if (defaultTab) {
      defaultTab.click();
    }
  }

  window.changeTheme = function (newTheme) {
    var old = document.querySelector('link[href^="../common/css/themes/"]');
    if (old) {
      old.remove();
    }
    var head = document.getElementsByTagName("head")[0];
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "../common/css/themes/" + newTheme + "/theme.css";
    head.appendChild(link);
  };

  window.exportData = function () {
    var data = JSON.stringify(collectSettings(), null, 2);
    console.log("Modular prototype settings export:\n" + data);
  };

  window.openResetPopup = function () {
    var clear = window.confirm("Reset current modular LT1 settings?");
    if (!clear) {
      return;
    }
    Object.keys(localDefaults).forEach(function (id) {
      window.localStorage.removeItem(id);
    });
    hydrateDefaults(true);
    applyUpdate();
  };

  function getValue(id, fallback) {
    var node = document.getElementById(id);
    if (!node) {
      return fallback;
    }
    return node.value || fallback;
  }

  function normalizeColor(value) {
    if (!value) {
      return "#00d4ff";
    }
    if (value[0] === "#") {
      return value;
    }
    if (value.indexOf("rgba") === 0 || value.indexOf("rgb") === 0) {
      return value;
    }
    return "#00d4ff";
  }

  applyUpdate();
})();
