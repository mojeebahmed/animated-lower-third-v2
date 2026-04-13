(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root, styleSettings) {
    root.classList.add("style-clean-slide");
    update(root, styleSettings || {});
  }

  function update(root, styleSettings) {
    // Legacy color support
    var accent = styleSettings.accent || styleSettings.alt_1_style_color_1 || "#00d4ff";
    var panel = styleSettings.panel || styleSettings.alt_1_style_color_2 || "rgba(12, 14, 16, 0.88)";
    var text = styleSettings.text || styleSettings.alt_1_name_color || "#ffffff";

    root.style.setProperty("--clean-accent", accent);
    root.style.setProperty("--clean-panel", panel);
    root.style.setProperty("--clean-text", text);

    // Apply all alt_1_* style variables if present
    if (styleSettings.alt_1_animation_time) {
      root.style.setProperty("--alt-1-animation-time", styleSettings.alt_1_animation_time + "s");
    }
    if (styleSettings.alt_1_size) {
      root.style.setProperty("--alt-1-size", styleSettings.alt_1_size + "px");
    }
    if (styleSettings.alt_1_margin_h !== undefined) {
      root.style.setProperty("--alt-1-margin-h", styleSettings.alt_1_margin_h + "rem");
    }
    if (styleSettings.alt_1_margin_v !== undefined) {
      root.style.setProperty("--alt-1-margin-v", styleSettings.alt_1_margin_v + "rem");
    }
    if (styleSettings.alt_1_line_spacing !== undefined) {
      root.style.setProperty("--alt-1-line-spacing", (styleSettings.alt_1_line_spacing * 0.1) + "em");
    }
    if (styleSettings.alt_1_name_size !== undefined) {
      root.style.setProperty("--alt-1-name-size", styleSettings.alt_1_name_size + "em");
    }
    if (styleSettings.alt_1_info_size !== undefined) {
      root.style.setProperty("--alt-1-info-size", styleSettings.alt_1_info_size + "em");
    }
    if (styleSettings.alt_1_name_transform) {
      root.style.setProperty("--alt-1-name-transform", styleSettings.alt_1_name_transform);
    }
    if (styleSettings.alt_1_info_transform) {
      root.style.setProperty("--alt-1-info-transform", styleSettings.alt_1_info_transform);
    }
    if (styleSettings.alt_1_name_weight) {
      root.style.setProperty("--alt-1-name-weight", styleSettings.alt_1_name_weight);
    }
    if (styleSettings.alt_1_info_weight) {
      root.style.setProperty("--alt-1-info-weight", styleSettings.alt_1_info_weight);
    }
    if (styleSettings.alt_1_name_color) {
      root.style.setProperty("--alt-1-name-color", styleSettings.alt_1_name_color);
    }
    if (styleSettings.alt_1_info_color) {
      root.style.setProperty("--alt-1-info-color", styleSettings.alt_1_info_color);
    }
    if (styleSettings.alt_1_style_color_1) {
      root.style.setProperty("--alt-1-style-color-1", styleSettings.alt_1_style_color_1);
    }
    if (styleSettings.alt_1_style_color_2) {
      root.style.setProperty("--alt-1-style-color-2", styleSettings.alt_1_style_color_2);
    }
    if (styleSettings.alt_1_style_color_3) {
      root.style.setProperty("--alt-1-style-color-3", styleSettings.alt_1_style_color_3);
    }
    if (styleSettings.alt_1_style_color_4) {
      root.style.setProperty("--alt-1-style-color-4", styleSettings.alt_1_style_color_4);
    }
    if (styleSettings.alt_1_font) {
      root.style.setProperty("--alt-1-font", styleSettings.alt_1_font);
    }
    if (styleSettings.alt_1_logo_size !== undefined) {
      root.style.setProperty("--alt-1-logo-size", styleSettings.alt_1_logo_size + "em");
    }
    if (styleSettings.alt_1_corners !== undefined) {
      root.style.setProperty("--alt-1-corners", styleSettings.alt_1_corners + "em");
    }
    if (styleSettings.alt_1_border_switch) {
      root.style.setProperty("--alt-1-border-switch", styleSettings.alt_1_border_switch);
    }
    if (styleSettings.alt_1_border_thickness_amount !== undefined) {
      root.style.setProperty("--alt-1-border_thickness_amount", (styleSettings.alt_1_border_thickness_amount * 0.1) + "rem");
    }
    if (styleSettings.alt_1_shadows) {
      root.style.setProperty("--alt-1-shadows", styleSettings.alt_1_shadows === "true" ? ("0.1rem 0.1rem 0.2rem rgba(0,0,0," + (styleSettings.alt_1_shadow_amount || 0.5) + ")") : "none");
      if (styleSettings.alt_1_shadows === "true" && styleSettings.alt_1_background_switch !== "false") {
        root.style.setProperty("--alt-1-shadows-graph", "0.1rem 0.1rem 0.2rem rgba(0,0,0," + (styleSettings.alt_1_shadow_amount || 0.5) + ")");
      } else {
        root.style.setProperty("--alt-1-shadows-graph", "none");
      }
    }
    if (styleSettings.alt_1_background_switch) {
      var bgVisibility = styleSettings.alt_1_background_switch === "true" ? "1" : "0";
      root.style.setProperty("--alt-1-background", bgVisibility);
    }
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
