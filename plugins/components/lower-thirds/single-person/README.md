# Single Person Lower Third Component

Single-person lower third plugin implementation.

## Structure

- `component/render.global.js`: Runtime render plugin registration for `single-person`
- `component/render.css`: Component-specific CSS
- `control-panel/panel.global.js`: Control panel panel metadata and HTML template
- `control-panel/control-panel-modular.global.js`: Slot control logic for panel behavior
- `control-panel/style-control_panel.css`: Control panel styles used by this component
- `control-panel/cp-icons.css`: Icon styles used by this component

## Runtime Behavior

- Registers component ID `single-person` in `window.ModularComponents`.
- Mounts and updates the lower-third DOM for a single name/info pair.
- Uses style classes (`style-1`, `style-2`, `style-3`) and alignment classes (`left`, `center`, `right`).
- Control panel metadata (`baseSlotIndex`, `cssPaths`, `panelScripts`) is declared in `control-panel/panel.global.js`.

## Integration

- Browser source loads `component/render.global.js` through the plugin manifest.
- Control panel injects panel HTML from `control-panel/panel.global.js` and then loads the component panel script.

## Maintenance Notes

- Keep IDs and class names stable in panel HTML so persisted settings and runtime bindings continue to work.
- Keep plugin ID `single-person` unchanged unless all references are updated.
