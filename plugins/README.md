# Plugins

Everything that defines a specific lower-third *design* or *animation*
lives here, kept independent from the shared runtime in `core/` so new
ones can be added without editing existing code.

```
plugins/
├── plugins.manifest.js          ← the single source of truth for which
│                                   components/styles are active
├── components/
│   ├── ADDING_NEW_COMPONENT.md  ← how to add a new lower-third design
│   └── lower-thirds/
│       ├── single-person/
│       └── two-person/
└── styles/
    ├── ADDING_NEW_STYLE.md      ← how to add a new animation/appearance
    └── lower-thirds/
        ├── clean-slide/
        ├── original-style-1/
        ├── original-style-2/
        └── original-style-3/
```

## Two kinds of plugin

- **Components** (`components/lower-thirds/<name>/`) define a lower
  third's *design*: how many people/fields it shows, its control-panel
  UI, and its DOM structure. `single-person` and `two-person` ship by
  default. Each component is fully self-contained — its own
  `component/render.global.js`, `component/render.css`,
  `control-panel/panel.global.js`, and `control-panel/panel.css`.
- **Styles** (`styles/lower-thirds/<name>/`) define a lower third's
  *animation and visual appearance*, decoupled from component layout via
  CSS custom properties (`--alt-N-*` / `--slot-*`) that the browser
  source writes onto each slot frame. A style plugin never needs to know
  which component it's animating — it just reads those variables. Four
  ship by default: `clean-slide` and the three `original-style-*`
  styles ported from the legacy tool.

Any component can be paired with any style — that pairing is chosen per
LT in the control panel, not hardcoded.

## Adding one

1. Read the relevant guide: [`components/ADDING_NEW_COMPONENT.md`](components/ADDING_NEW_COMPONENT.md) or [`styles/ADDING_NEW_STYLE.md`](styles/ADDING_NEW_STYLE.md).
2. Build the plugin in its own new folder, following an existing one as a template.
3. Add its ID to `plugins.manifest.js`.

Nothing else needs editing — the two entry-point HTML files
(`lower thirds/control-panel-modular.html`,
`lower thirds/browser-source-modular.html`) load whatever the manifest
lists automatically.
