(function () {
			if (window.__lt1ControlPanelIsolatedLoaded) {
				return;
			}
			window.__lt1ControlPanelIsolatedLoaded = true;

			// ── Modular bus ──────────────────────────────────────────────
			var runtime = window.ModularRuntime;
			var bus = runtime.createEventBus("obs-lower-thirds-modular");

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
			var alt_1_component_type = "single-person";
			var alt_1_style, alt_1_inverse_ratio;
			var alt_1_name_size, alt_1_info_size, alt_1_size, alt_1_line_spacing;
			var alt_1_margin_h, alt_1_margin_v, alt_1_font;
			var alt_1_logo_size, alt_1_shadow_amount, alt_1_corners;
			var alt_1_border_thickness_amount;
			var alt_1_shadows, alt_1_lock_active, alt_1_oneshot;
			var alt_1_autoload, alt_1_autotrigger, alt_1_jumpnext, alt_1_waiting_time;
			var alt_2_autoload, alt_2_autotrigger, alt_2_jumpnext, alt_2_waiting_time;
			var alt_1_active_time_monitor = 0;
			var alt_1_inactive_time_monitor = 0;
			var alt_2_active_time_monitor = 0;
			var alt_2_inactive_time_monitor = 0;
			var slotStatusState = {
				1: { activeCounter: 0, inactiveCounter: 0, activeIsOn: false, inactiveIsOn: false },
				2: { activeCounter: 0, inactiveCounter: 0, activeIsOn: false, inactiveIsOn: false }
			};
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

			function updateCustomTimeIndicators() {
				[1, 2].forEach(function (index) {
					var prefix = "#alt-" + index;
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
				function apply(index) {
					var prefix = "#alt-" + index;
					var componentType = index === 1 ? "single-person" : "two-person";
					$(prefix + "-component-type").val(componentType);
					var isTwoPerson = componentType === "two-person";
					$(prefix + "-right-person").toggleClass("is-hidden", !isTwoPerson);
					$(prefix + "-align-left, " + prefix + "-align-center, " + prefix + "-align-right").prop("disabled", isTwoPerson);
					if (index === 1) {
						alt_1_component_type = componentType;
					}
				}

				if (slotIndex === 1 || slotIndex === 2) {
					apply(slotIndex);
				} else {
					apply(1);
					apply(2);
				}
			}

			// NOTE: buildSlot2ControlFromSlot1() has been removed as it's superseded by
			// the ModularPanels registry pattern (see lines 238-250 below).

			function enforceFixedLtTypes() {
				$("#alt-1-component-type").val("single-person").prop("disabled", true).closest(".lt-type-control").addClass("is-hidden");
				$("#alt-2-component-type").val("two-person").prop("disabled", true).closest(".lt-type-control").addClass("is-hidden");
			}

			// ── Inject component panel HTML from ModularPanels registry ──
			(function () {
				var panels = window.ModularPanels;
				var lt1Panel = panels && panels["single-person"] && panels["single-person"].html;
				if (lt1Panel) {
					var container = document.getElementById("alt_1");
					if (container) {
						container.innerHTML = lt1Panel;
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
				more[i].onclick = function () {
					this.classList.toggle("active");
					var hideMore = this.nextElementSibling;
					if (hideMore.style.maxHeight) {
						hideMore.style.maxHeight = null;
						hideMore.style.display = "";
					} else {
						hideMore.style.display = "block";
						if (!document.querySelector(".tablinks.active")) {
							var defaultTab = document.getElementById("defaultTab");
							if (defaultTab) {
								defaultTab.click();
							}
						}
						hideMore.style.maxHeight = hideMore.scrollHeight + "px";
						updateMoreMaxHeight();
					}
				};
			}

			// ── Theme ────────────────────────────────────────────────────
			var theme = localStorage.getItem('theme') ? localStorage.getItem('theme') : 'dark';
			$('head').append('<link rel="stylesheet" href="../common/css/themes/' + theme + '/theme.css"/>');

			function changeTheme(newTheme) {
				$('link[href="../common/css/themes/' + theme + '/theme.css"]').remove();
				var head = document.getElementsByTagName('head')[0];
				var link = document.createElement('link');
				link.rel = "stylesheet";
				link.href = "../common/css/themes/" + newTheme + "/theme.css";
				head.appendChild(link);
				theme = newTheme;
			}
			window.changeTheme = changeTheme;

			var themes = ['acri', 'dark', 'rachni'];
			$.each(themes, function (i) {
				var selected = (themes[i] === theme) ? 'selected' : '';
				$('#alt-main-config-content #theme').append('<option name="' + themes[i] + '" ' + selected + '>' + themes[i] + '</option>');
			});

			// ── Tabs ─────────────────────────────────────────────────────
			function openTab(element, tabName) {
				var tabcontent = document.getElementsByClassName("tabcontent");
				for (var i = 0; i < tabcontent.length; i++) {
					tabcontent[i].style.display = "none";
					tabcontent[i].style.maxHeight = null;
				}
				var tablinks = document.getElementsByClassName("tablinks");
				for (var j = 0; j < tablinks.length; j++) { tablinks[j].classList.remove("active"); }
				var target = document.getElementById("tab-" + tabName);
				if (target) {
					target.style.display = "block";
					target.style.maxHeight = target.scrollHeight + "px";
				}
				element.classList.add("active");
				updateMoreMaxHeight();
			}
			window.openTab = openTab;

			// ── Custom fonts ─────────────────────────────────────────────
			if (localStorage.getItem("customFonts") == null) {
				customFonts = 0;
			} else {
				customFonts = Number(localStorage.getItem("customFonts"));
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
					if (localStorage.getItem(id)) { $(this).val(localStorage.getItem(id)); }
					if (fontlist_names.indexOf(localStorage.getItem(id)) === -1) { $(this).val("'Open Sans', sans-serif"); }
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
					localStorage.setItem("customFonts", howMany);
					localStorage.setItem('font-name-added-' + howMany, fname);
					localStorage.setItem('font-url-added-' + howMany, furl);
					var gcfgH = Number(document.getElementById("global-configuration").style.maxHeight.replace(/px/g, ''));
					document.getElementById("global-configuration").style.maxHeight = gcfgH + 28 + "px";
					document.getElementById("more-settings").style.maxHeight = gcfgH + 28 + "px";
				}
			});

			$('#custom-font-list ul').on('click', 'li > .delete-font', function () {
				var howMany = $('#custom-font-list ul li').length - 1;
				$(this).closest('li').remove();
				localStorage.setItem("customFonts", howMany);
				for (var i = 20; i > howMany; i--) {
					localStorage.removeItem('font-name-added-' + i);
					localStorage.removeItem('font-url-added-' + i);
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
				document.getElementById("dataInput").value = allData;
				openExportPopup();
				document.getElementById("dataInput").select();
				document.execCommand("copy");
			}
			window.exportData = exportData;
			document.getElementById('importFile').onchange = function () {
				var reader = new FileReader();
				reader.onload = function (e) { localStorage.clear(); writeLocalStorage(e.target.result); };
				reader.readAsText(this.files[0]);
			};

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
						localStorage.setItem($(this).attr('id'), $(this).text());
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
				alt_1_component_type = "single-person";
				alt_1_style = $("#alt-1-style").val() || default_style;
				$("#alt-1-style").val(alt_1_style);
				alt_1_inverse_ratio = $("#alt-1-inverse-ratio").val() || default_inverse_ratio;
				alt_1_name_size = 1 + alt_1_inverse_ratio * 0.1;
				alt_1_info_size = 2 - alt_1_inverse_ratio * 0.1;
				alt_1_line_spacing = $("#alt-1-line-spacing").val() || default_line_spacing;
				alt_1_size = $("#alt-1-size").val() || default_size;
				alt_1_logo_size = Number($("#alt-1-logo-size").val()) * 0.25 + 3.5 || default_logo_size_em;
				alt_1_shadow_amount = $("#alt-1-shadow-amount").val() * 0.1 || default_shadow_amount_em;
				alt_1_corners = (Number($("#alt-1-corners").val()) * 0.25) || default_corners;
				alt_1_border_thickness_amount = $("#alt-1-border-thickness-amount").val() || default_border_thickness_amount;
				alt_1_margin_h = $("#alt-1-margin-h").val() || default_margin_h;
				alt_1_margin_v = $("#alt-1-margin-v").val() || default_margin_v;
				alt_1_waiting_time = Number($("#alt-1-animation-time").val() || $("#global-animation-time").val() || 4);
				alt_2_waiting_time = Number($("#alt-2-animation-time").val() || $("#global-animation-time").val() || 4);
				alt_1_autoload = $("#alt-1-autoload").is(":checked");
				alt_2_autoload = $("#alt-2-autoload").is(":checked");
				alt_1_autotrigger = $("#alt-1-autotrigger").is(":checked");
				alt_2_autotrigger = $("#alt-2-autotrigger").is(":checked");
				syncLtTypeUI(1);
				syncBorderControls(1);
				
				updateCustomTimeIndicators();
				styleRestrictions();
			}

			function styleRestrictions() {
				function apply(index) {
					if (!document.getElementById("alt_" + index)) {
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
								var savedLogo1 = localStorage.getItem("alt-" + index + "-logo");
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
								var savedLogo3 = localStorage.getItem("alt-" + index + "-logo");
								if (savedLogo3 !== null) { $(logoEl).prop('checked', savedLogo3 === 'true'); }
							}
							var logoSize3 = document.getElementById("alt-" + index + "-logo-size");
							if (logoSize3) { logoSize3.disabled = true; }
							$(prefix + "-style-border-color-appearance > :nth-child(3)").removeClass("disabled");
							break;
					}
				}

				apply(1);
			}

			// ── Switch state ──────────────────────────────────────────────
			function checkSwitches() {
				masterSwitchIsOn = document.getElementById("lower-thirds-masterswitch").checked;
				if (masterSwitchIsOn) {
					document.getElementById("alt-main-config-content").classList.add("active");
				} else {
					document.getElementById("alt-main-config-content").classList.remove("active");
				}

				if (masterSwitchIsOn && document.getElementById("lower-thirds-switch1").checked) {
					var name1 = $("#alt-1-name").val(), info1 = $("#alt-1-info").val();
					var rightName1 = $("#alt-1-right-name").val(), rightInfo1 = $("#alt-1-right-info").val();
					var hasLeft = name1 && info1;
					var hasRight = alt_1_component_type === "two-person" ? (rightName1 && rightInfo1) : false;
					var slot1Status = slotStatusState[1] || {};
					if ((hasLeft || hasRight) && !slot1Status.inactiveIsOn) {
						document.getElementById("alt-1-config-content").classList.remove("inactive");
						document.getElementById("alt-1-config-content").classList.add("active");
						alt_1_jumpnext = true;
					} else {
						document.getElementById("alt-1-config-content").classList.remove("active");
						document.getElementById("alt-1-config-content").classList.add("inactive");
					}
				} else {
					document.getElementById("alt-1-config-content").className = '';
					if (masterSwitchIsOn && !document.getElementById("lower-thirds-switch1").checked) {
						// off state keeps no class
					}
				}

				if (masterSwitchIsOn && document.getElementById("lower-thirds-switch2") && document.getElementById("lower-thirds-switch2").checked) {
					var leftName2 = $("#alt-2-name").val(), leftInfo2 = $("#alt-2-info").val();
					var rightName2 = $("#alt-2-right-name").val(), rightInfo2 = $("#alt-2-right-info").val();
					var slot2Status = slotStatusState[2] || {};
					if (((leftName2 && leftInfo2) || (rightName2 && rightInfo2)) && !slot2Status.inactiveIsOn) {
						document.getElementById("alt-2-config-content").classList.remove("inactive");
						document.getElementById("alt-2-config-content").classList.add("active");
						alt_2_jumpnext = true;
					} else {
						document.getElementById("alt-2-config-content").classList.remove("active");
						document.getElementById("alt-2-config-content").classList.add("inactive");
					}
				} else {
					if (document.getElementById("alt-2-config-content")) {
						document.getElementById("alt-2-config-content").className = '';
					}
				}
			}

			// ── Send to modular bus ───────────────────────────────────────
			function colorToCSS(value, fallback) {
				if (value === undefined || value === null) {
					return fallback;
				}
				var raw = String(value).trim();
				if (!raw) {
					return fallback;
				}
				if (/^(rgba?|hsla?)\(/i.test(raw) || raw === "transparent" || raw === "none") {
					return raw;
				}
				if (raw.charAt(0) === '#') {
					return raw;
				}
				if (/^[0-9a-fA-F]{3,8}$/.test(raw)) {
					return '#' + raw;
				}
				return raw;
			}

			function function_send() {
				var global_lock_active = document.getElementById("global-lock-active").checked;
				var global_active_time = $("#global-active-time").val() || 25;
				var global_inactive_time = $("#global-inactive-time").val() || 420;
				var global_oneshot = document.getElementById("global-oneshot").checked;

				function styleIdFromStyle(styleValue) {
					if (String(styleValue) === "2") { return "original-style-2"; }
					if (String(styleValue) === "3") { return "original-style-3"; }
					return "original-style-1";
				}

				function readSlot(index) {
					var d = {};
					var p = "alt-" + index;
					var k = "alt_" + index;
					var switchId = "lower-thirds-switch" + index;

					d.componentType = index === 1 ? "single-person" : "two-person";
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
					d.align = index === 2 ? "left" : ($("input[name='" + p + "-align']:checked").val() || "left");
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

					var styleSettings = {};
					styleSettings.global_animation_time = $("#global-animation-time").val() || 4;
					styleSettings.global_active_time = global_active_time;
					styleSettings.global_inactive_time = global_inactive_time;
					styleSettings.global_oneshot = global_oneshot;
					styleSettings[k + "_switch"] = d.switchState;
					styleSettings[k + "_preview"] = d.preview;
					styleSettings[k + "_style"] = d.style;
					styleSettings[k + "_component_type"] = d.componentType;
					styleSettings[k + "_name"] = d.name;
					styleSettings[k + "_info"] = d.info;
					styleSettings[k + "_right_name"] = d.rightName;
					styleSettings[k + "_right_info"] = d.rightInfo;
					styleSettings[k + "_right_logo_image"] = d.rightLogoImage;
					styleSettings[k + "_name_size"] = d.nameSize;
					styleSettings[k + "_info_size"] = d.infoSize;
					styleSettings[k + "_name_transform"] = d.nameTransform;
					styleSettings[k + "_info_transform"] = d.infoTransform;
					styleSettings[k + "_name_weight"] = d.nameWeight;
					styleSettings[k + "_info_weight"] = d.infoWeight;
					styleSettings[k + "_right_name_transform"] = d.rightNameTransform;
					styleSettings[k + "_right_info_transform"] = d.rightInfoTransform;
					styleSettings[k + "_right_name_weight"] = d.rightNameWeight;
					styleSettings[k + "_right_info_weight"] = d.rightInfoWeight;
					styleSettings[k + "_name_color"] = d.nameColor;
					styleSettings[k + "_info_color"] = d.infoColor;
					styleSettings[k + "_right_name_color"] = d.rightNameColor;
					styleSettings[k + "_right_info_color"] = d.rightInfoColor;
					styleSettings[k + "_logo_switch"] = d.logoSwitch;
					styleSettings[k + "_background_switch"] = d.backgroundSwitch;
					styleSettings[k + "_shadows"] = d.shadows;
					styleSettings[k + "_align"] = d.align;
					styleSettings[k + "_size"] = d.size;
					styleSettings[k + "_margin_h"] = d.marginH;
					styleSettings[k + "_margin_v"] = d.marginV;
					styleSettings[k + "_font"] = d.font;
					styleSettings[k + "_logo_image"] = d.logoImage;
					styleSettings[k + "_logo_size"] = d.logoSize;
					styleSettings[k + "_shadow_amount"] = d.shadowAmount;
					styleSettings[k + "_corners"] = d.corners;
					styleSettings[k + "_border_switch"] = d.borderSwitch;
					styleSettings[k + "_style_color_1"] = d.styleColor1;
					styleSettings[k + "_style_color_2"] = d.styleColor2;
					styleSettings[k + "_style_color_3"] = d.styleColor3;
					styleSettings[k + "_style_color_4"] = d.styleColor4;
					styleSettings[k + "_line_spacing"] = d.lineSpacing;
					styleSettings[k + "_border_thickness_amount"] = d.borderThickness;
					styleSettings[k + "_animation_time"] = d.animationTime;
					styleSettings[k + "_active_time"] = d.activeTime;
					styleSettings[k + "_inactive_time"] = d.inactiveTime;
					styleSettings[k + "_oneshot"] = d.oneshot;
					styleSettings[k + "_autoload"] = d.autoload;
					styleSettings[k + "_autotrigger"] = d.autotrigger;
					styleSettings[k + "_lock_active"] = d.lockActive;

					return {
						slotId: "slot-" + index,
						patch: {
							componentId: d.componentType,
							styleId: styleIdFromStyle(d.style),
							settings: {
								name: d.name,
								info: d.info,
								logo: d.logoSwitch === "true" ? d.logoImage : "",
								leftName: d.name,
								leftInfo: d.info,
								leftLogo: d.logoSwitch === "true" ? d.logoImage : "",
								rightName: d.componentType === "two-person" ? d.rightName : "",
								rightInfo: d.componentType === "two-person" ? d.rightInfo : "",
								rightLogo: (d.componentType === "two-person" && d.logoSwitch === "true") ? d.rightLogoImage : "",
								rightNameColor: d.componentType === "two-person" ? d.rightNameColor : "",
								rightInfoColor: d.componentType === "two-person" ? d.rightInfoColor : "",
								rightNameTransform: d.componentType === "two-person" ? d.rightNameTransform : "",
								rightInfoTransform: d.componentType === "two-person" ? d.rightInfoTransform : "",
								rightNameWeight: d.componentType === "two-person" ? d.rightNameWeight : "",
								rightInfoWeight: d.componentType === "two-person" ? d.rightInfoWeight : "",
								visible: d.visible,
								align: d.align,
								style: d.style
							},
							styleSettings: styleSettings
						}
					};
				}

				var slot1 = readSlot(1);

				$('.slot-number').toggleClass("hide", document.getElementById("set-slot-numbers").checked);
				$('.switch, .drag-handle, .main-title').toggleClass("switch-left", document.getElementById("set-switch-position").checked);
				if (document.getElementById("set-preview").checked) {
					$('#alt-preview, .preview-btn').removeClass("hide");
				} else {
					$('#alt-preview, .preview-btn').addClass("hide");
				}

				bus.emit("slot/update", slot1);
			}

			// ── Refresh ───────────────────────────────────────────────────
			function refreshData() {
				checkLogos();
				checkSlots("#alt-1-memory-slots", "#alt-1-name", "#alt-1-info", "#alt-1-logo-preview", "#alt-1-right-name", "#alt-1-right-info", "#alt-1-right-logo-preview");
				getAppearance();
				checkSwitches();
				function_send();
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
					var val = localStorage.getItem(id);
					var def = $(this).attr('value');
					if (val) { $(this).val(val); } else if (def) { $(this).val(def); }
					if (this.jscolor) { this.jscolor.fromString(this.value); }
				});
				$('.logo-storable').each(function () {
					var id = $(this).attr('id');
					var val = localStorage.getItem(id);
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
					var val = localStorage.getItem(id);
					if (val) { $(this).text(val); }
				});
				$('.checkbox-storable, .radio-storable').each(function () {
					var id = $(this).attr('id');
					var val = localStorage.getItem(id);
					if (val) { $(this).prop('checked', val === 'true'); }
				});
				$('.title-storable').each(function () {
					var id = $(this).attr('id');
					var val = localStorage.getItem(id);
					if (val) { $(this).text(val); }
				});
			}

			function saveData() {
				if (localStorage.length === 0) { okResetPopup(); }
				$('.storable').change(function () {
					refreshData();
					localStorage.setItem($(this).attr('id'), $(this).val());
				});
				$(':input[type=text], :input[type=number]').on('input', function () {
					refreshData();
					localStorage.setItem($(this).attr('id'), $(this).val());
				});
				$('.logo-storable').change(function () {
					refreshData();
					localStorage.setItem($(this).attr('id'), $(this).attr('src'));
				});
				$('.slot-storable, .title-storable').change(function () {
					refreshData();
					localStorage.setItem($(this).attr('id'), $(this).text());
				});
				$('.checkbox-storable').change(function () {
					if ($(this).hasClass('twin-checkbox')) {
						var twin = $(this).parents('.grid-row').find('.twin-checkbox').not(this);
						twin.prop('checked', $(this).is(':checked'));
						localStorage.setItem(twin.attr('id'), twin.is(':checked'));
					}
					localStorage.setItem($(this).attr('id'), $(this).is(':checked'));
					refreshData();
				});
				$('.radio-storable').change(function () {
					refreshData();
					var rn = $(this).attr('name');
					$(':input[name=' + rn + ']').each(function () {
						localStorage.setItem($(this).attr('id'), $(this).is(':checked'));
					});
				});
				$('.font-storable, .select-settings-storable').change(function () {
					refreshData();
					localStorage.setItem($(this).attr('id'), this.value);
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
				$("#alt-1-name:text").val("").change();
				$("#alt-1-info:text").val("").change();
				$("#alt-1-logo-preview").attr("src", $("#alt-1-logo-default").attr("src")).change();
				$("#alt-1-right-name:text").val("").change();
				$("#alt-1-right-info:text").val("").change();
				$("#alt-1-right-logo-preview").attr("src", $("#alt-1-logo-default").attr("src")).change();
			});

			$("#alt-2-clean-inputs").click(function () {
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
				var titleDiv = $(this);
				oriVal = titleDiv.text() || oriVal;
				titleDiv.text("");
				$("<input type='text' value='" + oriVal + "' maxlength='40'>").appendTo(this).focus().change(function () {
					titleDiv.text($(this).val());
				});
			});
			$(".renameable").on('focusout', '> input', function () { $(this).remove(); });

			// ── Init ──────────────────────────────────────────────────────
			settingsTooltips();
			loadDefaultValues();
			loadData();
			enforceFixedLtTypes();
			memorySlotsSystem("#alt-1-memory-slots", "#alt-1-name", "#alt-1-info", "#alt-1-logo-preview", "#alt-1-right-name", "#alt-1-right-info", "#alt-1-right-logo-preview");
			updateCustomFontList();
			refreshData();
			checkSwitches();
			saveData();
			syncLtTypeUI();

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
				slotStatusState[index] = payload;
				if (index === 1) {
					alt_1_active_time_monitor = payload.activeCounter;
					alt_1_inactive_time_monitor = payload.inactiveCounter;
				} else if (index === 2) {
					alt_2_active_time_monitor = payload.activeCounter;
					alt_2_inactive_time_monitor = payload.inactiveCounter;
				}
				updateTimeMonitors(index, payload.activeCounter, payload.inactiveCounter);
				if (!previous.activeIsOn && payload.activeIsOn) {
					if (index === 1) {
						alt_1_jumpnext = true;
					} else if (index === 2) {
						alt_2_jumpnext = true;
					}
				}
				if (!previous.inactiveIsOn && payload.inactiveIsOn) {
					if (index === 1 && alt_1_autoload && alt_1_jumpnext) {
						alt_1_jumpnext = false;
						jumpNextSlot("#alt-1-memory-slots", "#alt-1-name", "#alt-1-info", "#alt-1-logo-preview", alt_1_waiting_time || 0, "#alt-1-right-name", "#alt-1-right-info", "#alt-1-right-logo-preview");
					}
					if (index === 2 && alt_2_autoload && alt_2_jumpnext) {
						alt_2_jumpnext = false;
						jumpNextSlot("#alt-2-memory-slots", "#alt-2-name", "#alt-2-info", "#alt-2-logo-preview", alt_2_waiting_time || 0, "#alt-2-right-name", "#alt-2-right-info", "#alt-2-right-logo-preview");
					}
				}
				checkSwitches();
			});

			$(document).ready(function () {
				$('#defaultTab').click();
			});
})();
