# Two Person Lower Third Component

This folder contains the Stage C modularized LT2 component assets.

## Structure

- `component/render.global.js`: Runtime render plugin registration for `two-person`
- `component/render.css`: Component-specific CSS for two-person rendering
- `component/component.manifest.json`: Metadata for future plugin-registry migration
- `control-panel/control-panel-modular.global.js`: Stage C control-panel module entry for LT2

## Compatibility Notes

- Active modular pages now load LT2 renderer from this folder.
- Active modular control panel loads LT2 control-panel module from this folder directly (no shared LT runtime).
- LT2 panel HTML is dynamically generated at runtime by cloning the injected LT1 panel (Stage D).
- All legacy `plugins/lower-thirds/two-person/` paths have been removed (Stage E complete).
- Shared style plugins are loaded from `plugins/styles/lower-thirds/*`.

## Migration Status

✅ **Stage C complete**: LT2 component and control-panel module extracted to this folder  
✅ **Stage D complete**: LT2 panel HTML generated dynamically from injected LT1 template  
✅ **Stage E complete**: All legacy shim files in `plugins/lower-thirds/` removed
