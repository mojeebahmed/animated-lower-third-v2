export function createRendererHost(rootElement, registry) {
  const slots = new Map();

  return {
    async render(state) {
      const nextIds = new Set(state.slots.map((slot) => slot.id));

      for (const [slotId, mounted] of slots.entries()) {
        if (!nextIds.has(slotId)) {
          mounted.unmount();
          slots.delete(slotId);
        }
      }

      for (const slotConfig of state.slots) {
        if (!slots.has(slotConfig.id)) {
          const mounted = await mountSlot(rootElement, registry, slotConfig);
          slots.set(slotConfig.id, mounted);
          continue;
        }

        const mounted = slots.get(slotConfig.id);
        await mounted.update(slotConfig);
      }
    }
  };
}

async function mountSlot(rootElement, registry, slotConfig) {
  await registry.ensureComponentCss(slotConfig.componentId);
  await registry.ensureStyleCss(slotConfig.styleId);

  const componentManifest = registry.getComponentManifest(slotConfig.componentId);
  const styleManifest = registry.getStyleManifest(slotConfig.styleId);

  const componentModule = await registry.loadComponentModule(slotConfig.componentId);
  const styleModule = await registry.loadStyleModule(slotConfig.styleId);

  if (styleManifest && Array.isArray(styleManifest.targetComponents)) {
    if (!styleManifest.targetComponents.includes(slotConfig.componentId)) {
      throw new Error(
        `Style ${slotConfig.styleId} is not compatible with component ${slotConfig.componentId}`
      );
    }
  }

  const slotFrame = document.createElement("section");
  slotFrame.className = "plugin-slot";
  slotFrame.dataset.slotId = slotConfig.id;
  rootElement.appendChild(slotFrame);

  const context = {
    slotId: slotConfig.id,
    componentManifest,
    styleManifest
  };

  const componentRoot = componentModule.mount(slotFrame, slotConfig.settings, context);
  if (styleModule && styleModule.apply) {
    styleModule.apply(componentRoot, slotConfig.styleSettings || {}, context);
  }

  return {
    async update(nextConfig) {
      if (
        nextConfig.componentId !== slotConfig.componentId ||
        nextConfig.styleId !== slotConfig.styleId
      ) {
        this.unmount();
        const remounted = await mountSlot(rootElement, registry, nextConfig);
        Object.assign(this, remounted);
        return;
      }

      if (componentModule.update) {
        componentModule.update(componentRoot, nextConfig.settings, context);
      }
      if (styleModule && styleModule.update) {
        styleModule.update(componentRoot, nextConfig.styleSettings || {}, context);
      }

      slotConfig = nextConfig;
    },
    unmount() {
      if (styleModule && styleModule.remove) {
        styleModule.remove(componentRoot, context);
      }
      if (componentModule.unmount) {
        componentModule.unmount(slotFrame, componentRoot, context);
      }
      slotFrame.remove();
    }
  };
}
