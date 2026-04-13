(function () {
  function createStateStore(initialState) {
    var state = deepClone(initialState);
    var listeners = [];

    function notify() {
      listeners.forEach(function (listener) {
        listener(state);
      });
    }

    return {
      getState: function () {
        return state;
      },
      subscribe: function (listener) {
        listeners.push(listener);
        listener(state);
        return function () {
          listeners = listeners.filter(function (item) {
            return item !== listener;
          });
        };
      },
      replace: function (nextState) {
        state = deepClone(nextState);
        notify();
      },
      updateSlot: function (slotId, patch) {
        state = {
          global: state.global || {},
          slots: state.slots.map(function (slot) {
            if (slot.id !== slotId) {
              return slot;
            }
            return {
              id: slot.id,
              componentId: patch.componentId || slot.componentId,
              styleId: patch.styleId || slot.styleId,
              settings: Object.assign({}, slot.settings || {}, patch.settings || {}),
              styleSettings: Object.assign({}, slot.styleSettings || {}, patch.styleSettings || {})
            };
          })
        };
        notify();
      }
    };
  }

  function createEventBus(channelName) {
    var handlers = {};
    var channel = new BroadcastChannel(channelName);

    function emitLocal(type, payload) {
      if (!handlers[type]) {
        return;
      }
      handlers[type].forEach(function (callback) {
        callback(payload);
      });
    }

    channel.onmessage = function (event) {
      var message = event.data;
      if (!message || !message.type) {
        return;
      }
      emitLocal(message.type, message.payload);
    };

    return {
      on: function (type, callback) {
        if (!handlers[type]) {
          handlers[type] = [];
        }
        handlers[type].push(callback);
        return function () {
          handlers[type] = handlers[type].filter(function (item) {
            return item !== callback;
          });
        };
      },
      emit: function (type, payload) {
        emitLocal(type, payload);
        channel.postMessage({ type: type, payload: payload });
      }
    };
  }

  function createPluginRegistry() {
    var manifest = window.ModularPluginManifest || { components: [], styles: [] };
    var components = window.ModularComponents || {};
    var styles = window.ModularStyles || {};
    var loadedCss = {};

    return {
      listComponents: function () {
        return manifest.components.slice();
      },
      listStyles: function () {
        return manifest.styles.slice();
      },
      getComponent: function (id) {
        return components[id] || null;
      },
      getStyle: function (id) {
        return styles[id] || null;
      },
      ensureCss: function (href) {
        if (!href || loadedCss[href]) {
          return;
        }
        var link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
        loadedCss[href] = true;
      }
    };
  }

  function createRendererHost(rootElement, registry) {
    var mountedSlots = {};

    function unmountSlot(slotId) {
      if (!mountedSlots[slotId]) {
        return;
      }
      var mounted = mountedSlots[slotId];
      if (mounted.style && mounted.style.remove) {
        mounted.style.remove(mounted.componentRoot, mounted.context);
      }
      if (mounted.component && mounted.component.unmount) {
        mounted.component.unmount(mounted.slotFrame, mounted.componentRoot, mounted.context);
      }
      mounted.slotFrame.remove();
      delete mountedSlots[slotId];
    }

    function mountSlot(slotConfig) {
      var component = registry.getComponent(slotConfig.componentId);
      var style = registry.getStyle(slotConfig.styleId);

      if (!component) {
        throw new Error("Unknown component plugin: " + slotConfig.componentId);
      }
      if (!style) {
        throw new Error("Unknown style plugin: " + slotConfig.styleId);
      }

      if (component.manifest && component.manifest.cssPath) {
        registry.ensureCss(component.manifest.cssPath);
      }
      if (style.manifest && style.manifest.cssPath) {
        registry.ensureCss(style.manifest.cssPath);
      }

      var slotFrame = document.createElement("section");
      slotFrame.className = "plugin-slot";
      slotFrame.setAttribute("data-slot-id", slotConfig.id);
      rootElement.appendChild(slotFrame);

      var context = {
        slotId: slotConfig.id,
        componentId: slotConfig.componentId,
        styleId: slotConfig.styleId
      };

      var componentRoot = component.mount(slotFrame, slotConfig.settings || {}, context);
      if (style.apply) {
        style.apply(componentRoot, slotConfig.styleSettings || {}, context);
      }

      mountedSlots[slotConfig.id] = {
        slotConfig: slotConfig,
        slotFrame: slotFrame,
        componentRoot: componentRoot,
        component: component,
        style: style,
        context: context
      };
    }

    function updateSlot(slotConfig) {
      var mounted = mountedSlots[slotConfig.id];
      if (!mounted) {
        mountSlot(slotConfig);
        return;
      }

      var changedPlugin =
        mounted.slotConfig.componentId !== slotConfig.componentId ||
        mounted.slotConfig.styleId !== slotConfig.styleId;

      if (changedPlugin) {
        unmountSlot(slotConfig.id);
        mountSlot(slotConfig);
        return;
      }

      if (mounted.component.update) {
        mounted.component.update(mounted.componentRoot, slotConfig.settings || {}, mounted.context);
      }
      if (mounted.style.update) {
        mounted.style.update(mounted.componentRoot, slotConfig.styleSettings || {}, mounted.context);
      }

      mounted.slotConfig = slotConfig;
    }

    return {
      render: function (state) {
        var nextIds = {};
        state.slots.forEach(function (slot) {
          nextIds[slot.id] = true;
        });

        Object.keys(mountedSlots).forEach(function (slotId) {
          if (!nextIds[slotId]) {
            unmountSlot(slotId);
          }
        });

        state.slots.forEach(function (slot) {
          updateSlot(slot);
        });
      }
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  window.ModularRuntime = {
    createStateStore: createStateStore,
    createEventBus: createEventBus,
    createPluginRegistry: createPluginRegistry,
    createRendererHost: createRendererHost
  };
})();
