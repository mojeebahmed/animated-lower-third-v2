# Single Person Lower Third Component

This folder contains the Stage B modularized LT1 component assets.

## Structure

- `component/render.global.js`: Runtime render plugin registration for `single-person`
- `component/render.css`: Component-specific CSS
- `component/component.manifest.json`: Metadata for future plugin-registry migration
- `control-panel/control-panel-modular.global.js`: Control panel runtime logic extracted from `lower thirds/control-panel-modular.html`

## Compatibility Notes

- Active modular pages now load LT1 renderer from this folder.
- Active modular control panel loads LT1 control-panel module from `control-panel/` directly (no shared LT runtime).
- LT1 panel HTML is injected at runtime via `plugins/components/lower-thirds/single-person/control-panel/panel.global.js` (Stage D).
- All legacy `plugins/lower-thirds/single-person/` paths have been removed (Stage E complete).
- Shared style plugins are loaded from `plugins/styles/lower-thirds/*`.

## Migration Status

✅ **Stage B complete**: LT1 component and control-panel extracted to this folder  
✅ **Stage D complete**: LT1 panel HTML extracted to `control-panel/panel.global.js`  
✅ **Stage E complete**: All legacy shim files in `plugins/lower-thirds/` removed
