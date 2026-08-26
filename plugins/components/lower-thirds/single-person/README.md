# Single Person Lower Third Component

Single-person lower third plugin implementation.

## Structure

- `component/render.global.js`: Browser-source render plugin (`mount`/`update`/`unmount`) registered under `single-person`
- `component/render.css`: Component-specific layout CSS (no animation — that's style plugins)
- `control-panel/panel.global.js`: HTML template **and** control logic — registers `window.ModularPanels["single-person"]` with `baseSlotIndex`, `cssPaths`, `html`, and a `controllerFactory` that wires up this slot's inputs, memory slots, and Content Library entry picker
- `control-panel/panel.css`: Control-panel UI styles specific to this component
- `control-panel/cp-icons.css`: Icon styles used by this component's control panel

## Runtime Behavior

- Registers component ID `single-person` in `window.ModularComponents`.
- Mounts and updates the lower-third DOM for a single name/info pair, resolved
  from whichever Content Library entry is currently selected (see the
  Content Library section of the top-level README).
- Uses style classes (`style-1`, `style-2`, `style-3`) and alignment classes (`left`, `center`, `right`).
- Control panel metadata (`baseSlotIndex`, `cssPaths`) and behavior
  (`controllerFactory`) are both declared in `control-panel/panel.global.js`.

## Integration

- Browser source loads `component/render.global.js` through the plugin manifest.
- Control panel injects panel HTML and invokes `controllerFactory` per mounted slot instance — see `plugins/components/ADDING_NEW_COMPONENT.md` for the full contract.

## Maintenance Notes

- Keep IDs and class names stable in panel HTML so persisted settings and runtime bindings continue to work.
- Keep plugin ID `single-person` unchanged unless all references are updated.
