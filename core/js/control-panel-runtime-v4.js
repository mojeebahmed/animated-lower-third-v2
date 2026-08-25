(function () {
  // Guard against multiple loads
  if (window.__controlPanelRuntimeV4Loaded) {
    return;
  }
  window.__controlPanelRuntimeV4Loaded = true;

  var $ = window.jQuery || window.$;
  var storageUtils = window.ControlPanelStorageUtils || {};
  function storageReadByControlId(controlId) {
    if (typeof storageUtils.storageReadByControlId === "function") {
      return storageUtils.storageReadByControlId(controlId);
    }
    return localStorage.getItem(controlId);
  }

  function storageWriteByControlId(controlId, value) {
    if (typeof storageUtils.storageWriteByControlId === "function") {
      storageUtils.storageWriteByControlId(controlId, value);
      return;
    }
    localStorage.setItem(controlId, value);
  }

  function storageReadGlobalKey(key) {
    if (typeof storageUtils.storageReadGlobalKey === "function") {
      return storageUtils.storageReadGlobalKey(key);
    }
    return localStorage.getItem(key);
  }

  function storageWriteGlobalKey(key, value) {
    if (typeof storageUtils.storageWriteGlobalKey === "function") {
      storageUtils.storageWriteGlobalKey(key, value);
      return;
    }
    localStorage.setItem(key, value);
  }

  function storageRemoveGlobalKey(key) {
    if (typeof storageUtils.storageRemoveGlobalKey === "function") {
      storageUtils.storageRemoveGlobalKey(key);
      return;
    }
    localStorage.removeItem(key);
  }

  var sharedInit = {
    done: false,
    handlers: null
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Shared Initialization: Load handlers that run once globally
  // ──────────────────────────────────────────────────────────────────────────

  function initializeSharedHandlers() {
    if (sharedInit.done) {
      return;
    }
    sharedInit.done = true;

    // ── Accordion & "Show More" toggle ────────────────────────────────────────
    function bindAccordionAndMoreHandlers() {
      var acc = document.getElementsByClassName("accordion");
      for (var i = 0; i < acc.length; i++) {
        // Skip accordions inside controller-managed slot containers — those panels
        // bind their own accordion handlers via panel.global.js/modularUtils.
        if (acc[i].closest && acc[i].closest('[data-controller-mounted="true"]')) {
          continue;
        }
        acc[i].onclick = function () {
          this.classList.toggle("active");
          var hidable = this.nextElementSibling;
          if (hidable.style.maxHeight) {
            hidable.style.maxHeight = null;
          } else {
            hidable.style.maxHeight = hidable.scrollHeight + "px";
          }
        };
      }

      var more = document.getElementsByClassName("more");
      for (var i = 0; i < more.length; i++) {
        if (more[i].closest && more[i].closest("#alt-main-config-content")) {
          continue;
        }
        if (more[i].getAttribute("data-controller-mounted") === "true") {
          continue;
        }
        more[i].onclick = function () {
          this.classList.toggle("active");
          var hideMore = this.nextElementSibling;
          if (hideMore.style.maxHeight) {
            hideMore.style.maxHeight = null;
            hideMore.style.display = "";
          } else {
            hideMore.style.display = "block";
            if (!hideMore.querySelector(".tablinks.active")) {
              var defaultTab = hideMore.querySelector(".tablinks");
              if (defaultTab) {
                openTab(defaultTab, "appearance");
              }
            }
            hideMore.style.maxHeight = hideMore.scrollHeight + "px";
            updateMoreMaxHeight();
          }
        };
      }
    }

    // ── Theme management ─────────────────────────────────────────────────────
    function initTheme() {
      var theme = storageReadGlobalKey('theme') ? storageReadGlobalKey('theme') : 'dark';
      if ($('link[href="../common/css/themes/' + theme + '/theme.css"]').length === 0) {
        $('head').append('<link rel="stylesheet" href="../common/css/themes/' + theme + '/theme.css"/>');
      }

      var themes = ['acri', 'dark', 'rachni'];
      (function populateThemeOptions() {
        var themeSelect = $('#alt-main-config-content #theme');
        if (!themeSelect.length) {
          return;
        }
        themeSelect.empty();
        $.each(themes, function (i) {
          var selected = (themes[i] === theme) ? 'selected' : '';
          themeSelect.append('<option name="' + themes[i] + '" ' + selected + '>' + themes[i] + '</option>');
        });
      })();

      function changeTheme(newTheme) {
        $('link[href^="../common/css/themes/"]').remove();
        var head = document.getElementsByTagName('head')[0];
        var link = document.createElement('link');
        link.rel = "stylesheet";
        link.href = "../common/css/themes/" + newTheme + "/theme.css";
        head.appendChild(link);
        theme = newTheme;
      }
      window.changeTheme = changeTheme;
    }

    // ── Tab handling ─────────────────────────────────────────────────────────
    function initTabs() {
      window.openTab = function (element, tabName) {
        var scope = element && typeof element.closest === "function"
          ? (element.closest(".hidableMore") || element.closest(".hide-more"))
          : null;
        var tabcontent = scope ? scope.getElementsByClassName("tabcontent") : document.getElementsByClassName("tabcontent");
        for (var i = 0; i < tabcontent.length; i++) {
          tabcontent[i].style.display = "none";
          tabcontent[i].style.maxHeight = null;
        }
        var tablinks = scope ? scope.getElementsByClassName("tablinks") : document.getElementsByClassName("tablinks");
        for (var j = 0; j < tablinks.length; j++) { tablinks[j].classList.remove("active"); }
        var target = scope ? scope.querySelector('[id="tab-' + tabName + '"]') : document.getElementById("tab-" + tabName);
        if (target) {
          target.style.display = "block";
          target.style.maxHeight = target.scrollHeight + "px";
        }
        element.classList.add("active");
        updateMoreMaxHeight();
      };
    }

    // ── Custom fonts ─────────────────────────────────────────────────────────
    function initCustomFonts() {
      var fontlist_names = [];
      var fontlist_urls = [];
      var customFonts = storageReadGlobalKey("customFonts") == null ? 0 : Number(storageReadGlobalKey("customFonts"));

      for (var i = 0; i < customFonts; i++) {
        var fn = i + 1;
        $('#custom-font-list ul').append('<li><div class="font-name-added slot-storable" id="font-name-added-' + fn + '"></div><div class="font-url-added slot-storable" id="font-url-added-' + fn + '"></div><div class="delete-font"><div class="icon icon-trash"></div></div></li>');
      }

      function updateCustomFontList() {
        fontlist_names = [];
        fontlist_urls = [];
        $('#custom-font-list ul li').each(function () {
          fontlist_names.push($(this).children('.font-name-added').text());
          fontlist_urls.push($(this).children('.font-url-added').text());
        });
        $.each(fontlist_names, function (i) {
          var rawName = String(fontlist_names[i] || "");
          var quoted = /'([^']+)'/.exec(rawName);
          var sn = quoted ? quoted[1] : rawName.split(',')[0].replace(/"/g, '').trim();
          $('.font-storable').each(function () {
            if ($(this).find("option[value='" + fontlist_names[i] + "']").length === 0) {
              $(this).append('<option value="' + fontlist_names[i] + '">' + sn + '</option>');
            }
          });
        });
        $('.font-storable').each(function () {
          var id = $(this).attr('id');
          if (storageReadByControlId(id)) { $(this).val(storageReadByControlId(id)); }
          if (fontlist_names.indexOf(storageReadByControlId(id)) === -1) { $(this).val("'Open Sans', sans-serif"); }
        });
      }

      if (window.__fontListInitBound) {
        return;
      }
      window.__fontListInitBound = true;

      $('#add-new-font').click(function () {
        var howMany = $('#custom-font-list ul li').length + 1;
        var fname = $('#new-font-name').val().replace("font-family: ", "").replace(";", "");
        var furl = $('#new-font-url').val().replace("<style> ", "").replace(" </style>", "");
        if (fname && furl) {
          $("#new-font-name, #new-font-url").val("");
          $('#custom-font-list ul').append('<li><div class="font-name-added slot-storable" id="font-name-added-' + howMany + '">' + fname + '</div><div class="font-url-added slot-storable" id="font-url-added-' + howMany + '">' + furl + '</div><div class="delete-font"><div class="icon icon-trash"></div></div></li>');
          fontlist_names.push(fname); fontlist_urls.push(furl);
          $('.font-storable').each(function () { $(this).append('<option value="' + fname + '">' + fname + '</option>'); });
          storageWriteGlobalKey("customFonts", howMany);
          storageWriteGlobalKey('font-name-added-' + howMany, fname);
          storageWriteGlobalKey('font-url-added-' + howMany, furl);
          var gcfgH = Number(document.getElementById("global-configuration").style.maxHeight.replace(/px/g, ''));
          document.getElementById("global-configuration").style.maxHeight = gcfgH + 28 + "px";
          var globalMoreSettings = document.getElementById("global-more-settings") || document.getElementById("more-settings");
          if (globalMoreSettings) {
            globalMoreSettings.style.maxHeight = gcfgH + 28 + "px";
          }
        }
      });

      $('#custom-font-list ul').on('click', 'li > .delete-font', function () {
        var howMany = $('#custom-font-list ul li').length - 1;
        $(this).closest('li').remove();
        storageWriteGlobalKey("customFonts", howMany);
        for (var i = 20; i > howMany; i--) {
          storageRemoveGlobalKey('font-name-added-' + i);
          storageRemoveGlobalKey('font-url-added-' + i);
        }
      });

      updateCustomFontList();
    }

    // ── Reset/Export/Import popups ───────────────────────────────────────────
    function initDataHandlers() {
      window.openResetPopup = function () { document.getElementById("reset-all").classList.remove("hide"); };
      window.cancelResetPopup = function () { document.getElementById("reset-all").classList.add("hide"); };
      window.okResetPopup = function () { localStorage.clear(); location.reload(); };
      window.openExportPopup = function () { document.getElementById("export-data").classList.remove("hide"); };
      window.okExportPopup = function () { document.getElementById("export-data").classList.add("hide"); };

      function getLocalStorage() {
        var a = {};
        for (var i = 0; i < localStorage.length; i++) {
          a[localStorage.key(i)] = localStorage.getItem(localStorage.key(i));
        }
        return JSON.stringify(a);
      }

      function writeLocalStorage(data) {
        var o = JSON.parse(data);
        for (var p in o) { if (o.hasOwnProperty(p)) { localStorage.setItem(p, o[p]); } }
        location.reload();
      }

      window.exportData = function () {
        var allData = getLocalStorage();
        var dataInput = document.getElementById("dataInput");
        if (!dataInput) {
          return;
        }
        dataInput.value = allData;
        window.openExportPopup();
        dataInput.select();
        try {
          document.execCommand("copy");
        } catch (e) {
          // Leave the popup open with selected JSON for manual copy.
        }
      };

      (function bindImportHandler() {
        var importInput = document.getElementById('importFile');
        if (!importInput || importInput.getAttribute("data-import-bound-v4") === "true") {
          return;
        }
        importInput.setAttribute("data-import-bound-v4", "true");
        importInput.onchange = function () {
          if (!this.files || !this.files[0]) {
            return;
          }
          var reader = new FileReader();
          reader.onload = function (e) {
            try {
              JSON.parse(e.target.result);
              localStorage.clear();
              writeLocalStorage(e.target.result);
            } catch (error) {
              window.alert("Import failed: invalid JSON backup file.");
            }
          };
          reader.readAsText(this.files[0]);
        };
      })();
    }

    // ── Logo popup helpers ───────────────────────────────────────────────────
    function initLogoHandlers() {
      window.showPreview = function (element) {
        if (element.files.length > 0) {
          var src = URL.createObjectURL(element.files[0]);
          var preview = document.getElementById("logo-file-preview");
          document.getElementById("file-preview").classList.remove("no-image");
          preview.src = src; preview.style.display = "block";
        }
      };

      window.openLogoPopup = function (logo, logo_default) {
        document.getElementById("select-image").classList.remove("hide");
        document.getElementById("file-preview").classList.remove("no-image");
        var preview = document.getElementById("logo-file-preview");
        preview.src = $("#" + logo).attr("src"); preview.style.display = "block";
        $("#logo-file").val("");
        $(".btn-ok").attr("onclick", "okLogoPopup('" + logo + "', '" + logo_default + "')");
        $(".btn-remove").attr('style', logo === logo_default ? 'display: none' : 'display: block');
      };

      window.okLogoPopup = function (logo, logo_default) {
        var file = document.getElementById("logo-file").files[0];
        var popup_preview = $("#logo-file-preview").attr("src");
        var preview = document.getElementById(logo);
        var alt_logo_preview = logo_default.replace("-default", "-preview");

        // bindStorableSave() (control-panel-utils.js) listens for native
        // "change" events via addEventListener to persist .logo-storable src
        // values. jQuery's $(el).change() only dispatches its own synthetic
        // event for non-form elements like <img> — it never reaches that
        // native listener, so the picked logo would apply visually but never
        // actually get saved (confirmed: nothing was written to localStorage
        // after $(preview).change()). Dispatch a real DOM event instead.
        function fireNativeChange(el) {
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }

        function applySrc(dataUrl) {
          preview.src = dataUrl;
          fireNativeChange(preview);
          if (logo === logo_default && $("#" + alt_logo_preview).hasClass('default')) {
            var altPreviewEl = document.getElementById(alt_logo_preview);
            altPreviewEl.setAttribute("src", dataUrl);
            fireNativeChange(altPreviewEl);
          }
          document.getElementById("select-image").classList.add("hide");
        }

        if (file) {
          // Read the picked file into a self-contained base64 data: URL rather
          // than guessing a "../logos/<filename>" path — the file can live
          // anywhere on disk, and only files already sitting in the bundled
          // logos/ folder would ever resolve under that guessed path. A data
          // URL works regardless of the original file's location and survives
          // reload (an object URL from URL.createObjectURL would not).
          var reader = new FileReader();
          reader.onload = function (e) {
            applySrc(e.target.result);
          };
          reader.readAsDataURL(file);
        } else if (!popup_preview) {
          applySrc($("#" + logo_default).attr("src"));
        } else {
          document.getElementById("select-image").classList.add("hide");
        }
      };

      window.cancelLogoPopup = function () { document.getElementById("select-image").classList.add("hide"); };

      window.removeLogoPopup = function () {
        var p = document.getElementById("logo-file-preview");
        document.getElementById("file-preview").classList.add("no-image");
        $("#logo-file").val(""); p.src = ""; p.style.display = "none";
      };
    }

    // ── Visual state and time helpers ────────────────────────────────────────
    window.updateMoreMaxHeight = function () {
      var more = document.getElementsByClassName("more");
      for (var i = 0; i < more.length; i++) {
        if (more[i].nextElementSibling && more[i].nextElementSibling.style.maxHeight) {
          more[i].nextElementSibling.style.maxHeight = more[i].nextElementSibling.scrollHeight + "px";
        }
      }
    };

    // Run all shared initializations
    bindAccordionAndMoreHandlers();
    initTheme();
    initTabs();
    initCustomFonts();
    initDataHandlers();
    initLogoHandlers();
  }

  window.ControlPanelRuntimeV4 = {
    ensureSharedHandlers: initializeSharedHandlers
  };
})();
