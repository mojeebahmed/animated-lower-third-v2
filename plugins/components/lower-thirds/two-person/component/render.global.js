(function () {
  window.ModularComponents = window.ModularComponents || {};

  function createPersonMarkup(prefix) {
    return (
      '<article class="tp-person tp-' + prefix + ' style-1">' +
      '  <div class="tp-logo logo no-logo">' +
      '    <img class="tp-logo-image" alt="Logo" src="//:0" />' +
      '  </div>' +
      '  <div class="tp-graph-1"></div>' +
      '  <div class="tp-text-content">' +
      '    <div class="tp-text-mask"><div class="tp-name"></div></div>' +
      '    <div class="tp-text-mask"><div class="tp-info"></div></div>' +
      '  </div>' +
      '  <div class="tp-graph-2"></div>' +
      '</article>'
    );
  }

  function getSlotNumber(context) {
    var slotId = context && context.slotId ? context.slotId : "slot-1";
    var match = /slot-(\d+)/.exec(slotId);
    return match ? match[1] : "1";
  }

  function mount(container, settings, context) {
    var slotNumber = getSlotNumber(context);
    var root = document.createElement("section");
    root.className = "component-two-person slot-" + slotNumber + " hide-anim style-1";
    root.id = "lower-third-" + slotNumber;
    root.innerHTML =
      '<div class="tp-stage">' +
      createPersonMarkup("left") +
      createPersonMarkup("right") +
      '</div>';

    container.appendChild(root);
    update(root, settings || {});
    return root;
  }

  function updatePerson(node, person) {
    var logoWrap = node.querySelector(".tp-logo");
    var logoImage = node.querySelector(".tp-logo-image");
    var name = node.querySelector(".tp-name");
    var info = node.querySelector(".tp-info");
    var nextName = (person.name || "").trim();
    var nextInfo = (person.info || "").trim();
    var nextLogo = (person.logo || "").trim();
    var hasContent = nextName.length > 0 && nextInfo.length > 0;

    name.textContent = nextName;
    info.textContent = nextInfo;

    if (nextLogo) {
      logoImage.src = nextLogo;
      logoWrap.classList.remove("no-logo");
    } else {
      logoImage.src = "//:0";
      logoWrap.classList.add("no-logo");
    }

    node.classList.toggle("is-empty", !hasContent);
  }

  function update(root, settings) {
    var stage = root.querySelector(".tp-stage");
    var leftNode = root.querySelector(".tp-left");
    var rightNode = root.querySelector(".tp-right");
    var styleNum = String(settings.style || "1");

    // No whole-LT alignment setting for two-person: with two people, the
    // layout is always left person on the left, right person on the right
    // (see .tp-stage's justify-content: space-between in render.css) — a
    // left/center/right class here would just pack both people together
    // on one side instead of spreading them across the LT.

    root.classList.remove("style-1", "style-2", "style-3");
    root.classList.add("style-" + styleNum);

    leftNode.classList.remove("style-1", "style-2", "style-3");
    leftNode.classList.add("style-" + styleNum);
    rightNode.classList.remove("style-1", "style-2", "style-3");
    rightNode.classList.add("style-" + styleNum);

    updatePerson(leftNode, {
      name: settings.leftName,
      info: settings.leftInfo,
      logo: settings.leftLogo
    });
    updatePerson(rightNode, {
      name: settings.rightName,
      info: settings.rightInfo,
      logo: settings.rightLogo
    });

    root.style.setProperty("--tp-right-name-color", settings.rightNameColor || "var(--tp-name-color)");
    root.style.setProperty("--tp-right-info-color", settings.rightInfoColor || "var(--tp-info-color)");
    root.style.setProperty("--tp-right-name-transform", settings.rightNameTransform || "var(--tp-name-transform)");
    root.style.setProperty("--tp-right-info-transform", settings.rightInfoTransform || "var(--tp-info-transform)");
    root.style.setProperty("--tp-right-name-weight", settings.rightNameWeight || "var(--tp-name-weight)");
    root.style.setProperty("--tp-right-info-weight", settings.rightInfoWeight || "var(--tp-info-weight)");

    stage.classList.toggle("has-left", !leftNode.classList.contains("is-empty"));
    stage.classList.toggle("has-right", !rightNode.classList.contains("is-empty"));
  }

  function unmount(container) {
    container.innerHTML = "";
  }

  window.ModularComponents["two-person"] = {
    manifest: {
      id: "two-person",
      name: "Two Person Lower Third",
      cssPath: "../plugins/components/lower-thirds/two-person/component/render.css"
    },
    mount: mount,
    update: update,
    unmount: unmount
  };
})();
