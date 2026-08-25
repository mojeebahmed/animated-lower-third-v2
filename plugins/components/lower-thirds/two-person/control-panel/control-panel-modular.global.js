(function () {
			if (window.__lt2ControlPanelIsolatedLoaded) {
				return;
			}
			window.__lt2ControlPanelIsolatedLoaded = true;

			// ── Modular bus ──────────────────────────────────────────────
			var bus = window.ControlPanelModularUtils && typeof window.ControlPanelModularUtils.getEventBus === "function"
				? window.ControlPanelModularUtils.getEventBus("obs-lower-thirds-modular")
				: {
					emit: function () {},
					on: function () { return function () {}; }
				};

			// ── Default values ───────────────────────────────────────────
			var default_style = 1;
			var default_size = 24;
			var default_margin_h = 4;
			var default_margin_v = 4;
			var default_inverse_ratio = 9;
			var default_line_spacing = 0;
			var default_logo = true;
			var default_logo_size = 0;
			var default_logo_size_em = 3.5;
			var default_shadow = false;
			var default_shadow_amount = 5;
			var default_shadow_amount_em = 0.5;
			var default_background = true;
			var default_style_color_1 = 'D54141';
			var default_style_color_2 = '222222';
			var default_corners = 0;
			var default_border_thickness = false;
			var default_border_thickness_amount = 0;
			var default_border_color = false;
			var default_style_color_3 = 'D54141';
			var default_style_color_4 = '222222';
			var default_name_transform = true;
			var default_name_weight = true;
			var default_name_color = 'F2F2F2';
			var default_info_transform = false;
			var default_info_weight = false;
			var default_info_color = '8A8A8A';

			function loadDefaultValues() {
				$("[id^=alt-][id$=-style]").val(default_style);
				$("[id^=alt-][id$=-size]").val(default_size);
				$("[id^=alt-][id$=-margin-h]").val(default_margin_h);
				$("[id^=alt-][id$=-margin-v]").val(default_margin_v);
				$("[id^=alt-][id$=-inverse-ratio]").val(default_inverse_ratio);
				$("[id^=alt-][id$=-line-spacing]").val(default_line_spacing);
				$("[id^=alt-][id$=-logo]").prop('checked', default_logo);
				$("[id^=alt-][id$=-logo-size]").val(default_logo_size);
				$("[id^=alt-][id$=-shadows]").prop('checked', default_shadow);
				$("[id^=alt-][id$=-shadow-amount]").val(default_shadow_amount);
				$("[id^=alt-][id$=-style-color-1]").val(default_style_color_1);
				$("[id^=alt-][id$=-style-color-2]").val(default_style_color_2);
				$("[id^=alt-][id$=-corners]").val(default_corners);
				$("[id^=alt-][id$=-border-thickness]").prop('checked', default_border_thickness);
				$("[id^=alt-][id$=-border-thickness-amount]").val(default_border_thickness_amount);
				$("[id^=alt-][id$=-border-color]").prop('checked', default_border_color);
				$("[id^=alt-][id$=-style-color-3]").val(default_style_color_3);
				$("[id^=alt-][id$=-style-color-4]").val(default_style_color_4);
				$("[id^=alt-][id$=-name-transform]").prop('checked', default_name_transform);
				$("[id^=alt-][id$=-name-weight]").prop('checked', default_name_weight);
				$("[id^=alt-][id$=-name-color]").val(default_name_color);
				$("[id^=alt-][id$=-info-transform]").prop('checked', default_info_transform);
				$("[id^=alt-][id$=-info-weight]").prop('checked', default_info_weight);
				$("[id^=alt-][id$=-info-color]").val(default_info_color);
			}

			// ── Alt-1 state variables ────────────────────────────────────
			var masterSwitchIsOn = false;
			var alt_1_logo_default = "../logos/logo_1.png";
			var alt_2_logo_default = "../logos/logo_2.png";
			var slotStatusState = {
				1: { activeCounter: 0, inactiveCounter: 0, activeIsOn: false, inactiveIsOn: false },
				2: { activeCounter: 0, inactiveCounter: 0, activeIsOn: false, inactiveIsOn: false }
			};
			var slotRuntimeState = {};
			var slotDeleted = false;
			var fontlist_names = ["'Open Sans', sans-serif","'Poppins', sans-serif","'Raleway', sans-serif","'Anonymous Pro', monospace","'Patua One', cursive","'Abril Fatface', cursive","'Lora', serif","'Cookie', cursive","'Oleo Script', cursive","'Kalam', cursive","'Fredoka One', cursive"];
			var fontlist_urls = [];
			var customFonts = 0;

			function updateMoreMaxHeight() {
				var globalConfig = document.getElementById("global-configuration");
				var moreSettings = document.getElementById("more-settings");
				if (moreSettings && moreSettings.style.maxHeight) {
					moreSettings.style.maxHeight = moreSettings.scrollHeight + "px";
				}
				if (globalConfig && globalConfig.style.maxHeight) {
					globalConfig.style.maxHeight = globalConfig.scrollHeight + "px";
				}
			}
			window.updateMoreMaxHeight = updateMoreMaxHeight;

			function isControllerManagedSlot(index) {
				var utils = window.ControlPanelModularUtils;
				if (utils && typeof utils.isControllerManagedSlot === "function") {
					return utils.isControllerManagedSlot(index);
				}
				var slotContainer = document.getElementById("alt_" + index);
				return !!(slotContainer && slotContainer.getAttribute("data-controller-mounted") === "true");
			}

			function isControllerManagedElement(element) {
				var utils = window.ControlPanelModularUtils;
				if (utils && typeof utils.isControllerManagedElement === "function") {
					return utils.isControllerManagedElement(element);
				}
				return !!(element && element.closest && element.closest('[data-controller-mounted="true"]'));
			}

			function getControlSlotIndexes() {
				var utils = window.ControlPanelModularUtils;
				if (utils && typeof utils.getControlSlotIndexes === "function") {
					return utils.getControlSlotIndexes();
				}
				return [1, 2];
			}

			function getConfiguredControlSlots() {
				var utils = window.ControlPanelModularUtils;
				if (utils && typeof utils.getConfiguredControlSlots === "function") {
					return utils.getConfiguredControlSlots();
				}
				return [];
			}

			function getSlotRuntime(index) {
				if (!slotRuntimeState[index]) {
					slotRuntimeState[index] = {
						autoload: false,
						autotrigger: false,
						jumpnext: false,
						waitingTime: 4,
						componentType: index === 1 ? "single-person" : "two-person"
					};
				}
				return slotRuntimeState[index];
			}

			function storageReadByControlId(controlId) {
				var utils = window.ControlPanelModularUtils || {};
				if (typeof utils.storageReadByControlId === "function") {
					return utils.storageReadByControlId(controlId);
				}
				return localStorage.getItem(controlId);
			}

			function storageWriteByControlId(controlId, value) {
				var utils = window.ControlPanelModularUtils || {};
				if (typeof utils.storageWriteByControlId === "function") {
					utils.storageWriteByControlId(controlId, value);
					return;
				}
				localStorage.setItem(controlId, value);
			}

			function storageReadGlobalKey(key) {
				var utils = window.ControlPanelModularUtils || {};
				if (typeof utils.storageReadGlobalKey === "function") {
					return utils.storageReadGlobalKey(key);
				}
				return localStorage.getItem(key);
			}

			function storageWriteGlobalKey(key, value) {
				var utils = window.ControlPanelModularUtils || {};
				if (typeof utils.storageWriteGlobalKey === "function") {
					utils.storageWriteGlobalKey(key, value);
					return;
				}
				localStorage.setItem(key, value);
			}

			function storageRemoveGlobalKey(key) {
				var utils = window.ControlPanelModularUtils || {};
				if (typeof utils.storageRemoveGlobalKey === "function") {
					utils.storageRemoveGlobalKey(key);
					return;
				}
				localStorage.removeItem(key);
			}

			function updateCustomTimeIndicators() {
				[1, 2].forEach(function (index) {
					var prefix = "#alt-" + index;
					if (isControllerManagedSlot(index)) {
						return;
					}
					var hasCustomTimes =
						!!($(prefix + "-animation-time").val()) ||
						(!!($(prefix + "-active-time").val()) && $(prefix + "-active-time").val() !== "Infinity") ||
						!!($(prefix + "-inactive-time").val()) ||
						$(prefix + "-lock-active").is(":checked") ||
						$(prefix + "-oneshot").is(":checked");
					$(prefix + "-custom-times").children(".icon-btn").toggleClass("active", hasCustomTimes);
					$(prefix + "-active-time").toggleClass("disable", $(prefix + "-lock-active").is(":checked"));
				});
			}

			function syncBorderControls(index) {
				var prefix = "#alt-" + index;
				if (isControllerManagedSlot(index)) {
					return;
				}
				var thickness = $(prefix + "-border-thickness");
				var color = $(prefix + "-border-color");
				var enabled = thickness.is(":checked") || color.is(":checked");
				thickness.prop("checked", enabled);
				color.prop("checked", enabled);
				$(prefix + "-border-thickness-amount").toggleClass("disable", !enabled);
				$(prefix + "-style-border-color-appearance").toggleClass("disable", !enabled);
			}

			function maybeAutotriggerSlot(index) {
				if (!$("#alt-" + index + "-autotrigger").is(":checked")) {
					return;
				}
				var slotSwitch = $("#lower-thirds-switch" + index);
				if (slotSwitch.is(":not(:checked)")) {
					slotSwitch.prop("checked", true).change();
				}
			}

			function updateTimeMonitors(index, activeCounter, inactiveCounter) {
				document.getElementById("alt-" + index + "-active-time-monitor").innerHTML = activeCounter;
				document.getElementById("alt-" + index + "-inactive-time-monitor").innerHTML = inactiveCounter;
			}

			function syncLtTypeUI(slotIndex) {
				var controlSlots = getConfiguredControlSlots();

				function getConfiguredSlotIndexes() {
					if (controlSlots.length) {
						return controlSlots.map(function (slot, idx) { return idx + 1; });
					}
					return [1, 2];
				}

				function apply(index) {
					var prefix = "#alt-" + index;
					if (isControllerManagedSlot(index)) {
						return;
					}
					var configured = controlSlots[index - 1] || {};
					var componentType = configured.componentId || $(prefix + "-component-type").val() || (index === 1 ? "single-person" : "two-person");
					$(prefix + "-component-type").val(componentType);
					var isTwoPerson = componentType === "two-person";
					$(prefix + "-right-person").toggleClass("is-hidden", !isTwoPerson);
					$(prefix + "-align-left, " + prefix + "-align-center, " + prefix + "-align-right").prop("disabled", isTwoPerson);
				}

				if (slotIndex === 1 || slotIndex === 2) {
					apply(slotIndex);
				} else {
					getConfiguredSlotIndexes().forEach(apply);
				}
			}

			// NOTE: buildSlot2ControlFromSlot1() has been removed as it's superseded by
			// the ModularPanels registry pattern (see lines 238-250 below).

			function enforceFixedLtTypes() {
				$("#alt-1-component-type").val("single-person").prop("disabled", true).closest(".lt-type-control").addClass("is-hidden");
				$("#alt-2-component-type").val("two-person").prop("disabled", true).closest(".lt-type-control").addClass("is-hidden");
			}

			function resolvePanelContainer(componentId, fallbackId, options) {
				if (typeof window.resolveModularControlContainer === "function") {
					return window.resolveModularControlContainer(componentId, fallbackId, options || {});
				}

				var sortable = document.getElementById("sortable");
				var controlSlots = getConfiguredControlSlots();
				var i;
				var byMeta;

				for (i = 0; i < controlSlots.length; i++) {
					if ((controlSlots[i] && controlSlots[i].componentId) === componentId) {
						byMeta = document.getElementById("alt_" + (i + 1));
						if (byMeta) {
							return byMeta;
						}
					}
				}

				if (sortable) {
					byMeta = sortable.querySelector('.sortees[data-component-id="' + componentId + '"]');
					if (byMeta) {
						return byMeta;
					}
				}

				return document.getElementById(fallbackId);
			}

			// ── Inject component panel HTML from ModularPanels registry ──
			(function () {
				var panels = window.ModularPanels;
				var lt2Panel = panels && panels["two-person"] && panels["two-person"].html;
				if (lt2Panel) {
					var container = resolvePanelContainer("two-person", "alt_2", {
						panelKey: "two-person",
						slotId: "slot-2"
					});
					if (container) {
						if (!container.innerHTML || !container.querySelector('[id$="-config-content"]')) {
							container.innerHTML = lt2Panel;
						}
						if (window.jscolor && typeof window.jscolor.install === "function") {
							window.jscolor.install();
						}
					}
				}
			}());

			enforceFixedLtTypes();

			// ── Accordion ────────────────────────────────────────────────
			var acc = document.getElementsByClassName("accordion");
			for (var i = 0; i < acc.length; i++) {
				if (isControllerManagedElement(acc[i])) {
					continue;
				}
				acc[i].onclick = function () {
					this.classList.toggle("active");
					var hidable = this.nextElementSibling;
					if (hidable.style.maxHeight) {
						hidable.style.maxHeight = null;
					} else {
						hidable.style.maxHeight = hidable.scrollHeight + "px";
					}
				};
			}

			var more = document.getElementsByClassName("more");
			for (var i = 0; i < more.length; i++) {
				if (more[i].closest && more[i].closest("#alt-main-config-content")) {
					continue;
				}
				if (isControllerManagedElement(more[i])) {
					continue;
				}
				more[i].onclick = function () {
					this.classList.toggle("active");
					var hideMore = this.nextElementSibling;
					if (hideMore.style.maxHeight) {
						hideMore.style.maxHeight = null;
						hideMore.style.display = "";
					} else {
						hideMore.style.display = "block";
						if (!hideMore.querySelector(".tablinks.active")) {
							var defaultTab = hideMore.querySelector(".tablinks");
							if (defaultTab) {
								openTab(defaultTab, "appearance");
							}
						}
						hideMore.style.maxHeight = hideMore.scrollHeight + "px";
						updateMoreMaxHeight();
					}
				};
			}

			// ── Theme ────────────────────────────────────────────────────
			var theme = storageReadGlobalKey('theme') ? storageReadGlobalKey('theme') : 'dark';
			if ($('link[href="../common/css/themes/' + theme + '/theme.css"]').length === 0) {
				$('head').append('<link rel="stylesheet" href="../common/css/themes/' + theme + '/theme.css"/>');
			}

			function changeTheme(newTheme) {
				$('link[href^="../common/css/themes/"]').remove();
				var head = document.getElementsByTagName('head')[0];
				var link = document.createElement('link');
				link.rel = "stylesheet";
				link.href = "../common/css/themes/" + newTheme + "/theme.css";
				head.appendChild(link);
				theme = newTheme;
			}
			window.changeTheme = changeTheme;

			var themes = ['acri', 'dark', 'rachni'];
			(function populateThemeOptions() {
				var themeSelect = $('#alt-main-config-content #theme');
				if (!themeSelect.length) {
					return;
				}
				themeSelect.empty();
				$.each(themes, function (i) {
					var selected = (themes[i] === theme) ? 'selected' : '';
					themeSelect.append('<option name="' + themes[i] + '" ' + selected + '>' + themes[i] + '</option>');
				});
			})();

			// ── Tabs ─────────────────────────────────────────────────────
			function openTab(element, tabName) {
				var scope = element && typeof element.closest === "function"
					? (element.closest(".hidableMore") || element.closest(".hide-more"))
					: null;
				var tabcontent = scope ? scope.getElementsByClassName("tabcontent") : document.getElementsByClassName("tabcontent");
				for (var i = 0; i < tabcontent.length; i++) {
					tabcontent[i].style.display = "none";
					tabcontent[i].style.maxHeight = null;
				}
				var tablinks = scope ? scope.getElementsByClassName("tablinks") : document.getElementsByClassName("tablinks");
				for (var j = 0; j < tablinks.length; j++) { tablinks[j].classList.remove("active"); }
				var target = scope ? scope.querySelector('[id="tab-' + tabName + '"]') : document.getElementById("tab-" + tabName);
				if (target) {
					target.style.display = "block";
					target.style.maxHeight = target.scrollHeight + "px";
				}
				element.classList.add("active");
				updateMoreMaxHeight();
			}
			window.openTab = openTab;

			// ── Custom fonts ─────────────────────────────────────────────
			if (storageReadGlobalKey("customFonts") == null) {
				customFonts = 0;
			} else {
				customFonts = Number(storageReadGlobalKey("customFonts"));
			}
			for (var i = 0; i < customFonts; i++) {
				var fn = i + 1;
				$('#custom-font-list ul').append('<li><div class="font-name-added slot-storable" id="font-name-added-' + fn + '"></div><div class="font-url-added slot-storable" id="font-url-added-' + fn + '"></div><div class="delete-font"><div class="icon icon-trash"></div></div></li>');
			}

			function updateCustomFontList() {
				$('#custom-font-list ul li').each(function () {
					fontlist_names.push($(this).children('.font-name-added').text());
					fontlist_urls.push($(this).children('.font-url-added').text());
				});
				$.each(fontlist_names, function (i) {
					var rawName = String(fontlist_names[i] || "");
					var quoted = /'([^']+)'/.exec(rawName);
					var sn = quoted ? quoted[1] : rawName.split(',')[0].replace(/"/g, '').trim();
					$('.font-storable').each(function () {
						$(this).append('<option value="' + fontlist_names[i] + '">' + sn + '</option>');
					});
				});
				$('.font-storable').each(function () {
					var id = $(this).attr('id');
					if (storageReadByControlId(id)) { $(this).val(storageReadByControlId(id)); }
					if (fontlist_names.indexOf(storageReadByControlId(id)) === -1) { $(this).val("'Open Sans', sans-serif"); }
				});
			}

			$('#add-new-font').click(function () {
				var howMany = $('#custom-font-list ul li').length + 1;
				var fname = $('#new-font-name').val().replace("font-family: ", "").replace(";", "");
				var furl = $('#new-font-url').val().replace("<style> ", "").replace(" </style>", "");
				if (fname && furl) {
					$("#new-font-name, #new-font-url").val("");
					$('#custom-font-list ul').append('<li><div class="font-name-added slot-storable" id="font-name-added-' + howMany + '">' + fname + '</div><div class="font-url-added slot-storable" id="font-url-added-' + howMany + '">' + furl + '</div><div class="delete-font"><div class="icon icon-trash"></div></div></li>');
					fontlist_names.push(fname); fontlist_urls.push(furl);
					$('.font-storable').each(function () { $(this).append('<option value="' + fname + '">' + fname + '</option>'); });
					storageWriteGlobalKey("customFonts", howMany);
					storageWriteGlobalKey('font-name-added-' + howMany, fname);
					storageWriteGlobalKey('font-url-added-' + howMany, furl);
					var gcfgH = Number(document.getElementById("global-configuration").style.maxHeight.replace(/px/g, ''));
					document.getElementById("global-configuration").style.maxHeight = gcfgH + 28 + "px";
					var globalMoreSettings = document.getElementById("global-more-settings") || document.getElementById("more-settings");
					if (globalMoreSettings) {
						globalMoreSettings.style.maxHeight = gcfgH + 28 + "px";
					}
				}
			});

			$('#custom-font-list ul').on('click', 'li > .delete-font', function () {
				var howMany = $('#custom-font-list ul li').length - 1;
				$(this).closest('li').remove();
				storageWriteGlobalKey("customFonts", howMany);
				for (var i = 20; i > howMany; i--) {
					storageRemoveGlobalKey('font-name-added-' + i);
					storageRemoveGlobalKey('font-url-added-' + i);
				}
			});

			// ── Popup helpers ─────────────────────────────────────────────
			function openResetPopup() { document.getElementById("reset-all").classList.remove("hide"); }
			function cancelResetPopup() { document.getElementById("reset-all").classList.add("hide"); }
			function okResetPopup() {
				localStorage.clear();
				location.reload();
			}
			function openExportPopup() { document.getElementById("export-data").classList.remove("hide"); }
			function okExportPopup() { document.getElementById("export-data").classList.add("hide"); }
			window.openResetPopup = openResetPopup;
			window.cancelResetPopup = cancelResetPopup;
			window.okResetPopup = okResetPopup;
			window.openExportPopup = openExportPopup;
			window.okExportPopup = okExportPopup;

			function showPreview(element) {
				if (element.files.length > 0) {
					var src = URL.createObjectURL(element.files[0]);
					var preview = document.getElementById("logo-file-preview");
					document.getElementById("file-preview").classList.remove("no-image");
					preview.src = src; preview.style.display = "block";
				}
			}

			function openLogoPopup(logo, logo_default) {
				document.getElementById("select-image").classList.remove("hide");
				document.getElementById("file-preview").classList.remove("no-image");
				var preview = document.getElementById("logo-file-preview");
				preview.src = $("#" + logo).attr("src"); preview.style.display = "block";
				$("#logo-file").val("");
				$(".btn-ok").attr("onclick", "okLogoPopup('" + logo + "', '" + logo_default + "')");
				$(".btn-remove").attr('style', logo === logo_default ? 'display: none' : 'display: block');
			}

			function okLogoPopup(logo, logo_default) {
				var src = document.getElementById("logo-file").files[0];
				var popup_preview = $("#logo-file-preview").attr("src");
				var preview = document.getElementById(logo);
				var alt_logo_preview = logo_default.replace("-default", "-preview");
				if (src) {
					preview.src = "../logos/" + src.name;
					$(preview).change();
					if (logo === logo_default && $("#" + alt_logo_preview).hasClass('default')) {
						$("#" + alt_logo_preview).attr("src", "../logos/" + src.name).change();
					}
				} else if (!popup_preview) {
					preview.src = $("#" + logo_default).attr("src");
					$(preview).change();
				}
				document.getElementById("select-image").classList.add("hide");
			}

			function cancelLogoPopup() { document.getElementById("select-image").classList.add("hide"); }

			function removeLogoPopup() {
				var p = document.getElementById("logo-file-preview");
				document.getElementById("file-preview").classList.add("no-image");
				$("#logo-file").val(""); p.src = ""; p.style.display = "none";
			}
			window.showPreview = showPreview;
			window.openLogoPopup = openLogoPopup;
			window.okLogoPopup = okLogoPopup;
			window.cancelLogoPopup = cancelLogoPopup;
			window.removeLogoPopup = removeLogoPopup;

			// ── Data helpers ──────────────────────────────────────────────
			function getLocalStorage() {
				var a = {};
				for (var i = 0; i < localStorage.length; i++) {
					a[localStorage.key(i)] = localStorage.getItem(localStorage.key(i));
				}
				return JSON.stringify(a);
			}
			function writeLocalStorage(data) {
				var o = JSON.parse(data);
				for (var p in o) { if (o.hasOwnProperty(p)) { localStorage.setItem(p, o[p]); } }
				location.reload();
			}
			function exportData() {
				var allData = getLocalStorage();
				var dataInput = document.getElementById("dataInput");
				if (!dataInput) {
					return;
				}
				dataInput.value = allData;
				openExportPopup();
				dataInput.select();
				try {
					document.execCommand("copy");
				} catch (e) {
					// Leave the popup open with selected JSON for manual copy.
				}
			}
			window.exportData = exportData;
			(function bindImportHandler() {
				var importInput = document.getElementById('importFile');
				if (!importInput || importInput.getAttribute("data-import-bound") === "true") {
					return;
				}
				importInput.setAttribute("data-import-bound", "true");
				importInput.onchange = function () {
					if (!this.files || !this.files[0]) {
						return;
					}
					var reader = new FileReader();
					reader.onload = function (e) {
						try {
							JSON.parse(e.target.result);
							localStorage.clear();
							writeLocalStorage(e.target.result);
						} catch (error) {
							window.alert("Import failed: invalid JSON backup file.");
						}
					};
					reader.readAsText(this.files[0]);
				};
			})();

			// ── Logo and slot helpers ─────────────────────────────────────
			function checkLogos() {
				$(".alt-logo-preview").each(function () {
					var id = $(this).attr('id');
					var defId = id.replace("-preview", "-default");
					if (!document.getElementById(defId) && id.indexOf("-right-logo-preview") !== -1) {
						defId = id.replace("-right-logo-preview", "-logo-default");
					}
					$(this).toggleClass('default', $("#" + id).attr("src") === $("#" + defId).attr("src"));
				});
			}

			function checkSlots(memory_slot, name, info, logo, rightName, rightInfo, rightLogo) {
				$("ul" + memory_slot + " li").each(function () {
					var sid = $(this).attr('id');
					var nid = $(this).children('.stored-name').attr('id');
					var iid = $(this).children('.stored-info').attr('id');
					var rnid = $(this).children('.stored-right-name').attr('id');
					var riid = $(this).children('.stored-right-info').attr('id');
					var nv = $(this).children('.stored-name').text();
					var iv = $(this).children('.stored-info').text();
					var rnv = $(this).children('.stored-right-name').text();
					var riv = $(this).children('.stored-right-info').text();
					var el = document.getElementById(sid);
					if ($('#' + nid).is(':empty') && $('#' + iid).is(':empty') && (!rnid || ($('#' + rnid).is(':empty') && $('#' + riid).is(':empty')))) {
						el.classList.remove("stored");
					} else {
						el.classList.add("stored");
					}
					var leftMatches = $(name).val() === nv && $(info).val() === iv;
					var rightMatches = true;
					if (rightName && rightInfo) {
						rightMatches = $(rightName).val() === rnv && $(rightInfo).val() === riv;
					}
					if (leftMatches && rightMatches) {
						if ((nv && iv) || (rnv && riv)) { el.classList.add("active-slot"); el.classList.remove("next-to-load"); }
					} else {
						el.classList.remove("active-slot");
					}
				});
			}

			function memorySlotsSystem(memory_slot, name, info, logo, rightName, rightInfo, rightLogo) {
				var slot_id, name_id, info_id, logo_id;

				function persistSlotValues(slotEl) {
					$(slotEl).children('.slot-storable').each(function () {
						storageWriteByControlId($(this).attr('id'), $(this).text());
					});
				}

				$("ul" + memory_slot + " li").mousedown(function () {
					slot_id = $(this).attr('id');
					name_id = $(this).children('.stored-name').attr('id');
					info_id = $(this).children('.stored-info').attr('id');
					logo_id = $(this).children('.stored-logo').attr('id');
					var right_name_id = $(this).children('.stored-right-name').attr('id');
					var right_info_id = $(this).children('.stored-right-info').attr('id');
					var right_logo_id = $(this).children('.stored-right-logo').attr('id');
					clearTimeout(this.downTimer);
					this.downTimer = setTimeout(function () {
						document.getElementById(slot_id).classList.add("delete");
						$('#' + name_id)[0].innerHTML = "";
						$('#' + info_id)[0].innerHTML = "";
						$('#' + logo_id)[0].innerHTML = "";
						if (right_name_id) { $('#' + right_name_id)[0].innerHTML = ""; }
						if (right_info_id) { $('#' + right_info_id)[0].innerHTML = ""; }
						if (right_logo_id) { $('#' + right_logo_id)[0].innerHTML = ""; }
						updateMemorySlotTooltips();
						persistSlotValues(document.getElementById(slot_id));
						refreshData();
						slotDeleted = true;
					}, 600);
				}).mouseup(function () {
					clearTimeout(this.downTimer);
					document.getElementById(slot_id).classList.remove("delete");
					if (!slotDeleted) {
						if ($('#' + name_id).is(':empty') && $('#' + info_id).is(':empty')) {
							var nv = $(name + ":text").val();
							var iv = $(info + ":text").val();
							var rnv = rightName ? $(rightName + ":text").val() : "";
							var riv = rightInfo ? $(rightInfo + ":text").val() : "";
							if ((nv && iv) || (rnv && riv)) {
								$('#' + name_id)[0].innerHTML = nv;
								$('#' + info_id)[0].innerHTML = iv;
								if (rightName && rightInfo) {
									$('#' + $(this).children('.stored-right-name').attr('id'))[0].innerHTML = rnv;
									$('#' + $(this).children('.stored-right-info').attr('id'))[0].innerHTML = riv;
								}
								updateMemorySlotTooltips();
								persistSlotValues(this);
								refreshData();
							}
						} else {
							var nl = $(this).children('#' + name_id).text();
							var il = $(this).children('#' + info_id).text();
							var slotNum = /#alt-(\d+)-/.exec(name);
							$(name + ":text").val(nl).change();
							$(info + ":text").val(il).change();
							if (rightName && rightInfo) {
								var rnameId = $(this).children('.stored-right-name').attr('id');
								var rinfoId = $(this).children('.stored-right-info').attr('id');
								$(rightName + ":text").val($(this).children('#' + rnameId).text()).change();
								$(rightInfo + ":text").val($(this).children('#' + rinfoId).text()).change();
							}
							if (slotNum) {
								maybeAutotriggerSlot(Number(slotNum[1]));
							}
						}
					} else {
						slotDeleted = false;
					}
				});
			}
			// slot handlers are attached after dynamic LT2 control construction.

			function jumpNextSlot(memory_slot, name, info, logo, alt_waiting_time, rightName, rightInfo, rightLogo) {
				var find_next = false, find_first = false, first_stored_slot, next_slot_num, to_load = 0;
				var nl = $(name + ":text").val(), il = $(info + ":text").val(), ll = $(logo).attr("src");
				var rnl = rightName ? $(rightName + ":text").val() : "";
				var ril = rightInfo ? $(rightInfo + ":text").val() : "";
				var rll = rightLogo ? $(rightLogo).attr("src") : "";
				$("ul" + memory_slot + " li").each(function () {
					var nid = $(this).children('.stored-name').attr('id'), iid = $(this).children('.stored-info').attr('id'), lid = $(this).children('.stored-logo').attr('id');
					var rnid = $(this).children('.stored-right-name').attr('id'), riid = $(this).children('.stored-right-info').attr('id'), rlid = $(this).children('.stored-right-logo').attr('id');
					var nv = $(this).children('.stored-name').text(), iv = $(this).children('.stored-info').text(), lv = $(this).children('.stored-logo').text();
					var rnv = $(this).children('.stored-right-name').text(), riv = $(this).children('.stored-right-info').text(), rlv = $(this).children('.stored-right-logo').text();
					var sn = Number($(this).children('.slot-number').text());
					var empty = ($('#' + nid).is(':empty') && $('#' + iid).is(':empty') && $('#' + lid).is(':empty') && (!rnid || ($('#' + rnid).is(':empty') && $('#' + riid).is(':empty') && $('#' + rlid).is(':empty'))));
					if (!find_first && !empty) { find_first = true; first_stored_slot = sn; }
					var leftMatch = nl === nv && il === iv;
					var rightMatch = !rightName || (rnl === rnv && ril === riv);
					if (leftMatch && rightMatch) { find_next = true; next_slot_num = sn + 1; }
					if (find_next && sn === next_slot_num && !empty) { find_next = false; to_load = sn; }
					if (find_next && (next_slot_num > 10 || empty)) { find_next = false; to_load = first_stored_slot; }
				});
				if (to_load > 0) {
					$("ul" + memory_slot + " li:nth-child(" + to_load + ")").each(function () {
						var nid = $(this).children('.stored-name').attr('id'), iid = $(this).children('.stored-info').attr('id'), lid = $(this).children('.stored-logo').attr('id');
						var rnid = $(this).children('.stored-right-name').attr('id'), riid = $(this).children('.stored-right-info').attr('id'), rlid = $(this).children('.stored-right-logo').attr('id');
						loadSlot(name, info, logo, $(this).children('#' + nid).text(), $(this).children('#' + iid).text(), $(this).children('#' + lid).text(), alt_waiting_time, false, rightName, rightInfo, rightLogo, $(this).children('#' + rnid).text(), $(this).children('#' + riid).text(), $(this).children('#' + rlid).text());
					});
				}
			}

			function loadSlot(name, info, logo, nl, il, ll, wait, from_hotkey, rightName, rightInfo, rightLogo, rnl, ril, rll) {
				if (from_hotkey === undefined) { from_hotkey = true; }
				setTimeout(function () {
					var slotMatch = /#alt-(\d+)-/.exec(name);
					var slotIndex = slotMatch ? Number(slotMatch[1]) : 1;
					$(name + ":text").val(nl);
					$(info + ":text").val(il);
					if (rightName && rightInfo) {
						$(rightName + ":text").val(rnl || "");
						$(rightInfo + ":text").val(ril || "");
					}
					if (from_hotkey) {
						maybeAutotriggerSlot(slotIndex);
					}
					refreshData();
				}, wait * 1000);
			}

			// ── Appearance & style restrictions ───────────────────────────
			function getAppearance() {
				enforceFixedLtTypes();
				getControlSlotIndexes().forEach(function (index) {
					var runtimeState = getSlotRuntime(index);
					var prefix = "#alt-" + index;
					runtimeState.waitingTime = Number($(prefix + "-animation-time").val() || $("#global-animation-time").val() || 4);
					runtimeState.autoload = $(prefix + "-autoload").is(":checked");
					runtimeState.autotrigger = $(prefix + "-autotrigger").is(":checked");
					runtimeState.componentType = $(prefix + "-component-type").val() || runtimeState.componentType;
				});
				syncLtTypeUI();
				(function () {
					var controlSlots = getConfiguredControlSlots();
					if (controlSlots.length) {
						controlSlots.forEach(function (slot, idx) {
							syncBorderControls(idx + 1);
						});
						return;
					}
					syncBorderControls(1);
					syncBorderControls(2);
				}());
				updateCustomTimeIndicators();
				styleRestrictions();
			}

			function styleRestrictions() {
				var controlSlots = getConfiguredControlSlots();

				function apply(index) {
					var slotContainer = document.getElementById("alt_" + index);
					if (!slotContainer) {
						return;
					}
					if (isControllerManagedSlot(index)) {
						return;
					}
					var prefix = "#alt-" + index;
					var componentType = $(prefix + "-component-type").val() || "single-person";
					var style = $(prefix + "-style").val() || default_style;
					var isTwoPerson = componentType === "two-person";
					var logoEl = document.getElementById("alt-" + index + "-logo");

					if (isTwoPerson) {
						$(prefix + "-align-left, " + prefix + "-align-center, " + prefix + "-align-right").prop("disabled", true);
					}

					switch (String(style)) {
						case "1":
							var alignCenter1 = document.getElementById("alt-" + index + "-align-center");
							if (alignCenter1) {
								alignCenter1.disabled = true || isTwoPerson;
								if (alignCenter1.checked) { $(prefix + "-align-left").prop('checked', true).change(); }
							}
							if (logoEl) {
								logoEl.disabled = false;
								var savedLogo1 = storageReadByControlId("alt-" + index + "-logo");
								if (savedLogo1 !== null) { $(logoEl).prop('checked', savedLogo1 === 'true'); }
							}
							var logoSize1 = document.getElementById("alt-" + index + "-logo-size");
							if (logoSize1) { logoSize1.disabled = false; }
							$(prefix + "-style-border-color-appearance > :nth-child(3)").addClass("disabled");
							break;
						case "2":
							var alignCenter2 = document.getElementById("alt-" + index + "-align-center");
							if (alignCenter2) { alignCenter2.disabled = isTwoPerson; }
							if (logoEl) { logoEl.disabled = true; $(logoEl).prop('checked', false); }
							var logoSize2 = document.getElementById("alt-" + index + "-logo-size");
							if (logoSize2) { logoSize2.disabled = false; }
							$(prefix + "-style-border-color-appearance > :nth-child(3)").removeClass("disabled");
							break;
						case "3":
							var alignCenter3 = document.getElementById("alt-" + index + "-align-center");
							if (alignCenter3) {
								alignCenter3.disabled = true || isTwoPerson;
								if (alignCenter3.checked) { $(prefix + "-align-left").prop('checked', true).change(); }
							}
							if (logoEl) {
								logoEl.disabled = false;
								var savedLogo3 = storageReadByControlId("alt-" + index + "-logo");
								if (savedLogo3 !== null) { $(logoEl).prop('checked', savedLogo3 === 'true'); }
							}
							var logoSize3 = document.getElementById("alt-" + index + "-logo-size");
							if (logoSize3) { logoSize3.disabled = true; }
							$(prefix + "-style-border-color-appearance > :nth-child(3)").removeClass("disabled");
							break;
					}
				}

				if (controlSlots.length) {
					controlSlots.forEach(function (slot, idx) {
						apply(idx + 1);
					});
					return;
				}
				apply(1);
				apply(2);
			}

			// ── Switch state ──────────────────────────────────────────────
			function checkSwitches() {
				var utils = window.ControlPanelModularUtils || {};
				masterSwitchIsOn = document.getElementById("lower-thirds-masterswitch").checked;
				if (masterSwitchIsOn) {
					document.getElementById("alt-main-config-content").classList.add("active");
				} else {
					document.getElementById("alt-main-config-content").classList.remove("active");
				}

				getControlSlotIndexes().forEach(function (index) {
					var prefix = "#alt-" + index;
					var slotSwitch = document.getElementById("lower-thirds-switch" + index);
					var slotContainer = document.getElementById("alt_" + index);
					var configContent = document.getElementById("alt-" + index + "-config-content");
					var runtimeState = getSlotRuntime(index);
					var componentType = $(prefix + "-component-type").val() || runtimeState.componentType;
					var nameVal = $(prefix + "-name").val();
					var infoVal = $(prefix + "-info").val();
					var rightNameVal = $(prefix + "-right-name").val();
					var rightInfoVal = $(prefix + "-right-info").val();
					var hasLeft = nameVal && infoVal;
					var hasRight = componentType === "two-person" ? (rightNameVal && rightInfoVal) : false;
					var slotStatus = slotStatusState[index] || {};

					runtimeState.componentType = componentType;
					if (isControllerManagedSlot(index)) {
						return;
					}
					if (!slotSwitch || !configContent) {
						return;
					}

					if (utils && typeof utils.updatePanelVisualState === "function" && utils.updatePanelVisualState({
						configContent: configContent,
						masterSwitch: document.getElementById("lower-thirds-masterswitch"),
						slotSwitch: slotSwitch
					}, {
						hasContent: hasLeft || hasRight,
						inactiveIsOn: slotStatus.inactiveIsOn
					})) {
						runtimeState.jumpnext = true;
					}
				});
			}

			// ── Send to modular bus ───────────────────────────────────────
			function colorToCSS(value, fallback) {
				var utils = window.ControlPanelModularUtils;
				if (utils && typeof utils.colorToCSS === "function") {
					return utils.colorToCSS(value, fallback);
				}
				return fallback;
			}

			function function_send() {
				var utils = window.ControlPanelModularUtils || {};
				var global_lock_active = document.getElementById("global-lock-active").checked;
				var global_active_time = $("#global-active-time").val() || 25;
				var global_inactive_time = $("#global-inactive-time").val() || 420;
				var global_oneshot = document.getElementById("global-oneshot").checked;
				var controlSlots = getConfiguredControlSlots();

				function styleIdFromStyle(styleValue) {
					var utils = window.ControlPanelModularUtils;
					if (utils && typeof utils.styleIdFromStyle === "function") {
						return utils.styleIdFromStyle(styleValue);
					}
					return "original-style-1";
				}

				function readSlot(index) {
					var d = {};
					var p = "alt-" + index;
					var k = "alt_" + index;
					var switchId = "lower-thirds-switch" + index;

					d.componentType = $("#" + p + "-component-type").val() || (index === 1 ? "single-person" : "two-person");
					$("#" + p + "-component-type").val(d.componentType);
					d.style = $("#" + p + "-style").val() || default_style;
					d.size = $("#" + p + "-size").val() || default_size;
					d.marginH = $("#" + p + "-margin-h").val() || default_margin_h;
					d.marginV = $("#" + p + "-margin-v").val() || default_margin_v;
					d.inverseRatio = $("#" + p + "-inverse-ratio").val() || default_inverse_ratio;
					d.lineSpacing = $("#" + p + "-line-spacing").val() || default_line_spacing;
					d.nameSize = 1 + d.inverseRatio * 0.1;
					d.infoSize = 2 - d.inverseRatio * 0.1;
					d.font = $("#" + p + "-font").val() || "'Open Sans', sans-serif";
					d.logoSize = Number($("#" + p + "-logo-size").val() || 0) * 0.25 + 3.5;
					d.shadowAmount = Number($("#" + p + "-shadow-amount").val() || default_shadow_amount) * 0.1;
					d.corners = Number($("#" + p + "-corners").val() || 0) * 0.25;
					d.borderThickness = $("#" + p + "-border-thickness-amount").val() || default_border_thickness_amount;
					d.nameColor = colorToCSS($("#" + p + "-name-color:text").val(), "#F2F2F2");
					d.infoColor = colorToCSS($("#" + p + "-info-color:text").val(), "#8A8A8A");
					d.rightNameColor = colorToCSS($("#" + p + "-right-name-color:text").val(), d.nameColor);
					d.rightInfoColor = colorToCSS($("#" + p + "-right-info-color:text").val(), d.infoColor);
					d.styleColor1 = colorToCSS($("#" + p + "-style-color-1:text").val(), "#D54141");
					d.styleColor2 = colorToCSS($("#" + p + "-style-color-2:text").val(), "#222222");
					d.styleColor3 = colorToCSS($("#" + p + "-style-color-3:text").val(), "#D54141");
					d.styleColor4 = colorToCSS($("#" + p + "-style-color-4:text").val(), "#222222");
					d.logoImage = $("#" + p + "-logo-preview").attr("src") || $("#" + p + "-logo-default").attr("src");
					d.rightLogoImage = $("#" + p + "-right-logo-preview").attr("src") || $("#" + p + "-logo-default").attr("src");
					d.align = d.componentType === "two-person" ? "left" : ($("input[name='" + p + "-align']:checked").val() || "left");
					d.animationTime = $("#" + p + "-animation-time").val() || 4;
					d.lockActive = $("#" + p + "-lock-active").is(":checked");
					d.oneshot = $("#" + p + "-oneshot").is(":checked");
					d.autoload = $("#" + p + "-autoload").is(":checked");
					d.autotrigger = $("#" + p + "-autotrigger").is(":checked");
					d.activeTime = d.lockActive ? "Infinity" : ($("#" + p + "-active-time").val() || global_active_time);
					d.inactiveTime = $("#" + p + "-inactive-time").val() || global_inactive_time;
					d.logoSwitch = $("#" + p + "-logo").is(":checked") ? "true" : "false";
					d.backgroundSwitch = $("#" + p + "-background").is(":checked") ? "true" : "false";
					d.shadows = $("#" + p + "-shadows").is(":checked") ? "true" : "false";
					d.nameTransform = $("#" + p + "-name-transform").is(":checked") ? "uppercase" : "normal";
					d.infoTransform = $("#" + p + "-info-transform").is(":checked") ? "uppercase" : "normal";
					d.nameWeight = $("#" + p + "-name-weight").is(":checked") ? "bold" : "lighter";
					d.infoWeight = $("#" + p + "-info-weight").is(":checked") ? "bold" : "lighter";
					d.rightNameTransform = $("#" + p + "-right-name-transform").is(":checked") ? "uppercase" : "normal";
					d.rightInfoTransform = $("#" + p + "-right-info-transform").is(":checked") ? "uppercase" : "normal";
					d.rightNameWeight = $("#" + p + "-right-name-weight").is(":checked") ? "bold" : "lighter";
					d.rightInfoWeight = $("#" + p + "-right-info-weight").is(":checked") ? "bold" : "lighter";
					d.borderSwitch = ($("#" + p + "-border-thickness").is(":checked") || $("#" + p + "-border-color").is(":checked")) ? "true" : "false";
					d.preview = $("#" + p + "-preview").is(":checked") ? "true" : "false";
					d.name = $("#" + p + "-name:text").val() || "";
					d.info = $("#" + p + "-info:text").val() || "";
					d.rightName = $("#" + p + "-right-name:text").val() || "";
					d.rightInfo = $("#" + p + "-right-info:text").val() || "";
					d.switchState = (masterSwitchIsOn && $("#" + switchId).is(":checked")) ? "true" : "false";

					var hasLeft = d.name.length > 0 && d.info.length > 0;
					var hasRight = d.rightName.length > 0 && d.rightInfo.length > 0;
					d.visible = d.switchState === "true" && (hasLeft || (d.componentType === "two-person" && hasRight));

					var styleSettings = utils && typeof utils.buildSlotStyleSettings === "function"
						? utils.buildSlotStyleSettings({
							globalAnimationTime: $("#global-animation-time").val() || 4,
							globalActiveTime: global_active_time,
							globalInactiveTime: global_inactive_time,
							globalOneshot: global_oneshot,
							key: k,
							switchState: d.switchState === "true",
							preview: d.preview === "true",
							style: d.style,
							componentType: d.componentType,
							name: d.name,
							info: d.info,
							rightName: d.rightName,
							rightInfo: d.rightInfo,
							rightLogoImage: d.rightLogoImage,
							inverseRatio: d.inverseRatio,
							nameTransform: d.nameTransform,
							infoTransform: d.infoTransform,
							nameWeight: d.nameWeight,
							infoWeight: d.infoWeight,
							rightNameTransform: d.rightNameTransform,
							rightInfoTransform: d.rightInfoTransform,
							rightNameWeight: d.rightNameWeight,
							rightInfoWeight: d.rightInfoWeight,
							nameColor: d.nameColor,
							infoColor: d.infoColor,
							rightNameColor: d.rightNameColor,
							rightInfoColor: d.rightInfoColor,
							logoSwitch: d.logoSwitch === "true",
							backgroundSwitch: d.backgroundSwitch === "true",
							shadows: d.shadows === "true",
							align: d.align,
							size: d.size,
							marginH: d.marginH,
							marginV: d.marginV,
							font: d.font,
							logoImage: d.logoImage,
							logoSize: d.logoSize,
							shadowAmount: d.shadowAmount,
							corners: d.corners,
							borderSwitch: d.borderSwitch === "true",
							styleColor1: d.styleColor1,
							styleColor2: d.styleColor2,
							styleColor3: d.styleColor3,
							styleColor4: d.styleColor4,
							lineSpacing: d.lineSpacing,
							borderThickness: d.borderThickness,
							animationTime: d.animationTime,
							activeTime: d.activeTime,
							inactiveTime: d.inactiveTime,
							oneshot: d.oneshot,
							autoload: d.autoload,
							autotrigger: d.autotrigger,
							lockActive: d.lockActive
						})
						: {};

					return utils && typeof utils.buildSlotUpdatePayload === "function"
						? utils.buildSlotUpdatePayload({
							slotId: "slot-" + index,
							componentType: d.componentType,
							style: d.style,
							name: d.name,
							info: d.info,
							logoSwitch: d.logoSwitch === "true",
							logoImage: d.logoImage,
							leftName: d.name,
							leftInfo: d.info,
							leftLogo: d.logoImage,
							rightName: d.componentType === "two-person" ? d.rightName : "",
							rightInfo: d.componentType === "two-person" ? d.rightInfo : "",
							rightLogo: d.componentType === "two-person" ? d.rightLogoImage : "",
							rightNameColor: d.componentType === "two-person" ? d.rightNameColor : "",
							rightInfoColor: d.componentType === "two-person" ? d.rightInfoColor : "",
							rightNameTransform: d.componentType === "two-person" ? d.rightNameTransform : "",
							rightInfoTransform: d.componentType === "two-person" ? d.rightInfoTransform : "",
							rightNameWeight: d.componentType === "two-person" ? d.rightNameWeight : "",
							rightInfoWeight: d.componentType === "two-person" ? d.rightInfoWeight : "",
							visible: d.visible,
							align: d.align,
							styleSettings: styleSettings
						})
						: { slotId: "slot-" + index, patch: { componentId: d.componentType, styleId: styleIdFromStyle(d.style), settings: {}, styleSettings: styleSettings } };
				}

				function getTargetSlotIndexes(defaultIndex, componentKey) {
					var utils = window.ControlPanelModularUtils;
					if (utils && typeof utils.getTargetSlotIndexes === "function") {
						return utils.getTargetSlotIndexes(defaultIndex, componentKey);
					}
					return [defaultIndex];
				}

				$('.slot-number').toggleClass("hide", document.getElementById("set-slot-numbers").checked);
				$('.switch, .drag-handle, .main-title').toggleClass("switch-left", document.getElementById("set-switch-position").checked);
				if (document.getElementById("set-preview").checked) {
					$('#alt-preview, .preview-btn').removeClass("hide");
				} else {
					$('#alt-preview, .preview-btn').addClass("hide");
				}

				getTargetSlotIndexes(2, "two-person").forEach(function (index) {
					if (!document.getElementById("alt_" + index)) {
						return;
					}
					bus.emit("slot/update", readSlot(index));
				});
			}

			// ── Refresh ───────────────────────────────────────────────────
			function refreshData() {
				checkLogos();
				if (!isControllerManagedSlot(2)) {
					checkSlots("#alt-2-memory-slots", "#alt-2-name", "#alt-2-info", "#alt-2-logo-preview", "#alt-2-right-name", "#alt-2-right-info", "#alt-2-right-logo-preview");
				}
				updateMemorySlotTooltips();
				getAppearance();
				checkSwitches();
				function_send();
			}

			function updateMemorySlotTooltips() {
				var tooltipsToggle = document.getElementById("set-tooltips");
				var enabled = !!(tooltipsToggle && tooltipsToggle.checked);
				function escapeHtml(value) {
					return String(value || "")
						.replace(/&/g, "&amp;")
						.replace(/</g, "&lt;")
						.replace(/>/g, "&gt;")
						.replace(/\"/g, "&quot;")
						.replace(/'/g, "&#39;");
				}
				$("#alt-2-memory-slots li").each(function () {
					var leftName = $(this).children('.stored-name').text().trim();
					var leftInfo = $(this).children('.stored-info').text().trim();
					var rightName = $(this).children('.stored-right-name').text().trim();
					var rightInfo = $(this).children('.stored-right-info').text().trim();
					var isStored = $(this).hasClass("stored") || !!(leftName || leftInfo || rightName || rightInfo);
					var tooltipEl = $(this).children(".tooltiptext");

					if (!enabled || !isStored) {
						tooltipEl.remove();
						$(this).removeAttr("title");
						return;
					}

					tooltipEl.remove();
					$(this).prepend(
						'<span class="tooltiptext">'
						+ escapeHtml(leftName)
						+ '<br>'
						+ escapeHtml(leftInfo)
						+ '<hr>'
						+ escapeHtml(rightName)
						+ '<br>'
						+ escapeHtml(rightInfo)
						+ '<hr><p>Click and hold to delete.</p></span>'
					);
					$(this).removeAttr("title");
				});
			}

			function bindTooltipRefreshTriggers() {
				if (window.__ltTooltipRefreshBindTP) {
					return;
				}
				window.__ltTooltipRefreshBindTP = true;
				$(document).on("mouseup.ltTooltipTP keyup.ltTooltipTP", "#alt-2-memory-slots li", function () {
					setTimeout(updateMemorySlotTooltips, 0);
				});
				$(document).on("mousedown.ltTooltipTP", "#alt-2-memory-slots li", function () {
					setTimeout(updateMemorySlotTooltips, 650);
				});
			}

			// ── Tooltips ──────────────────────────────────────────────────
			function settingsTooltips() {
				var t = {
					anim_time: "Length of the in and out animation.<br>Default: 4 sec.",
					active_time: "How long the LT is active.<br>Default: 25 sec.",
					inactive_time: "How long the LT is inactive.<br>Default: 420 sec.",
					lock_active: "Lock the active state: Always active.",
					oneshot: "Oneshot: Turns off the LT Switch when it goes into inactive state.",
					preview: "Show/hide the LT in the preview window",
					style: "Style: Changes the look of the LT.",
					size: "Size of the LT.",
					margin: "Horizontal and vertical margin.",
					text_size: "Ratio between the size of the texts.",
					line_spacing: "Space between texts.",
					font: "LT Text font.",
					logo_show: "Show/hide the logo image.",
					logo_size: "Size of the logo image.",
					shadow: "Show/hide shadows.",
					shadow_opacity: "Shadows opacity.",
					fill_colors: "Enable/disable fill or background colors.",
					corners: "Round corners.",
					borders: "Enable/disable borders.",
					borders_thickness: "Border thickness.",
					clean: "Clear the text fields and set the logo to default.",
					autotrigger: "Autotrigger: Turns on the switch automatically when a slot memory is loaded.",
					autoload: "Autoload: Loads automatically the next memory slot.",
					custom_times: "Show/hide custom time settings.",
					preview_window: "Show/hide preview window."
				};
				$("#global-animation-time, #alt-1-animation-time, #alt-2-animation-time").attr("title", t.anim_time);
				$("#global-active-time, #alt-1-active-time, #alt-2-active-time").attr("title", t.active_time);
				$("#global-inactive-time, #alt-1-inactive-time, #alt-2-inactive-time").attr("title", t.inactive_time);
				$("#global-lock-active, #alt-1-lock-active, #alt-2-lock-active").parent().attr("title", t.lock_active);
				$("#global-oneshot, #alt-1-oneshot, #alt-2-oneshot").parent().attr("title", t.oneshot);
				$("#alt-1-preview, #alt-2-preview").parent().attr("title", t.preview);
				$("#alt-1-style, #alt-2-style").parent().parent().attr("title", t.style);
				$("#alt-1-size, #alt-2-size").parent().parent().attr("title", t.size);
				$("#alt-1-margin-h, #alt-2-margin-h").parent().parent().attr("title", t.margin);
				$("#alt-1-inverse-ratio, #alt-2-inverse-ratio").parent().parent().attr("title", t.text_size);
				$("#alt-1-line-spacing, #alt-2-line-spacing").parent().parent().attr("title", t.line_spacing);
				$("#alt-1-font, #alt-2-font").parent().attr("title", t.font);
				$("#alt-1-logo, #alt-2-logo").parent().attr("title", t.logo_show);
				$("#alt-1-logo-size, #alt-2-logo-size").parent().attr("title", t.logo_size);
				$("#alt-1-shadows, #alt-2-shadows").parent().attr("title", t.shadow);
				$("#alt-1-shadow-amount, #alt-2-shadow-amount").parent().attr("title", t.shadow_opacity);
				$("#alt-1-background, #alt-2-background").parent().attr("title", t.fill_colors);
				$("#alt-1-corners, #alt-2-corners").parent().parent().attr("title", t.corners);
				$("#alt-1-border-thickness, #alt-1-border-color, #alt-2-border-thickness, #alt-2-border-color").parent().attr("title", t.borders);
				$("#alt-1-border-thickness-amount, #alt-2-border-thickness-amount").parent().attr("title", t.borders_thickness);
				$("#alt-1-clean-inputs, #alt-2-clean-inputs").attr("title", t.clean);
				$("#alt-1-autotrigger, #alt-2-autotrigger").parent().attr("title", t.autotrigger);
				$("#alt-1-autoload, #alt-2-autoload").parent().attr("title", t.autoload);
				$("#alt-1-custom-times, #alt-2-custom-times").attr("title", t.custom_times);
				$("#toggle-preview").attr("title", t.preview_window);
				$(document).tooltip({
					show: { delay: 600, duration: 200 },
					open: function (event, ui) { ui.tooltip.hover(function () { $(this).fadeTo("slow", 0.2); }); },
					content: function () { return $(this).attr("title"); }
				});
			}

			// ── Load / save ───────────────────────────────────────────────
			function loadData() {
				$('.storable').each(function () {
					var id = $(this).attr('id');
					var val = storageReadByControlId(id);
					var def = $(this).attr('value');
					if (val) { $(this).val(val); } else if (def) { $(this).val(def); }
					if (this.jscolor) { this.jscolor.fromString(this.value); }
				});
				$('.logo-storable').each(function () {
					var id = $(this).attr('id');
					var val = storageReadByControlId(id);
					if (val && val !== "undefined" && val !== "") {
						$(this).attr('src', val);
					} else if (id === "alt-1-logo-preview" || id === "alt-1-logo-default" || id === "alt-1-right-logo-preview") {
						$(this).attr('src', alt_1_logo_default);
					} else if (id === "alt-2-logo-preview" || id === "alt-2-right-logo-preview" || id === "alt-2-logo-default") {
						$(this).attr('src', alt_2_logo_default);
					}
				});
				$('.slot-storable').each(function () {
					var id = $(this).attr('id');
					var val = storageReadByControlId(id);
					if (val) { $(this).text(val); }
				});
				$('.checkbox-storable, .radio-storable').each(function () {
					var id = $(this).attr('id');
					var val = storageReadByControlId(id);
					if (val) { $(this).prop('checked', val === 'true'); }
				});
				$('.title-storable').each(function () {
					var id = $(this).attr('id');
					var val = storageReadByControlId(id);
					if (val) { $(this).text(val); }
				});
			}

			function saveData() {
				var __saveDataParams = new URLSearchParams(window.location.search || '');
				var __isAutomation = __saveDataParams.get('automation') === '1' || __saveDataParams.get('noPreview') === '1';
				if (localStorage.length === 0 && !__isAutomation) { okResetPopup(); }
				function shouldSkipLegacyRefresh(element) {
					return isControllerManagedElement(element);
				}
				$('.storable').change(function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					storageWriteByControlId($(this).attr('id'), $(this).val());
				});
				$(':input[type=text], :input[type=number]').on('input', function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					storageWriteByControlId($(this).attr('id'), $(this).val());
				});
				$('.logo-storable').change(function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					storageWriteByControlId($(this).attr('id'), $(this).attr('src'));
				});
				$('.slot-storable, .title-storable').change(function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					storageWriteByControlId($(this).attr('id'), $(this).text());
				});
				$('.checkbox-storable').change(function () {
					if ($(this).hasClass('twin-checkbox')) {
						var twin = $(this).parents('.grid-row').find('.twin-checkbox').not(this);
						twin.prop('checked', $(this).is(':checked'));
						storageWriteByControlId(twin.attr('id'), twin.is(':checked'));
					}
					storageWriteByControlId($(this).attr('id'), $(this).is(':checked'));
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
				});
				$('.radio-storable').change(function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					var rn = $(this).attr('name');
					$(':input[name=' + rn + ']').each(function () {
						storageWriteByControlId($(this).attr('id'), $(this).is(':checked'));
					});
				});
				$('.font-storable, .select-settings-storable').change(function () {
					if (!shouldSkipLegacyRefresh(this)) {
						refreshData();
					}
					storageWriteByControlId($(this).attr('id'), this.value);
				});
				$(':button').on('click', function () {
					$(this).parent().find('input').change();
				});
			}

			// ── Preview toggle & clear inputs ─────────────────────────────
			$("#toggle-preview").click(function () {
				document.getElementById("toggle-preview").classList.toggle("active");
				document.getElementById("alt-preview").classList.toggle("active");
				document.getElementById("alt-panel").style.marginBottom =
					document.getElementById("alt-panel").style.marginBottom === "0px" ? "220px" : "0px";
			});

			$("#alt-1-clean-inputs").click(function () {
			if (isControllerManagedElement(this)) {
					return;
				}
				$("#alt-1-name:text").val("").change();
				$("#alt-1-info:text").val("").change();
				$("#alt-1-logo-preview").attr("src", $("#alt-1-logo-default").attr("src")).change();
				$("#alt-1-right-name:text").val("").change();
				$("#alt-1-right-info:text").val("").change();
				$("#alt-1-right-logo-preview").attr("src", $("#alt-1-logo-default").attr("src")).change();
			});

			$("#alt-2-clean-inputs").click(function () {
			if (isControllerManagedElement(this)) {
					return;
				}
				$("#alt-2-name:text").val("").change();
				$("#alt-2-info:text").val("").change();
				$("#alt-2-right-name:text").val("").change();
				$("#alt-2-right-info:text").val("").change();
				$("#alt-2-logo-preview").attr("src", $("#alt-2-logo-default").attr("src")).change();
				$("#alt-2-right-logo-preview").attr("src", $("#alt-2-logo-default").attr("src")).change();
			});

			// ── Rename titles ─────────────────────────────────────────────
			var oriVal;
			$(".renameable").on('dblclick', function () {
			if (isControllerManagedElement(this)) {
					return;
				}
				var titleDiv = $(this);
				oriVal = titleDiv.text() || oriVal;
				titleDiv.text("");
				$("<input type='text' value='" + oriVal + "' maxlength='40'>").appendTo(this).focus().change(function () {
					titleDiv.text($(this).val());
				});
			});
			$(".renameable").on('focusout', '> input', function () { $(this).remove(); });

			// ── Init ──────────────────────────────────────────────────────
			if (window.ControlPanelRuntimeV4 && typeof window.ControlPanelRuntimeV4.initializeComponent === "function") {
				window.ControlPanelRuntimeV4.initializeComponent({
					slotIndex: 2,
					settingsTooltips: settingsTooltips,
					loadDefaultValues: loadDefaultValues,
					loadData: loadData,
					enforceFixedLtTypes: enforceFixedLtTypes,
					refreshMemorySlots: function () {
						// Re-run slot visual checks after loadData has populated slot text.
						var slotContainer = document.getElementById('alt_2');
						if (slotContainer && typeof slotContainer.__refreshMemorySlots === 'function') {
							slotContainer.__refreshMemorySlots();
						}
					},
					setupMemorySlots: function () {
						memorySlotsSystem("#alt-2-memory-slots", "#alt-2-name", "#alt-2-info", "#alt-2-logo-preview", "#alt-2-right-name", "#alt-2-right-info", "#alt-2-right-logo-preview");
					},
					bindTooltipRefreshTriggers: bindTooltipRefreshTriggers,
					updateCustomFontList: updateCustomFontList,
					refreshData: refreshData,
					checkSwitches: checkSwitches,
					saveData: saveData,
					syncLtTypeUI: syncLtTypeUI
				});
			} else {
				// Fallback if v4 runtime not available (legacy compatibility)
				settingsTooltips();
				loadDefaultValues();
				loadData();
				enforceFixedLtTypes();
				if (!isControllerManagedSlot(2)) {
					memorySlotsSystem("#alt-2-memory-slots", "#alt-2-name", "#alt-2-info", "#alt-2-logo-preview", "#alt-2-right-name", "#alt-2-right-info", "#alt-2-right-logo-preview");
				}
				bindTooltipRefreshTriggers();
				updateCustomFontList();
				refreshData();
				checkSwitches();
				saveData();
				syncLtTypeUI();
			}

			bus.on("slot/status", function (payload) {
				if (!payload || !payload.slotId) {
					return;
				}
				var match = /slot-(\d+)/.exec(payload.slotId);
				if (!match) {
					return;
				}
				var index = Number(match[1]);
				var previous = slotStatusState[index] || {};
				var isControllerManaged = isControllerManagedSlot(index);
				slotStatusState[index] = payload;
				if (!isControllerManaged) {
					updateTimeMonitors(index, payload.activeCounter, payload.inactiveCounter);
				}
				if (!isControllerManaged && !previous.activeIsOn && payload.activeIsOn) {
					getSlotRuntime(index).jumpnext = true;
				}
				if (!isControllerManaged && !previous.inactiveIsOn && payload.inactiveIsOn) {
					var runtimeState = getSlotRuntime(index);
					if (runtimeState.autoload && runtimeState.jumpnext) {
						runtimeState.jumpnext = false;
						jumpNextSlot(
							"#alt-" + index + "-memory-slots",
							"#alt-" + index + "-name",
							"#alt-" + index + "-info",
							"#alt-" + index + "-logo-preview",
							runtimeState.waitingTime || 0,
							"#alt-" + index + "-right-name",
							"#alt-" + index + "-right-info",
							"#alt-" + index + "-right-logo-preview"
						);
					}
				}
				checkSwitches();
			});

			$(document).ready(function () {
				$('#defaultTab').click();
			});
})();
