(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root, styleSettings) {
    root.classList.add("style-clean-slide");
    update(root, styleSettings || {});
  }

  function update(root, styleSettings) {
    // Set clean-slide-specific color overrides.
    // Generic slot variables (size, font, colors, animation, etc.) are applied by
    // applyStyleVariablesForSlot in bootstrap-browser.js via --slot-* on the slot frame.
    var accent = styleSettings.accent || styleSettings.alt_1_style_color_1 || "#00d4ff";
    var panel = styleSettings.panel || styleSettings.alt_1_style_color_2 || "rgba(12, 14, 16, 0.88)";
    var text = styleSettings.text || styleSettings.alt_1_name_color || "#ffffff";

    root.style.setProperty("--clean-accent", accent);
    root.style.setProperty("--clean-panel", panel);
    root.style.setProperty("--clean-text", text);
  }

  function remove(root) {
    root.classList.remove("style-clean-slide");
  }

  window.ModularStyles["clean-slide"] = {
    manifest: {
      id: "clean-slide",
      name: "Clean Slide",
      targetComponents: ["single-person", "two-person"],
      capabilities: {
        alignments: ["left", "right", "center", "split"],
        supportsPerSideContent: true,
        supportsPerLineTextAnimation: true,
        supportsInOutReverse: true
      },
      cssPath: "../plugins/styles/lower-thirds/clean-slide/style.css"
    },
    apply: apply,
    update: update,
    remove: remove
  };
})();
