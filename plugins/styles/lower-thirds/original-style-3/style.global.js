(function () {
  window.ModularStyles = window.ModularStyles || {};

  function apply(root) {
    root.classList.remove("style-1", "style-2", "style-clean-slide");
    root.classList.add("style-3", "alt");
  }

  function update(root) {
    root.classList.remove("style-1", "style-2", "style-clean-slide");
    root.classList.add("style-3", "alt");
  }

  function remove(root) {
    root.classList.remove("style-3");
  }

  window.ModularStyles["original-style-3"] = {
    manifest: {
      id: "original-style-3",
      name: "Original Style 3",
      targetComponents: ["single-person", "two-person"],
      capabilities: {
        alignments: ["left", "right", "center", "split"],
        supportsPerSideContent: true,
        supportsPerLineTextAnimation: true,
        supportsInOutReverse: true
      },
      cssPath: "../plugins/styles/lower-thirds/original-style-3/style.css"
    },
    apply: apply,
    update: update,
    remove: remove
  };
})();
