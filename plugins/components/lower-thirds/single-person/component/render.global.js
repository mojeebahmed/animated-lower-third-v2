// SINGLE-PERSON LOWER THIRD COMPONENT
// Renders single-person LT with name, info, and optional logo.
// Supports multiple slots, alignment options (left/center/right),
// and style variants. All styling handled by style plugins.

(function () {
  window.ModularComponents = window.ModularComponents || {};

  // Extract slot number from context ID (e.g., 'slot-1' becomes '1')
  // Used to generate unique element IDs per slot
  function getSlotNumber(context) {
    var slotId = context && context.slotId ? context.slotId : "slot-1";
    var match = /slot-(\d+)/.exec(slotId);
    return match ? match[1] : "1";
  }

  function mount(container, settings, context) {
    var slotNumber = getSlotNumber(context);
    var root = document.createElement("article");
    root.className = "component-single-person alt left style-1 hide-anim";
    root.id = "lower-third-" + slotNumber;
    root.innerHTML =
      '<div class="logo no-logo">' +
      '  <img class="sp-logo" alt="Logo" src="//:0" />' +
      '</div>' +
      '<div class="graph-1"></div>' +
      '<div class="text-content">' +
      '  <div class="text-mask"><div class="sp-name"></div></div>' +
      '  <div class="text-mask"><div class="sp-info"></div></div>' +
      '</div>' +
      '<div class="graph-2"></div>';

    container.appendChild(root);
    update(root, settings || {});
    return root;
  }

  function update(root, settings) {
    var logo = root.querySelector(".sp-logo");
    var logoWrap = root.querySelector(".logo");
    var name = root.querySelector(".sp-name");
    var info = root.querySelector(".sp-info");

    var nextName = (settings.name || "").trim();
    var nextInfo = (settings.info || "").trim();
    var nextLogo = (settings.logo || "").trim();

    name.textContent = nextName;
    info.textContent = nextInfo;

    if (nextLogo) {
      logo.src = nextLogo;
      logoWrap.classList.remove("no-logo");
    } else {
      logo.src = "//:0";
      logoWrap.classList.add("no-logo");
    }

    // Handle alignment
    var align = settings.align || "left";
    root.classList.remove("left", "center", "right");
    root.classList.add(align);

    // Keep style class in sync even if plugin id does not change in a given update.
    var styleNum = String(settings.style || "1");
    root.classList.remove("style-1", "style-2", "style-3");
    if (styleNum === "2") {
      root.classList.add("style-2");
    } else if (styleNum === "3") {
      root.classList.add("style-3");
    } else {
      root.classList.add("style-1");
    }
  }

  function unmount(container) {
    container.innerHTML = "";
  }

  window.ModularComponents["single-person"] = {
    manifest: {
      id: "single-person",
      name: "Single Person Lower Third",
      cssPath: "../plugins/components/lower-thirds/single-person/component/render.css"
    },
    mount: mount,
    update: update,
    unmount: unmount
  };
})();
