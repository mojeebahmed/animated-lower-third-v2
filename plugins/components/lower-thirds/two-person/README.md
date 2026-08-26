# Two Person Lower Third Component

Two-person lower third plugin implementation.

## Structure

- `component/render.global.js`: Browser-source render plugin (`mount`/`update`/`unmount`) registered under `two-person`
- `component/render.css`: Component-specific layout CSS for two-person rendering (no animation — that's style plugins)
- `control-panel/panel.global.js`: HTML template **and** control logic — registers `window.ModularPanels["two-person"]` with `baseSlotIndex`, `cssPaths`, `html`, and a `controllerFactory` that wires up both sides' inputs, memory slots, and independent left/right Content Library entry pickers
- `control-panel/panel.css`: Control-panel UI styles specific to this component
- `control-panel/cp-icons.css`: Icon styles used by this component's control panel

## Runtime Behavior

- Registers component ID `two-person` in `window.ModularComponents`.
- Mounts and updates left/right person fields (each resolved from its own
  Content Library entry — see the top-level README) and per-side logo data.
- Supports style classes (`style-1`, `style-2`, `style-3`) and split alignment behavior.
- Control panel metadata (`baseSlotIndex`, `cssPaths`) and behavior
  (`controllerFactory`) are both declared in `control-panel/panel.global.js`.

## Integration

- Browser source loads `component/render.global.js` through the plugin manifest.
- Control panel injects panel HTML and invokes `controllerFactory` per mounted slot instance — see `plugins/components/ADDING_NEW_COMPONENT.md` for the full contract.

## Maintenance Notes

- Keep IDs and class names stable in panel HTML so persisted settings and runtime bindings continue to work.
- Keep plugin ID `two-person` unchanged unless all references are updated.
