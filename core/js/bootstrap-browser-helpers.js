(function () {
  function getUrlParameter(param) {
    var pageURL = window.location.search.substring(1);
    var variables = pageURL.split("&");
    var i;
    var pair;
    for (i = 0; i < variables.length; i++) {
      pair = variables[i].split("=");
      if (pair[0] === param) {
        return pair[1] === undefined ? true : decodeURIComponent(pair[1]);
      }
    }
    return undefined;
  }

  function getSetting(styleSettings, keyPrefix, suffix, fallback) {
    var key = keyPrefix + "_" + suffix;
    if (styleSettings && styleSettings[key] !== undefined) {
      return styleSettings[key];
    }
    return fallback;
  }

  function getAnimationDurationMs(styleSettings, keyPrefix) {
    var value = getSetting(styleSettings, keyPrefix, "animation_time", 4);
    var seconds = Number(value);
    if (!isFinite(seconds) || seconds <= 0) {
      seconds = 4;
    }
    return seconds * 1000;
  }

  function getStyleId(styleValue) {
    if (String(styleValue) === "2") {
      return "original-style-2";
    }
    if (String(styleValue) === "3") {
      return "original-style-3";
    }
    return "original-style-1";
  }

  function setCssVar(name, value) {
    document.documentElement.style.setProperty(name, value);
  }

  window.BrowserBootstrapHelpers = {
    getUrlParameter: getUrlParameter,
    getSetting: getSetting,
    getAnimationDurationMs: getAnimationDurationMs,
    getStyleId: getStyleId,
    setCssVar: setCssVar
  };
})();
