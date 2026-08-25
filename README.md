# Animated Lower Thirds

Animated lower thirds with a modular control panel and browser source for OBS workflows.

The project can run in `file://` mode (no local server required). The control panel and browser source communicate through `BroadcastChannel`.

## Quick Start

1. Open `lower thirds/control-panel-modular.html`.
2. Open `lower thirds/browser-source-modular.html` in the browser source target.
3. Edit lower-third settings in the control panel and verify updates in the browser source.

## Project Layout

- `lower thirds/control-panel-modular.html`: Control panel entry point.
- `lower thirds/browser-source-modular.html`: Browser source entry point.
- `core/js/modular-runtime.global.js`: Runtime store, renderer host, plugin registry.
- `core/js/bootstrap-browser.js`: Browser source bootstrap.
- `core/js/control-panel-runtime-v4.js`: Shared control panel runtime and handlers.
- `plugins/plugins.manifest.js`: Declares available component/style plugin IDs.
- `plugins/components/lower-thirds/*`: Component plugins.
- `plugins/styles/lower-thirds/*`: Style plugins.
- `vendor/js/`: Third-party JavaScript libraries (jQuery, jQuery UI, jscolor).
  - These are external dependencies and should not be modified.
  - See `vendor/js/README.md` for details on each library.
- `common/js/`: Project-specific utilities and helpers (e.g., hotkeys.js).
  - Shared code goes here, not in vendor.

## Plugin Loading

Plugin assets are loaded from the manifest and plugin metadata:

- Browser source: component and style scripts are loaded dynamically from `plugins/plugins.manifest.js`.
- Control panel: panel HTML and metadata come from each component's `control-panel/panel.global.js`.

No manual script-tag edits are required in the HTML entry points when adding standard plugins.

## CSS Architecture

For details on CSS layering, scope separation, and refactoring strategies, see [CSS-ARCHITECTURE.md](CSS-ARCHITECTURE.md).

## Extending

- Add a component: see `plugins/components/ADDING_NEW_COMPONENT.md`.
- Add a style: see `plugins/styles/ADDING_NEW_STYLE.md`.

## Notes

- OBS browser docks are not available on macOS in the same way as Windows; use an external browser window for the panel when needed.

## License

MIT. See `LICENSE`.
