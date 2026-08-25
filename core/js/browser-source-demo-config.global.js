(function () {
  // Demo slot configuration for testing multiple slot layouts.
  // This is loaded by browser-source-modular.html when demoSlots=3 is in query params.
  var params = new URLSearchParams(window.location.search || "");
  
  if (params.get("demoSlots") !== "3") {
    return;
  }

  window.ModularSlotConfig = {
    slots: [
      {
        id: "slot-1",
        componentId: "single-person",
        styleId: "original-style-1",
        settings: {
          name: "Jane Doe",
          info: "Creative Director",
          logo: "../logos/logo_1.png",
          visible: false
        },
        styleSettings: {}
      },
      {
        id: "slot-2",
        componentId: "two-person",
        styleId: "original-style-1",
        settings: {
          leftName: "Alex Rivera",
          leftInfo: "Producer",
          leftLogo: "../logos/logo_2.png",
          rightName: "Sam Lee",
          rightInfo: "Editor",
          rightLogo: "../logos/logo_2.png",
          visible: false
        },
        styleSettings: {}
      },
      {
        id: "slot-3",
        componentId: "single-person",
        styleId: "clean-slide",
        settings: {
          name: "Morgan Chen",
          info: "Guest Speaker",
          logo: "../logos/logo_1.png",
          visible: false
        },
        styleSettings: {
          accent: "#00d4ff",
          panel: "rgba(12, 14, 16, 0.88)",
          text: "#ffffff"
        }
      }
    ]
  };
})();
