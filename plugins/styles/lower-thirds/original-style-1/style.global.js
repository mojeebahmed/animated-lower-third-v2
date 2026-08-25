(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root) {
    root.classList.remove("style-2", "style-3", "style-clean-slide");
    root.classList.add("style-1", "alt");
  }

  function update(root) {
    root.classList.remove("style-2", "style-3", "style-clean-slide");
    root.classList.add("style-1", "alt");
  }

  function remove(root) {
    root.classList.remove("style-1");
  }

  window.ModularStyles["original-style-1"] = {
    manifest: {
      id: "original-style-1",
      name: "Original Style 1",
      targetComponents: ["single-person", "two-person"],
      capabilities: {
        alignments: ["left", "right", "center", "split"],
        supportsPerSideContent: true,
        supportsPerLineTextAnimation: true,
        supportsInOutReverse: true
      },
      cssPath: "../plugins/styles/lower-thirds/original-style-1/style.css"
    },
    apply: apply,
    update: update,
    remove: remove
  };
})();
