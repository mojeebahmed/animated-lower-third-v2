(function () {
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-modular-src="' + src + '"]');
      var script;

      if (existing) {
        if (existing.getAttribute("data-modular-loaded") === "true") {
          resolve();
          return;
        }

        existing.addEventListener("load", function handleExistingLoad() {
          existing.removeEventListener("load", handleExistingLoad);
          resolve();
        });
        existing.addEventListener("error", function handleExistingError(event) {
          existing.removeEventListener("error", handleExistingError);
          reject(event);
        });
        return;
      }

      script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.setAttribute("data-modular-src", src);
      script.addEventListener("load", function () {
        script.setAttribute("data-modular-loaded", "true");
        resolve();
      });
      script.addEventListener("error", function (event) {
        reject(new Error("Failed to load modular asset: " + src));
      });
      document.head.appendChild(script);
    });
  }

  function loadBrowserSourceAssets() {
    var manifest = window.ModularPluginManifest || {};
    var components = Array.isArray(manifest.components) ? manifest.components : [];
    var styles = Array.isArray(manifest.styles) ? manifest.styles : [];
    var toLoad = [];

    // Map component IDs to script paths
    components.forEach(function (id) {
      if (typeof id === "string" && id) {
        toLoad.push("../plugins/components/lower-thirds/" + id + "/component/render.global.js");
      }
    });

    // Map style IDs to script paths
    styles.forEach(function (id) {
      if (typeof id === "string" && id) {
        toLoad.push("../plugins/styles/lower-thirds/" + id + "/style.global.js");
      }
    });

    return toLoad.reduce(function (chain, src) {
      return chain.then(function () {
        return loadScript(src);
      });
    }, Promise.resolve());
  }

  window.loadBrowserSourceAssets = loadBrowserSourceAssets;
  window.ModularBrowserAssetsReady = loadBrowserSourceAssets();
})();
