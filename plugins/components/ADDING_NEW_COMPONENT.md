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
    │   ├── render.global.js       # Core component logic
    │   └── render.css             # Component-specific layout CSS
    ├── control-panel/
    │   ├── control-panel-modular.global.js  # Control logic for this component
    │   ├── panel.global.js        # HTML template
    │   ├── style-control_panel.css # UI styling (can be shared reference)
    │   └── cp-icons.css           # Icon definitions (can be shared reference)
    └── README.md                  # Component documentation
```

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

## Step 4: Create Control Panel Logic

**File**: `control-panel/control-panel-modular.global.js`

Choose a **slot number** for your component. If it's slot-1, follow single-person pattern. If slot-2, follow two-person pattern. Otherwise use slot-3, etc.

```javascript
(function () {
  // CRITICAL: Isolation guard prevents double-loading
  if (window.__ltXControlPanelIsolatedLoaded) {  // X = your slot number
    return;
  }
  window.__ltXControlPanelIsolatedLoaded = true;

  var runtime = window.ModularRuntime;
  var bus = runtime.createEventBus("obs-lower-thirds-modular");
  var slotIndex = X;  // Your slot number

  // ── Default values ──────────────────────────────
  var default_style = 1;
  var default_property1 = "value";
  var default_property2 = false;
  // ... all defaults

  function loadDefaultValues() {
    // Reset all form controls to defaults
  }

  // ── State variables ──────────────────────────────
  var slotStatusState = {
    X: { activeCounter: 0, inactiveCounter: 0, activeIsOn: false, inactiveIsOn: false }
  };

  function getAppearance(p) {
    // Build data object from current form state
    var d = {
      style: $("#alt-" + p + "-style").val(),
      property1: $("#alt-" + p + "-property1").val(),
      property2: $("#alt-" + p + "-property2").is(":checked"),
    };
    return d;
  }

  function apply(slotIndex) {
    // Gather all updates and publish via event bus
    var d = getAppearance(slotIndex);
    bus.emit("update-lt", {
      index: slotIndex,
      ...d // Spread all properties
    });
  }

  // ── Panel injection ──────────────────────────────
  (function () {
    var panels = window.ModularPanels;
    if (panels && panels["your-component-name"]) {
      document.getElementById("alt_" + slotIndex).innerHTML = 
        panels["your-component-name"].html;
      
      // Set up event handlers
      document.getElementById("alt-" + slotIndex + "-property1").onchange = function () {
        apply(slotIndex);
      };
      // ... set up other handlers
    }
  })();

  // ── Global functions for HTML handlers ──────────
  window.openTab = function (evt, tabName) { /* ... */ };
  window.changeTheme = function () { /* ... */ };
  // ... expose all handler functions

  // ── Initialize ──────────────────────────────────
  loadDefaultValues();
})();
```

**Key Points**:
- Double-loading guard is CRITICAL
- Use slot-specific namespacing (`alt-X-*` for slot X)
- All state variables prefixed with slot number
- `getAppearance()` builds data object from form state
- `apply()` publishes updates via event bus
- Expose all HTML handler functions to `window` object
- No cross-slot state sharing

## Step 5: Create Control Panel HTML Template

**File**: `control-panel/panel.global.js`

```javascript
(function () {
  window.ModularPanels = window.ModularPanels || {};
  
  window.ModularPanels["your-component-name"] = {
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
    </div>`
  };
})();
```

**Key Points**:
- Use slot number X in all IDs
- Use `.storable` class for localStorage persistence
- Include toggle switch, preview button, header, accordion
- Use semantic HTML form structure
- Support memory slots pattern

## Step 6: Create Control Panel CSS (Optional)

**File**: `control-panel/style-control_panel.css`

You can:
1. **Duplicate** from an existing component (recommended for independence)
2. **Link** to a shared file if you're comfortable with tight coupling

Recommended: Include core styles for:
- Form layout and spacing
- Input styling (text, checkbox, select, color picker)
- Button styling
- Accordion behavior
- Grid layout

## Step 7: Create Component README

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

## Step 8: Register Component in Control Panel HTML

**File**: `lower thirds/control-panel-modular.html`

Add the new component's files to the load sequence:

```html
<!-- Load your component's template -->
<script src="../plugins/components/lower-thirds/your-component-name/control-panel/panel.global.js"></script>

<!-- Load your component's CSS -->
<link rel="stylesheet" href="../plugins/components/lower-thirds/your-component-name/control-panel/style-control_panel.css">
<link rel="stylesheet" href="../plugins/components/lower-thirds/your-component-name/control-panel/cp-icons.css">

<!-- Load your component's runtime -->
<script src="../plugins/components/lower-thirds/your-component-name/control-panel/control-panel-modular.global.js"></script>
```

Also register renderer in browser-source.html:

```html
<script src="../plugins/components/lower-thirds/your-component-name/component/render.global.js"></script>
<link rel="stylesheet" href="../plugins/components/lower-thirds/your-component-name/component/render.css">
```

## Step 9: Test

1. Load control panel page in browser
2. Check browser console for errors
3. Verify component appears in control panel
4. Update properties and check event bus emissions
5. Load browser source and verify rendering

## Self-Containment Checklist

Before marking complete, verify:

- ✅ No `import`, `require`, or cross-component references
- ✅ All variables use slot-specific prefixes (`alt-X-*`)
- ✅ Control panel logic isolated to your slot
- ✅ CSS is either independent or intentionally shared
- ✅ No dependencies on other component implementations
- ✅ README documents the component's purpose and structure
- ✅ All HTML IDs are unique (use `alt-X-` prefix)
- ✅ Default values defined at module top
- ✅ Event handlers exposed to `window` object
- ✅ Double-loading guard in place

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
| Component not appearing | Check isolation guard, verify file paths, check console |
| Updates not visible | Verify event bus emission, check CSS variables |
| Style not applying | Confirm style plugin targets your component |
| localStorage not working | Use `.storable` class on inputs |
| Cross-slot interference | Check all variables use `alt-X-*` prefix |

## Examples

See existing components:
- [single-person](../lower-thirds/single-person/) - Single display
- [two-person](../lower-thirds/two-person/) - Dual display with per-person styling
