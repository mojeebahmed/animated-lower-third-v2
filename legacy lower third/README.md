# Legacy Lower Third System

⚠️ **This folder contains the legacy (monolithic) lower third implementation.**

The legacy system uses hardcoded HTML with inline JavaScript and CSS. This has been separated from the new modular plugin-based system for clarity and easier maintenance.

## Structure

```
legacy lower third/
├── lower thirds/
│   ├── browser-source.html          # Legacy renderer page
│   ├── control-panel.html           # Legacy control panel UI
│   └── lower-thirds_hotkeys.lua     # OBS hotkey script
├── common/
│   ├── css/
│   │   ├── style-source.css         # Legacy renderer styling
│   │   ├── style-control_panel.css  # Control panel styling (shared)
│   │   ├── cp-icons.css             # Icon font (shared)
│   │   └── themes/
│   │       ├── acri/theme.css
│   │       ├── dark/theme.css
│   │       └── rachni/theme.css
│   └── js/
│       ├── jquery.js                # jQuery library (shared)
│       ├── jquery-ui.js             # jQuery UI (shared)
│       ├── jscolor.js               # Color picker (shared)
│       └── hotkeys.js               # Hotkeys handling
└── logos/
    └── [logo image files]           # Logo assets
```

## Key Characteristics

- **Monolithic HTML**: Both `browser-source.html` (~1030 lines) and `control-panel.html` (~3642 lines) contain inline CSS and JavaScript
- **State Management**: Uses localStorage for data persistence
- **Direct DOM Manipulation**: jQuery-based event handling and DOM updates
- **Hardcoded Structure**: 4 predefined lower-third slots
- **Theme System**: Dynamically loads CSS theme files

## File Independence

All files required by the legacy system are **self-contained within this folder**. The paths all use relative `../` references:
- CSS: `../common/css/`
- JS: `../common/js/`
- Logos: `../logos/`

**The legacy system does NOT reference files outside this folder** and can be removed entirely without affecting the new modular system.

## Using the Legacy System

If you need to use the legacy architecture:

1. **OBS Browser Source:**
   - Source: `[project root]/legacy lower third/lower thirds/browser-source.html`

2. **OBS Browser Dock (Control Panel):**
   - Dock: `[project root]/legacy lower third/lower thirds/control-panel.html`

## Deprecation Status

❌ **DEPRECATED** - The legacy system is no longer actively maintained.

✅ **USE MODULAR SYSTEM INSTEAD** - See the main `lower thirds/` folder for:
- `browser-source-modular.html` - Plugin-based renderer
- `control-panel-modular.html` - Modular control panel

The new modular system offers:
- Plugin architecture for styles and components
- Modular CSS (no monolithic files)
- Cleaner separation of concerns
- Easier extensibility

## Removal

To remove the legacy system entirely:
```bash
rm -rf "legacy lower third"
```

This will not affect the modular system, as it is completely independent.
