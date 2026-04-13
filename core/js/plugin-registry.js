export async function createPluginRegistry(manifestUrl) {
  const registry = {
    baseUrl: new URL(".", manifestUrl),
    componentIds: [],
    styleIds: [],
    componentManifests: new Map(),
    styleManifests: new Map(),
    componentModules: new Map(),
    styleModules: new Map(),
    loadedCss: new Set()
  };

  const rootManifest = await fetchJson(manifestUrl);
  registry.componentIds = Array.isArray(rootManifest.components) ? rootManifest.components : [];
  registry.styleIds = Array.isArray(rootManifest.styles) ? rootManifest.styles : [];

  await Promise.all([
    ...registry.componentIds.map((id) => loadComponentManifest(registry, id)),
    ...registry.styleIds.map((id) => loadStyleManifest(registry, id))
  ]);

  return {
    listComponents: () => [...registry.componentIds],
    listStyles: () => [...registry.styleIds],
    getComponentManifest: (componentId) => registry.componentManifests.get(componentId),
    getStyleManifest: (styleId) => registry.styleManifests.get(styleId),
    loadComponentModule: async (componentId) => loadComponentModule(registry, componentId),
    loadStyleModule: async (styleId) => loadStyleModule(registry, styleId),
    ensureCss: (cssUrl) => ensureCss(registry, cssUrl),
    ensureComponentCss: async (componentId) => {
      const manifest = registry.componentManifests.get(componentId);
      if (!manifest || !manifest.cssEntry) {
        return;
      }
      ensureCss(registry, manifest.cssUrl);
    },
    ensureStyleCss: async (styleId) => {
      const manifest = registry.styleManifests.get(styleId);
      if (!manifest || !manifest.cssEntry) {
        return;
      }
      ensureCss(registry, manifest.cssUrl);
    }
  };
}

async function loadComponentManifest(registry, componentId) {
  const manifestPath = `components/${componentId}/component.manifest.json`;
  const manifestUrl = new URL(manifestPath, registry.baseUrl);
  const manifest = await fetchJson(manifestUrl);
  const normalized = {
    ...manifest,
    manifestUrl,
    moduleUrl: new URL(manifest.renderEntry, manifestUrl),
    cssUrl: manifest.cssEntry ? new URL(manifest.cssEntry, manifestUrl) : null
  };
  registry.componentManifests.set(componentId, normalized);
}

async function loadStyleManifest(registry, styleId) {
  const manifestPath = `styles/${styleId}/style.manifest.json`;
  const manifestUrl = new URL(manifestPath, registry.baseUrl);
  const manifest = await fetchJson(manifestUrl);
  const normalized = {
    ...manifest,
    manifestUrl,
    moduleUrl: manifest.runtimeEntry ? new URL(manifest.runtimeEntry, manifestUrl) : null,
    cssUrl: manifest.cssEntry ? new URL(manifest.cssEntry, manifestUrl) : null
  };
  registry.styleManifests.set(styleId, normalized);
}

async function loadComponentModule(registry, componentId) {
  if (registry.componentModules.has(componentId)) {
    return registry.componentModules.get(componentId);
  }

  const manifest = registry.componentManifests.get(componentId);
  if (!manifest) {
    throw new Error(`Unknown component plugin: ${componentId}`);
  }

  const module = await import(manifest.moduleUrl.href);
  registry.componentModules.set(componentId, module);
  return module;
}

async function loadStyleModule(registry, styleId) {
  if (registry.styleModules.has(styleId)) {
    return registry.styleModules.get(styleId);
  }

  const manifest = registry.styleManifests.get(styleId);
  if (!manifest || !manifest.moduleUrl) {
    return null;
  }

  const module = await import(manifest.moduleUrl.href);
  registry.styleModules.set(styleId, module);
  return module;
}

function ensureCss(registry, cssUrl) {
  const href = cssUrl.href;
  if (registry.loadedCss.has(href)) {
    return;
  }

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
  registry.loadedCss.add(href);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }
  return response.json();
}
