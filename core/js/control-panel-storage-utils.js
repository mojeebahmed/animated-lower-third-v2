(function () {
  // Centralized localStorage migration and scoped-key access helpers.
  var stats = {
    scannedLegacyKeys: 0,
    migratedLegacyKeys: 0,
    fallbackReadsTotal: 0,
    fallbackReadsByKey: {},
    scannedLegacyGlobalKeys: 0,
    migratedLegacyGlobalKeys: 0,
    globalFallbackReadsTotal: 0,
    globalFallbackReadsByKey: {}
  };

  function toScopedGlobalKey(key) {
    var raw = String(key || "");
    var fontNameMatch = /^font-name-added-(\d+)$/.exec(raw);
    var fontUrlMatch = /^font-url-added-(\d+)$/.exec(raw);
    if (raw === "theme") {
      return "globals.theme";
    }
    if (raw === "customFonts") {
      return "globals.customFonts";
    }
    if (fontNameMatch) {
      return "globals.fontNameAdded." + fontNameMatch[1];
    }
    if (fontUrlMatch) {
      return "globals.fontUrlAdded." + fontUrlMatch[1];
    }
    return null;
  }

  function toScopedSettingsKey(controlId) {
    var match = /^alt-(\d+)-(.+)$/.exec(String(controlId || ""));
    var suffix;
    if (!match) {
      return null;
    }
    suffix = String(match[2] || "").replace(/-([a-z0-9])/g, function (_, ch) {
      return ch.toUpperCase();
    });
    return "slots.slot-" + match[1] + ".settings." + suffix;
  }

  function storageReadByControlId(controlId) {
    var scopedKey = toScopedSettingsKey(controlId);
    var scopedValue;
    var legacyValue;
    if (!scopedKey) {
      return localStorage.getItem(controlId);
    }
    scopedValue = localStorage.getItem(scopedKey);
    if (scopedValue !== null) {
      return scopedValue;
    }
    legacyValue = localStorage.getItem(controlId);
    if (legacyValue !== null) {
      stats.fallbackReadsTotal += 1;
      stats.fallbackReadsByKey[controlId] = (stats.fallbackReadsByKey[controlId] || 0) + 1;
      if (!window.__legacyScopedReadLogged) {
        window.__legacyScopedReadLogged = {};
      }
      if (!window.__legacyScopedReadLogged[controlId]) {
        window.__legacyScopedReadLogged[controlId] = true;
        console.info("[Storage] Using legacy key fallback:", controlId, "->", scopedKey);
      }
      return legacyValue;
    }
    return null;
  }

  function storageWriteByControlId(controlId, value) {
    var scopedKey = toScopedSettingsKey(controlId);
    if (!scopedKey) {
      localStorage.setItem(controlId, value);
      return;
    }
    localStorage.setItem(scopedKey, value);
  }

  function storageReadGlobalKey(key) {
    var scopedKey = toScopedGlobalKey(key);
    var scopedValue;
    var legacyValue;
    if (!scopedKey) {
      return localStorage.getItem(key);
    }
    scopedValue = localStorage.getItem(scopedKey);
    if (scopedValue !== null) {
      return scopedValue;
    }
    legacyValue = localStorage.getItem(key);
    if (legacyValue !== null) {
      stats.globalFallbackReadsTotal += 1;
      stats.globalFallbackReadsByKey[key] = (stats.globalFallbackReadsByKey[key] || 0) + 1;
      if (!window.__legacyScopedGlobalReadLogged) {
        window.__legacyScopedGlobalReadLogged = {};
      }
      if (!window.__legacyScopedGlobalReadLogged[key]) {
        window.__legacyScopedGlobalReadLogged[key] = true;
        console.info("[Storage] Using legacy global fallback:", key, "->", scopedKey);
      }
      return legacyValue;
    }
    return null;
  }

  function storageWriteGlobalKey(key, value) {
    var scopedKey = toScopedGlobalKey(key);
    if (!scopedKey) {
      localStorage.setItem(key, value);
      return;
    }
    localStorage.setItem(scopedKey, value);
  }

  function storageRemoveGlobalKey(key) {
    var scopedKey = toScopedGlobalKey(key);
    if (scopedKey) {
      localStorage.removeItem(scopedKey);
    }
    localStorage.removeItem(key);
  }

  function migrateLegacySlotSettings() {
    var toMigrate = [];
    var i;
    var key;
    var scopedKey;
    var moved = 0;
    for (i = 0; i < localStorage.length; i++) {
      key = localStorage.key(i);
      scopedKey = toScopedSettingsKey(key);
      if (scopedKey) {
        toMigrate.push({ legacy: key, scoped: scopedKey });
      }
    }
    stats.scannedLegacyKeys = toMigrate.length;
    toMigrate.forEach(function (entry) {
      if (localStorage.getItem(entry.scoped) === null) {
        localStorage.setItem(entry.scoped, localStorage.getItem(entry.legacy));
        moved += 1;
      }
    });
    stats.migratedLegacyKeys = moved;
    if (moved > 0) {
      console.info("[Storage] Migrated legacy slot settings to scoped keys:", moved);
    }
  }

  function migrateLegacyGlobalSettings() {
    var toMigrate = [];
    var i;
    var key;
    var scopedKey;
    var moved = 0;
    for (i = 0; i < localStorage.length; i++) {
      key = localStorage.key(i);
      scopedKey = toScopedGlobalKey(key);
      if (scopedKey) {
        toMigrate.push({ legacy: key, scoped: scopedKey });
      }
    }
    stats.scannedLegacyGlobalKeys = toMigrate.length;
    toMigrate.forEach(function (entry) {
      if (localStorage.getItem(entry.scoped) === null) {
        localStorage.setItem(entry.scoped, localStorage.getItem(entry.legacy));
        moved += 1;
      }
    });
    stats.migratedLegacyGlobalKeys = moved;
    if (moved > 0) {
      console.info("[Storage] Migrated legacy global settings to scoped keys:", moved);
    }
  }

  function getStorageMigrationReport() {
    return {
      scannedLegacyKeys: stats.scannedLegacyKeys,
      migratedLegacyKeys: stats.migratedLegacyKeys,
      fallbackReadsTotal: stats.fallbackReadsTotal,
      fallbackReadsByKey: Object.assign({}, stats.fallbackReadsByKey),
      scannedLegacyGlobalKeys: stats.scannedLegacyGlobalKeys,
      migratedLegacyGlobalKeys: stats.migratedLegacyGlobalKeys,
      globalFallbackReadsTotal: stats.globalFallbackReadsTotal,
      globalFallbackReadsByKey: Object.assign({}, stats.globalFallbackReadsByKey)
    };
  }

  function getPhase5MigrationReport() {
    return getStorageMigrationReport();
  }

  window.ControlPanelStorageUtils = {
    toScopedGlobalKey: toScopedGlobalKey,
    toScopedSettingsKey: toScopedSettingsKey,
    storageReadByControlId: storageReadByControlId,
    storageWriteByControlId: storageWriteByControlId,
    storageReadGlobalKey: storageReadGlobalKey,
    storageWriteGlobalKey: storageWriteGlobalKey,
    storageRemoveGlobalKey: storageRemoveGlobalKey,
    migrateLegacySlotSettings: migrateLegacySlotSettings,
    migrateLegacyGlobalSettings: migrateLegacyGlobalSettings,
    getStorageMigrationReport: getStorageMigrationReport,
    getPhase5MigrationReport: getPhase5MigrationReport
  };
})();
