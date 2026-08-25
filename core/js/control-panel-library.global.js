(function () {
  // ── Content Library ────────────────────────────────────────────────────
  // A global, LT-independent list of saved people/text entries. Phase 1 of
  // CONTENT-LIBRARY-PLAN.md: CRUD only, no LT integration yet (that's a
  // later phase — LT slots don't reference these entries yet).
  //
  // Storage: a single JSON array under "globals.library.entries". This is a
  // brand-new key with no legacy counterpart, so it's read/written directly
  // (no toScopedGlobalKey translation needed, unlike the older global keys
  // control-panel-storage-utils.js migrates).
  var STORAGE_KEY = "globals.library.entries";
  var editingId = null; // non-null while the form is editing an existing entry

  function readEntries() {
    var raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_err) {
      return [];
    }
  }

  function writeEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    // Same-page notification for every LT's entry picker (CONTENT-LIBRARY-PLAN.md
    // phase 3+) to re-read the library and refresh its <option>s/display — this
    // page IS both the library editor and the LT panels, so a same-document
    // CustomEvent is enough; no storage-event/cross-window sync needed here
    // (that's what bootstrap-browser.js's syncLibrary() is for, in the browser
    // source document).
    window.dispatchEvent(new CustomEvent("library:changed"));
  }

  function makeId() {
    return "lib-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  // Phase 5 (CONTENT-LIBRARY-PLAN.md): lets an LT's inline "edit selected
  // entry" affordance update a library entry directly, without going through
  // this module's own add/edit form. Returns false if the id no longer
  // exists (e.g. it was deleted from elsewhere in the meantime).
  function updateEntry(id, fields) {
    var found = false;
    var entries = readEntries().map(function (entry) {
      if (entry.id !== id) {
        return entry;
      }
      found = true;
      return Object.assign({}, entry, fields || {}, { updatedAt: Date.now() });
    });
    if (!found) {
      return false;
    }
    writeEntries(entries);
    return true;
  }

  // Phase 5: an LT's "+" (add new entry) button calls this to open the
  // Library section and land on a blank add form, rather than duplicating
  // an add UI on the LT itself. Dispatches "library:openAddForm" for
  // initLibrary() below to handle (resetting/focusing its own form) — kept
  // as an event rather than a direct call so this function doesn't need
  // access to initLibrary()'s closure state (editingId, resetForm, etc).
  function focusAddForm() {
    var accordion = document.querySelector("#library-panel > .accordion");
    var content = document.getElementById("library-content");
    var panel = document.getElementById("library-panel");

    if (accordion && content && !content.style.maxHeight) {
      accordion.click();
    }
    if (panel && typeof panel.scrollIntoView === "function") {
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    window.dispatchEvent(new CustomEvent("library:openAddForm"));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initLibrary() {
    var list = document.getElementById("library-list");
    var emptyMessage = document.getElementById("library-empty-message");
    var nameInput = document.getElementById("library-name-input");
    var infoInput = document.getElementById("library-info-input");
    var saveBtn = document.getElementById("library-save-btn");
    var cancelBtn = document.getElementById("library-cancel-btn");

    if (!list || !nameInput || !infoInput || !saveBtn || !cancelBtn) {
      return;
    }

    function resetForm() {
      editingId = null;
      nameInput.value = "";
      infoInput.value = "";
      saveBtn.title = "Add entry";
      saveBtn.innerHTML = '<div class="icon-btn icon icon-plus"></div>';
      cancelBtn.classList.add("hide");
      Array.prototype.forEach.call(list.querySelectorAll(".library-entry.editing"), function (el) {
        el.classList.remove("editing");
      });
    }

    var content = document.getElementById("library-content");

    function refreshAccordionHeight() {
      // The accordion (bindAccordionAndMoreHandlers in control-panel-runtime-v4.js)
      // fixes max-height to scrollHeight at the moment it's opened. Adding,
      // editing, or deleting an entry while it's already open changes that
      // height — recompute it so content doesn't get clipped, mirroring the
      // same fix already applied for the custom-fonts list.
      if (content && content.style.maxHeight) {
        content.style.maxHeight = content.scrollHeight + "px";
      }
    }

    function render() {
      var entries = readEntries();
      list.innerHTML = "";
      emptyMessage.style.display = entries.length ? "none" : "block";

      entries.forEach(function (entry) {
        var li = document.createElement("li");
        var deleteTimer;
        li.className = "library-entry";
        li.setAttribute("data-entry-id", entry.id);
        if (entry.id === editingId) {
          li.classList.add("editing");
        }
        li.innerHTML =
          '<div class="library-entry-text">' +
            '<span class="library-entry-name">' + escapeHtml(entry.name) + '</span>' +
            '<span class="library-entry-info">' + escapeHtml(entry.info) + '</span>' +
          '</div>' +
          '<div class="library-entry-edit" title="Edit"><div class="icon-btn icon icon-pen"></div></div>' +
          '<div class="library-entry-delete" title="Hold to delete"><div class="icon-btn icon icon-trash"></div></div>';

        li.querySelector(".library-entry-edit").addEventListener("click", function () {
          editingId = entry.id;
          nameInput.value = entry.name || "";
          infoInput.value = entry.info || "";
          saveBtn.title = "Save changes";
          saveBtn.innerHTML = '<div class="icon-btn icon icon-check"></div>';
          cancelBtn.classList.remove("hide");
          render();
          nameInput.focus();
        });

        // Hold-to-delete, matching the memory-slot gesture elsewhere in this
        // app — deleting a library entry is more consequential than deleting
        // a memory slot (it cascades to every LT slot referencing it once
        // that integration lands), so a deliberate hold is worth keeping.
        var deleteBtn = li.querySelector(".library-entry-delete");
        deleteBtn.addEventListener("mousedown", function () {
          li.classList.add("deleting");
          deleteTimer = setTimeout(function () {
            var remaining = readEntries().filter(function (e) { return e.id !== entry.id; });
            writeEntries(remaining);
            if (editingId === entry.id) {
              resetForm();
            }
            render();
          }, 600);
        });
        deleteBtn.addEventListener("mouseup", function () {
          clearTimeout(deleteTimer);
          li.classList.remove("deleting");
        });
        deleteBtn.addEventListener("mouseleave", function () {
          clearTimeout(deleteTimer);
          li.classList.remove("deleting");
        });

        list.appendChild(li);
      });

      refreshAccordionHeight();
    }

    saveBtn.addEventListener("click", function () {
      var name = nameInput.value.trim();
      var info = infoInput.value.trim();
      var entries;
      var now;

      if (!name && !info) {
        return;
      }

      entries = readEntries();
      now = Date.now();

      if (editingId) {
        entries = entries.map(function (entry) {
          if (entry.id !== editingId) {
            return entry;
          }
          return Object.assign({}, entry, { name: name, info: info, updatedAt: now });
        });
      } else {
        entries.push({
          id: makeId(),
          type: "person",
          name: name,
          info: info,
          createdAt: now,
          updatedAt: now
        });
      }

      writeEntries(entries);
      resetForm();
      render();
    });

    cancelBtn.addEventListener("click", resetForm);

    // Re-render on "library:changed" too, not just after this module's own
    // add/edit/delete handlers above — nothing else currently writes to the
    // library, but every LT's entry picker already listens for this event,
    // and this module dispatching it without listening to it itself would be
    // an asymmetry (and does matter for tests seeding entries directly).
    window.addEventListener("library:changed", render);

    // An LT's "+" button (focusAddForm() above) dispatches this once the
    // section is open/scrolled into view — reset out of any in-progress edit
    // back to a blank add form, so a new entry never lands on top of
    // whatever was being edited.
    window.addEventListener("library:openAddForm", function () {
      resetForm();
      render();
      nameInput.focus();
    });

    render();
  }

  window.ControlPanelLibrary = {
    readEntries: readEntries,
    updateEntry: updateEntry,
    focusAddForm: focusAddForm
  };

  initLibrary();
})();
