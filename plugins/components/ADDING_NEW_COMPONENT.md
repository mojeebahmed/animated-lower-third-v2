# How to Add a New Component

This guide explains how to create a new independent lower third component for the modular plugin system.

## Prerequisites

- Understand the modular plugin architecture in `/core/js/modular-runtime.global.js`
- Familiarity with JavaScript closures and the IIFE pattern
- Knowledge of CSS custom properties (CSS variables)
- Understanding of event-driven architecture

## Step 1: Create Component Folder Structure

```
plugins/components/lower-thirds/
└── your-component-name/          # kebab-case naming
    ├── component/
    │   ├── render.global.js       # Core component logic (mount/update/unmount)
    │   └── render.css             # Component-specific layout CSS
    ├── control-panel/
    │   ├── panel.global.js        # HTML template + control logic (controllerFactory)
    │   ├── panel.css              # Control-panel UI styling for this component
    │   └── cp-icons.css           # Icon styles used by this component
    └── README.md                  # Component documentation
```

Both existing components register a `controllerFactory` on their
`window.ModularPanels[id]` entry instead of a separate control-logic
file — this is the current pattern (an earlier, separate
`control-panel-modular.global.js` per component was removed; see
Step 4).

## Step 2: Implement Component Renderer

**File**: `component/render.global.js`

```javascript
(function () {
  window.ModularComponents = window.ModularComponents || {};

  // Extract slot number from context (e.g., 'slot-1' -> '1')
  function getSlotNumber(context) {
    var slotId = context && context.slotId ? context.slotId : "slot-1";
    var match = /slot-(\d+)/.exec(slotId);
    return match ? match[1] : "1";
  }

  // MOUNT: Create component DOM and inject into container
  function mount(container, settings, context) {
    var slotNumber = getSlotNumber(context);
    var root = document.createElement("article"); // semantic HTML
    root.className = "component-your-name alt left style-1 hide-anim";
    root.id = "lower-third-" + slotNumber;
    
    // Build your component's HTML structure
    root.innerHTML = 
      '<div class="your-content">' +
      '  <!-- your markup -->' +
      '</div>';

    container.appendChild(root);
    update(root, settings || {});
    return root;
  }

  // UPDATE: Refresh display when properties change
  function update(root, settings) {
    // Extract settings
    var property1 = (settings.property1 || "").trim();
    var property2 = settings.property2 || "default";
    
    // Update DOM elements
    var element = root.querySelector(".your-selector");
    element.textContent = property1;
    
    // Apply CSS classes for styling
    var styleNum = String(settings.style || "1");
    root.classList.remove("style-1", "style-2", "style-3");
    root.classList.add("style-" + styleNum);
    
    // Set CSS variables for style plugins
    if (settings.color) {
      root.style.setProperty("--yc-color", settings.color);
    }
  }

  // UNMOUNT: Cleanup when removed
  function unmount(container) {
    container.innerHTML = "";
  }

  // Register component globally
  window.ModularComponents["your-component-name"] = {
    manifest: {
      id: "your-component-name",
      name: "Your Component Name",
      cssPath: "../plugins/components/lower-thirds/your-component-name/component/render.css"
    },
    mount: mount,
    update: update,
    unmount: unmount
  };
})();
```

**Key Points**:
- Use IIFE to avoid global namespace pollution
- Implement all three functions: `mount()`, `update()`, `unmount()`
- Use semantic HTML elements (article, section, div)
- Apply CSS classes for styling variants
- Set CSS variables for dynamic properties  
- Slot-aware: use `slotNumber` in element IDs

## Step 3: Create Component CSS

**File**: `component/render.css`

```css
/* Minimal layout CSS - styling delegated to style plugins */

.component-your-name {
  box-sizing: border-box;
  position: absolute;
  bottom: var(--yc-margin-v, 4rem);
  left: 0;
  right: 0;
  width: 100%;
  padding: 0 var(--yc-margin-h, 4rem);
}

/* Layout structure for your component */
.component-your-name .content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.component-your-name.hide-anim {
  display: none; /* Hidden by default */
}

/* Style variant classes - visual styling in style plugins */
.component-your-name.style-1 { /* Styling applied by style plugin */ }
.component-your-name.style-2 { /* Styling applied by style plugin */ }
.component-your-name.style-3 { /* Styling applied by style plugin */ }

/* Alignment variants (if applicable) */
.component-your-name.left { text-align: left; }
.component-your-name.center { text-align: center; }
.component-your-name.right { text-align: right; }
```

**Key Points**:
- Minimal CSS - keep styling in style plugins
- Use CSS variables for dynamic values
- Include style-1, style-2, style-3 class placeholders
- Hide-anim class for initial state

## Step 4: Create the Control Panel Template + Controller

**File**: `control-panel/panel.global.js` — this single file does both
jobs: it registers the panel's HTML template *and* its control logic,
via a `controllerFactory`. (An earlier version of this system used a
separate `control-panel-modular.global.js` per component with a
double-load guard and slot-scoped globals; that pattern was replaced —
`controllerFactory` receives its own scoped `context` instead, so there's
no global namespacing to manage.)

Choose a **slot number** for your component (1 for a single-person-style
slot, 2 for a two-person-style slot, 3+ for anything new).

```javascript
(function () {
  window.ModularPanels = window.ModularPanels || {};

  window.ModularPanels["your-component-name"] = {
    baseSlotIndex: 1,             // default slot this component occupies
    cssPaths: [
      "../plugins/components/lower-thirds/your-component-name/control-panel/panel.css",
      "../plugins/components/lower-thirds/your-component-name/control-panel/cp-icons.css"
    ],
    html: `<div id="alt-X-config-content">
      <label class="switch">
        <input class="checkbox-storable" type="checkbox" id="lower-thirds-switchX">
        <span class="slider round"></span>
      </label>
      <label class="config-btn preview-btn">
        <input class="checkbox-storable" type="checkbox" id="alt-X-preview">
        <div class="icon-btn icon icon-search"></div>
      </label>
      <div class="drag-handle">
        <div class="alt-number-icon">X</div>
        <div id="alt-X-title" class="renameable title-storable">Component Title</div>
      </div>
      <label class="accordion"></label>
      <div class="hidable">
        <div class="grid-container">
          <div class="grid-row">
            <!-- Your form controls here -->
            <input class="storable" type="text" id="alt-X-property1" placeholder="Property 1">
            <label class="config-btn">
              <input class="checkbox-storable" type="checkbox" id="alt-X-property2">
              <div class="icon-btn icon">Property 2</div>
            </label>
          </div>
        </div>
      </div>
    </div>`,

    // Called once per mounted slot instance. `context.container` is this
    // slot's root element (already filled with the `html` above);
    // `context.slotIndex` is the numeric slot this instance occupies.
    // Must return { dispose(), context } — `dispose()` runs on unmount
    // (or hot re-render) and must remove every listener this factory added.
    controllerFactory: function (context) {
      var container = context && context.container;
      var slotIndex = context && context.slotIndex ? context.slotIndex : 1;
      var runtime = window.ModularRuntime;
      var bus = runtime.getCachedEventBus
        ? runtime.getCachedEventBus("obs-lower-thirds-modular")
        : runtime.createEventBus("obs-lower-thirds-modular");
      var listeners = [];

      function queryBySuffix(suffix) {
        return container ? container.querySelector('[id$="' + suffix + '"]') : null;
      }

      function bind(el, eventName, handler) {
        if (!el || typeof el.addEventListener !== "function") return;
        el.addEventListener(eventName, handler);
        listeners.push(function () { el.removeEventListener(eventName, handler); });
      }

      function getAppearance() {
        return {
          style: queryBySuffix("-style") ? queryBySuffix("-style").value : "1",
          property1: queryBySuffix("-property1") ? queryBySuffix("-property1").value : "",
          property2: !!(queryBySuffix("-property2") && queryBySuffix("-property2").checked)
        };
      }

      function apply() {
        bus.emit("slot/update", { slotId: "slot-" + slotIndex, patch: getAppearance() });
      }

      bind(queryBySuffix("-property1"), "input", apply);
      bind(queryBySuffix("-property2"), "change", apply);

      return {
        dispose: function () {
          while (listeners.length) { listeners.pop()(); }
          return null;
        },
        context: context
      };
    }
  };
})();
```

**Key Points**:
- Everything is scoped to `context` and closures inside
  `controllerFactory` — no slot-number-suffixed globals, no double-load
  guard needed, since each mounted instance gets its own factory call.
- `queryBySuffix()` (matching on `[id$="-suffix"]`) is how the existing
  components find their own inputs without hardcoding the slot number
  into every selector — copy this pattern.
- Every `addEventListener` added in the factory must be undone in the
  returned `dispose()`, or re-mounting the slot leaks listeners.
- Use `.storable` (and `.checkbox-storable`, `.radio-storable`,
  `.select-settings-storable`) classes on inputs for automatic
  localStorage persistence — see `core/js/control-panel-utils.js`.
- Publish changes via `bus.emit("slot/update", { slotId, patch })` — the
  browser source's `bootstrap-browser.js` picks these up over
  BroadcastChannel + the localStorage relay.

## Step 5: Create Control Panel CSS

**File**: `control-panel/panel.css`

Contains only this component's control-panel rules (no browser-source
rules — those belong in `component/render.css`). You can:
1. **Duplicate and adapt** from an existing component (recommended —
   keeps components independent of each other).
2. **Reference shared framework styles** from `common/css/style-control_panel.css`
   for generic chrome (accordions, buttons, grid layout) and add only
   what's specific to your component here.

## Step 6: Create Component README

**File**: `README.md`

Document:
- What the component does
- Directory structure and file purposes
- Settings object properties
- Integration points (event bus, CSS variables)
- Self-containment checklist
- How to extend it

Example template:

```markdown
# Your Component Name

Self-contained lower third component for [description].

## Overview
- Feature 1
- Feature 2
- Feature 3

## Files
- component/render.global.js: Lifecycle
- component/render.css: Layout
- control-panel/: UI for editing

## Settings
- property1: Description
- property2: Description

## Self-Containment
✅ No shared code with other components
✅ Unique namespacing
✅ Independent control logic
```

## Step 7: Register the Component in the Manifest

Add your component's ID to `plugins/plugins.manifest.js` under
`components`. That's it — the `window.ModularPanels["your-component-name"]`
entry from Step 4 (with its `baseSlotIndex`, `cssPaths`, `html`, and
`controllerFactory`) is everything the loaders need; there's no separate
`panelScripts` array to populate when you're using `controllerFactory`
(that field only exists for the older, non-factory loading path).

No direct edits to `lower thirds/control-panel-modular.html` or `lower thirds/browser-source-modular.html` are required for standard plugin loading.

## Step 8: Test

1. Load control panel page in browser
2. Check browser console for errors
3. Verify component appears in control panel
4. Update properties and check event bus emissions
5. Load browser source and verify rendering

## Self-Containment Checklist

Before marking complete, verify:

- ✅ No `import`, `require`, or cross-component references
- ✅ All HTML IDs use a slot-specific prefix (`alt-X-*`)
- ✅ All control logic lives inside `controllerFactory`'s closure — no
  slot-number-suffixed globals
- ✅ CSS is either independent or intentionally shared
- ✅ No dependencies on other component implementations
- ✅ README documents the component's purpose and structure
- ✅ Every listener added in `controllerFactory` is removed in the
  returned `dispose()`

## Best Practices

1. **Minimize dependencies**: Only use ModularRuntime APIs
2. **Use CSS variables**: delegate styling to style plugins
3. **Namespace everything**: prevent global conflicts
4. **Document**: include JSDoc comments for functions
5. **Test independently**: component should work in isolation
6. **Follow patterns**: match existing single-person/two-person structure
7. **Use semantic HTML**: \<article\>, \<section\>, \<div\> appropriately
8. **Handle edge cases**: null checks, trim whitespace, default values

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Component not appearing | Verify the manifest entry, `cssPaths`, and file paths; check console for load errors |
| Updates not visible | Verify `bus.emit("slot/update", ...)` is firing, check CSS variables |
| Style not applying | Confirm style plugin targets your component's class names |
| localStorage not working | Use `.storable` (or `.checkbox-storable`/`.radio-storable`) class on inputs |
| Cross-slot interference | Check all HTML IDs use the `alt-X-*` prefix, and that `controllerFactory` reads via `context`, not a hardcoded slot number |

## Examples

See existing components:
- [single-person](lower-thirds/single-person/) - Single display
- [two-person](lower-thirds/two-person/) - Dual display with per-person styling
