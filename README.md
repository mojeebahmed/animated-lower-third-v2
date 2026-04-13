# Animated-Lower-Thrids
Animated Lower Thirds with dockable Control Panel - OBS Tool

With this tool you can use a control panel to add and change your own lower thirds on the fly. Feel free to customize. Basic knowledge of HTML, Javascript and CSS is required.
For communication between control panel and browser layer it use BroadcastChannel API.

1. Download the Zip file, unzip it.
2. See how to install and new features: https://youtu.be/tddMYWya7O0
3. See previus features: https://youtu.be/cQ0_1GwpwB0

Unfortunately, OBS doesn't support browser panels on macOs. It only works on Windows.

This project is based on Lower thirds in HTML/CSS https://obsproject.com/forum/resources/lower-thirds-in-html-css.928/, and Animated lower thirds with control panel https://obsproject.com/forum/resources/animated-lower-thirds-with-control-panel.922/.


I am a designer and my scripting knowledge is few. I made this tool (Frankenststool) because I needed it and I want to share it. You are welcome to improve it. I am aware that many parts of the code can make any expert cry. I'm really sorry :P


## Donations.
If you like the extension and you want to support the development - please consider to donate by [Paypal](https://paypal.me/noealdac). Any donations are greatly appreciated.

## License.
The Animated Lower Thirds source code is made available under the [MIT license](https://github.com/noeal-dac/Animated-Lower-Thrids/blob/master/LICENSE).

## Modular Plugin Prototype (New)

A modular prototype was added so lower third components and styles can be plugged in by folder.

### Prototype files

- `lower thirds/browser-source-modular.html`
- `lower thirds/control-panel-modular.html`
- `core/modular-runtime.global.js` (runtime for file:// and browser local usage)
- `core/bootstrap-browser.js` and `core/bootstrap-control.js` (prototype bootstrap)
- `plugins/components/` (component plugins)
- `plugins/styles/` (style plugins)
- `plugins/plugins.manifest.js` (global plugin list for file://)

### First plugin pair included

- Component plugin: `plugins/components/single-person/`
- Style plugin: `plugins/styles/clean-slide/`

### How to test

1. Open `lower thirds/browser-source-modular.html` as browser source.
2. Open `lower thirds/control-panel-modular.html` as a control page.
3. Click "Apply Update" in the modular control page and confirm the source updates.

This prototype now works in `file://` mode (no webserver required).

### How to add a new component plugin

1. Copy `plugins/components/single-person/` to a new folder.
2. Update `component.manifest.json` with a new `id`.
3. Implement `mount`, `update`, and optional `unmount` in both `render.js` (module mode) and `render.global.js` (file:// mode).
4. Register the new component id in `plugins/plugins.manifest.js`.

### How to add a new style plugin

1. Copy `plugins/styles/clean-slide/` to a new folder.
2. Update `style.manifest.json` with a new `id` and `targetComponents`.
3. Implement `apply`, `update`, and optional `remove` in both `style.js` (module mode) and `style.global.js` (file:// mode).
4. Register the new style id in `plugins/plugins.manifest.js`.
