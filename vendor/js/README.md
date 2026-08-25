# Third-Party JavaScript Libraries

This folder contains external/vendor JavaScript libraries used by the animated lower thirds project.

## Libraries

### jquery.js
- **Version**: 3.3.1
- **Purpose**: DOM manipulation, event handling, and utilities
- **License**: MIT
- **Used by**: control-panel-modular.html, legacy pages

### jquery-ui.js
- **Version**: 1.12.1
- **Purpose**: UI widgets (draggable, sortable, accordion, etc.)
- **License**: MIT
- **Dependencies**: jquery.js
- **Used by**: control-panel-modular.html, legacy pages

### jscolor.js
- **Version**: 2.3.3
- **Purpose**: Color picker utility
- **License**: MIT  
- **Used by**: control-panel-modular.html, legacy pages (color selection controls)

## Notes

- These files are **third-party libraries** and should not be modified.
- Updates to these libraries should preserve the API contracts.
- Do not add project-specific code to this folder; keep it for external dependencies only.
- First-party utilities and helpers go in `common/js/` instead.
