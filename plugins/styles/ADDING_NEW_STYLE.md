# How to Add a New Style Plugin

This guide explains how to create a new style plugin for the modular lower third system. Styles apply visual theming to all components independently.

## Prerequisites

- Understanding of the modular plugin architecture
- Knowledge of CSS and CSS custom properties
- Familiarity with OBS lower third styles and animations
- Understanding of style plugin lifecycle (apply, update, remove)

## Overview: How Styles Work

A **style plugin** applies visual theming to a component without modifying its structure. Each style:

1. Registers with the ModularStyles registry
2. Declares which components it targets (`targetComponents`)
3. Implements `apply()`, `update()`, and `remove()` functions
4. Uses CSS variables for dynamic properties
5. Provides either:
   - Class-based styling (toggles CSS classes, delegates to external CSS file)
   - Variable-based styling (sets inline CSS properties)

## Style Architecture Options

### Option A: Class-Based Style (Simple)
Used by `original-style-1`, `original-style-2`, `original-style-3`

```javascript
// Minimal JavaScript - just toggle class
function apply(root) {
  root.classList.add("style-1");
}

function remove(root) {
  root.classList.remove("style-1");
}
```

- All CSS rules in a plugin-local file referenced by full plugin path (for example `../plugins/styles/lower-thirds/your-style-name/style.css`)
- Lightweight JavaScript
- Best for reusing existing CSS

### Option B: Variable-Based Style (Flexible)
Used by `clean-slide`

```javascript
// JavaScript sets all CSS variables
function apply(root, styleSettings) {
  root.classList.add("style-clean-slide");
  root.style.setProperty("--clean-accent", styleSettings.accent || "#00d4ff");
  root.style.setProperty("--clean-panel", styleSettings.panel || "rgba(12, 14, 16, 0.88)");
  // ... many more properties
}
```

- Self-contained CSS in style.css
- Full control over appearance
- More code but more flexibility

## Step 1: Create Style Folder

```
plugins/styles/lower-thirds/
└── your-style-name/           # kebab-case naming
    ├── style.global.js        # Plugin registration and JavaScript
    ├── style.css              # (optional) Visual styling rules
    └── README.md              # Documentation
```

## Step 2: Create style.global.js

### For Class-Based Style:

```javascript
(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root) {
    // Add class that targets specific CSS rules
    root.classList.remove("style-2", "style-3", "style-other");
    root.classList.add("style-1", "alt");  // Add your classes
  }

  function update(root) {
    // Reapply classes (called when style unchanged but other settings change)
    apply(root);
  }

  function remove(root) {
    // Clean up your classes
    root.classList.remove("style-1", "alt");
  }

  window.ModularStyles["your-style-name"] = {
    manifest: {
      id: "your-style-name",
      name: "Your Style Name",
      targetComponents: ["single-person", "two-person"],  // Which components this applies to
      capabilities: {
        alignments: ["left", "right", "center"],  // Supported alignments
        supportsPerSideContent: true,              // For two-person
        supportsPerLineTextAnimation: true,        // Can animate per line
        supportsInOutReverse: true                 // Animation reversal
      },
      cssPath: "../plugins/styles/lower-thirds/your-style-name/style.css"   // Path to this plugin's CSS rules
    },
    apply: apply,
    update: update,
    remove: remove
  };
})();
```

### For Variable-Based Style:

```javascript
(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root, styleSettings) {
    root.classList.add("style-your-name");
    
    // Set all CSS variables from settings
    var accent = styleSettings.accent || styleSettings.your_style_color_1 || "#00d4ff";
    var panel = styleSettings.panel || styleSettings.your_style_color_2 || "rgba(0, 0, 0, 0.88)";
    
    root.style.setProperty("--your-accent", accent);
    root.style.setProperty("--your-panel", panel);
    
    // Apply all alt_1_* settings if provided
    if (styleSettings.your_animation_time) {
      root.style.setProperty("--your-animation-time", styleSettings.your_animation_time + "s");
    }
    if (styleSettings.your_margin_h !== undefined) {
      root.style.setProperty("--your-margin-h", styleSettings.your_margin_h + "rem");
    }
    // ... set many more properties based on settings object
  }

  function update(root, styleSettings) {
    // Refreshapply styling when settings change
    apply(root, styleSettings || {});
  }

  function remove(root) {
    root.classList.remove("style-your-name");
  }

  window.ModularStyles["your-style-name"] = {
    manifest: {
      id: "your-style-name",
      name: "Your Style Name",
      targetComponents: ["single-person", "two-person"],
      capabilities: {
        alignments: ["left", "right", "center", "split"],
        supportsPerSideContent: true,
        supportsPerLineTextAnimation: true,
        supportsInOutReverse: true
      },
      cssPath: "../plugins/styles/lower-thirds/your-style-name/style.css"
    },
    apply: apply,
    update: update,
    remove: remove
  };
})();
```

**Key Points**:
- Register in `window.ModularStyles` with unique ID
- Include `manifest` object with metadata
- Implement all three functions: `apply()`, `update()`, `remove()`
- `targetComponents`: List which components this style supports
- `cssPath`: URL to CSS file if external CSS used
- Use IIFE to avoid global namespace pollution

## Step 3: Create style.css (If Needed)

For variable-based styles that need visual rules:

```css
/* Define CSS variables with defaults */
:root {
  --your-animation-time: 4s;
  --your-size: 24px;
  --your-margin-h: 4rem;
  --your-margin-v: 4rem;
  --your-name-color: #F2F2F2;
  --your-info-color: #8A8A8A;
  --your-accent: #00d4ff;
  --your-panel: rgba(0, 0, 0, 0.88);
}

/* Main styling rules */
.style-your-name {
  font-size: var(--your-size);
  margin-left: var(--your-margin-h);
  margin-right: var(--your-margin-h);
  margin-top: var(--your-margin-v);
  margin-bottom: var(--your-margin-v);
  font-family: 'Your Font', sans-serif;
  padding: 1rem;
  background: var(--your-panel);
  color: var(--your-name-color);
  border-left: 4px solid var(--your-accent);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.24);
  animation: your-animation-in var(--your-animation-time);
  transition: all 0.2s ease;
}

/* Animation states */
.style-your-name.animation-in {
  animation: your-animation-in var(--your-animation-time) forwards;
}

.style-your-name.animation-out {
  animation: your-animation-out var(--your-animation-time) forwards;
}

/* Animation definitions */
@keyframes your-animation-in {
  from {
    opacity: 0;
    transform: translateX(-2rem);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes your-animation-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(2rem);
  }
}

/* Alignment variants */
.style-your-name.left {
  text-align: left;
}

.style-your-name.center {
  text-align: center;
}

.style-your-name.right {
  text-align: right;
}

/* Component-specific styling if needed */
.component-single-person.style-your-name {
  /* Single-person specific rules */
}

.component-two-person.style-your-name {
  /* Two-person specific rules */
}

.component-two-person.style-your-name .tp-left {
  /* Left person in two-person */
}

.component-two-person.style-your-name .tp-right {
  /* Right person in two-person */
}
```

**Key Points**:
- Define CSS variables for all dynamic properties
- Use meaningful names with consistent prefix
- Support animation-in and animation-out states
- Include alignment variants if applicable
- Can target specific components via class selectors

## Step 4: Control Panel Integration

Add the style to the style dropdown in control panel HTML.

No code changes needed - the control panel automatically discovers registered styles from `window.ModularStyles`.

When user selects your style:
1. Current style's `remove()` is called
2. Your style's `apply()` is called
3. Control panel values mapped to your CSS variables

## Step 5: Create README

**File**: `README.md`

Document:
- What the style looks like
- Which components it supports
- Animations included
- Color scheme
- CSS variables accepted
- How to customize

Example:

```markdown
# Your Style Name

[Description of visual style]

## Capabilities
- Supports: single-person, two-person
- Alignments: left, center, right
- Animations: Slide-in/out
- Per-line text animation: Yes

## CSS Variables
- --your-animation-time: Animation duration in seconds
- --your-accent: Primary accent color
- --your-panel: Background panel color
- --your-name-color: Text color for names
- --your-info-color: Text color for info

## Customization
To customize this style, adjust CSS variables or modify animations in style.css
```

## Step 6: Register in Control Panel

Add your style ID to `plugins/plugins.manifest.js` under `styles`.

The browser source loads style scripts dynamically from the manifest. The control panel style selector discovers registered style IDs from runtime state.

No direct edits to `lower thirds/control-panel-modular.html` or `lower thirds/browser-source-modular.html` are required for standard style plugin loading.

## Step 7: Test

1. Load control panel page
2. Check browser console - verify style registered
3. Select your style from dropdown
4. Verify styling applies to component
5. Change control panel values - CSS variables update
6. Load browser source - verify rendering

## Capabilities Manifest

The `manifest.capabilities` object describes what your style supports:

```javascript
capabilities: {
  alignments: ["left", "right", "center", "split"],  // Layout options
  supportsPerSideContent: true,    // Two-person left/right different content
  supportsPerLineTextAnimation: true,  // Can animate each text line separately
  supportsInOutReverse: true       // Animation can reverse (exit)
}
```

Only declare capabilities your style truly supports.

## CSS Variables Convention

Use consistent naming for style variables:

```css
--{style-name}-{property}
--{style-name}-animation-time
--{style-name}-size
--{style-name}-color-primary
--{style-name}-color-secondary
--{style-name}-font
--{style-name}-border-width
```

Example for "clean-slide":
```css
--clean-animation-time
--clean-accent
--clean-panel
--clean-text
```

## Integration with Control Panel

When control panel user changes a value:

1. Value stored in `styleSettings` object
2. Style's `update()` or `apply()` called with `styleSettings`
3. Your code maps values to CSS variables
4. Component renders with new styling

Example mapping:

```javascript
function apply(root, styleSettings) {
  var accent = styleSettings.accent || styleSettings.alt_1_style_color_1 || "#00d4ff";
  root.style.setProperty("--clean-accent", accent);
}
```

## Self-Containment

Styles are naturally self-contained:

✅ No dependency on other styles
✅ No component implementations needed
✅ CSS can override component styles
✅ Independent animation definitions
✅ Targets components via manifest

## Best Practices

1. **Separate Concerns**: Keep CSS and JS separate
2. **Use Variables**: Delegate dynamic properties to CSS variables
3. **Name Convention**: Use style-name prefix for all variables
4. **Animations**: Define smooth entry/exit animations
5. **Fallbacks**: Provide sensible defaults in CSS
6. **Document**: Clearly document all variables
7. **Test**: Verify with all supported components
8. **Performance**: Avoid expensive CSS calculations

## Examples

See existing styles:
- [original-style-1](../styles/lower-thirds/original-style-1/) - Class-based, minimal
- [original-style-2](../styles/lower-thirds/original-style-2/) - Class-based, minimal
- [original-style-3](../styles/lower-thirds/original-style-3/) - Class-based, minimal
- [clean-slide](../styles/lower-thirds/clean-slide/) - Variable-based, self-contained

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Style not appearing | Check registration in window.ModularStyles, verify cssPath |
| Variables not applying | Ensure variable names match those set in apply() |
| Animation broken | Check @keyframes syntax, verify animation-time property |
| Component text invisible | Check color contrast, verify color variable fallback |
| Two-person styling wrong | Use targetComponents to specify support |
| Style selector empty | Verify manifest id is unique, check console for errors |

## Advanced: Per-Component Styling

If your style needs different rules per component:

```css
.component-single-person.style-your-name {
  /* Single-person specific CSS */
}

.component-two-person.style-your-name {
  /* Two-person specific CSS */
}

.component-two-person.style-your-name .tp-right {
  /* Two-person right-side specific */
}
```

## Advanced: Dynamic Property Injection

For very complex styles, inject properties in JavaScript:

```javascript
function apply(root, styleSettings) {
  root.classList.add("style-your-name");
  
  // Set shadow based on user preference
  var shadowEffect = styleSettings.shadows === "true" 
    ? ("0.1rem 0.1rem 0.2rem rgba(0,0,0," + (styleSettings.shadow_amount || 0.5) + ")")
    : "none";
  root.style.setProperty("--your-shadows", shadowEffect);
}
```

This allows styles to respond dynamically to control panel settings.
