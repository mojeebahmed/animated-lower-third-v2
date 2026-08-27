(function () {
	// Registers the LT2 (two-person) control-panel HTML template so the
	// shared runtime can inject it into #alt_2 at startup instead of relying
	// on the markup being hard-coded in control-panel-modular.html.
	window.ModularPanels = window.ModularPanels || {};
	window.ModularPanels["two-person"] = {
		baseSlotIndex: 2,
		cssPaths: [
			"../plugins/components/lower-thirds/two-person/control-panel/panel.css",
			"../plugins/components/lower-thirds/two-person/control-panel/cp-icons.css"
		],
		html: `<div id="alt-2-config-content">
					<label class="switch">
					<input class="checkbox-storable" type="checkbox" id="lower-thirds-switch2">
					<span class="slider round"></span>
					</label>
					<label class="config-btn preview-btn">
						<input class="checkbox-storable" type="checkbox" id="alt-2-preview">
						<div class="icon-btn icon icon-search"></div>
					</label>
					<div class="drag-handle">
						<div class="alt-number-icon">2</div>
						<div id="alt-2-title" class="renameable title-storable">Lower Third 2</div>
					</div>
					<label class="accordion"></label>
					<div class="hidable">
						<div class="grid-container">
							<div class="grid-row">
								<!-- No alignment control here (unlike single-person): with two
								     people, the layout is always left person on the left, right
								     person on the right (see render.css's .tp-stage
								     justify-content: space-between) — a whole-LT alignment
								     setting has no meaningful effect and was removed. -->
								<div>
									<div class="input-icon icon icon-paint-brush"></div>
									<div class="number-input">
										<input id="alt-2-style" class="storable" min="1" max="4" name="quantity" value="1" type="number" placeholder="1" readonly>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="lt-type-control">
									<div class="lt-type-label">LT</div>
									<select id="alt-2-component-type" class="select-settings-storable lt-type-select">
										<option value="single-person">1 Person</option>
										<option value="two-person">2 Person</option>
									</select>
								</div>
								<div>
									<div class="input-icon icon icon-size"></div>
									<div class="number-input">
										<input id="alt-2-size" class="storable" min="10" max="50" name="quantity" value="24" type="number" placeholder="24">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="margin-config group">
									<div class="input-icon icon icon-position"></div>
									<div class="number-input">
										<input id="alt-2-margin-h" class="storable" min="0" max="100" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
									<div class="number-input input-no-icon">
										<input id="alt-2-margin-v" class="storable" min="0" max="55" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<div class="input-icon icon icon-text-height"></div>
										<div class="number-input">
										<input id="alt-2-inverse-ratio" class="storable" min="0" max="10" name="quantity" value="9" type="number" placeholder="9">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<div class="input-icon icon icon-line-spacing"></div>
										<div class="number-input">
										<input id="alt-2-line-spacing" class="storable" min="-5" max="5" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="font-config group">
									<div class="input-icon icon icon-font"></div>
									<select id="alt-2-font" class="font-storable">
										<!--Fonts list-->
									</select>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-2-logo" checked>
										<div class="icon-btn icon icon-image"></div>
									</label>
									<div class="number-input">
										<input id="alt-2-logo-size" class="storable" min="-10" max="10" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-2-shadows">
										<div class="icon-btn icon icon-shadow"></div>
									</label>
									<div class="number-input">
										<input id="alt-2-shadow-amount" class="storable" min="1" max="10" name="quantity" value="5" type="number" placeholder="5">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-2-background" checked>
										<div class="icon-btn icon icon-fill-drip"></div>
									</label>
									<div id="alt-2-style-color-appearance" class="fill-color-appearance">
										<div class="tool-tittle">Clr 1</div>
										<input class="storable" id="alt-2-style-color-1" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
										<div class="tool-tittle">Clr 2</div>
										<input class="storable" id="alt-2-style-color-2" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
									</div>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<div class="input-icon icon icon-corner"></div>
									<div class="number-input">
										<input id="alt-2-corners" class="storable" min="0" max="10" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable twin-checkbox" type="checkbox" name="alt-2-border" id="alt-2-border-thickness">
										<div class="icon-btn icon icon-thickness"></div>
									</label>
									<div class="number-input">
										<input id="alt-2-border-thickness-amount" class="storable" min="1" max="10" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable twin-checkbox" type="checkbox" name="alt-2-border" id="alt-2-border-color">
										<div class="icon-btn icon icon-pen"></div>
									</label>
									<div id="alt-2-style-border-color-appearance" class="border-color-appearance">
										<div class="tool-tittle">Clr 3</div>
										<input class="storable" id="alt-2-style-color-3" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
										<div class="tool-tittle">Clr 4</div>
										<input class="storable" id="alt-2-style-color-4" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
									</div>
								</div>
							</div>
						</div>
					</div>
					<div class="first-edit-container">
						<div class="library-action-bar">
							<button type="button" class="library-entry-add-header" id="alt-2-entry-add" title="Add new library entry">
								<div class="icon-btn icon icon-plus"></div>
							</button>
						</div>
						<div class="person-edit-group">
							<div class="person-role">L</div>
							<div class="logo-container" onclick="openLogoPopup('alt-2-logo-preview', 'alt-2-logo-default')">
								<img id="alt-2-logo-preview" class="logo-storable alt-logo-preview" >
							</div>
							<div class="textfields-container">
								<div class="library-picker-row">
									<select class="storable library-entry-picker" id="alt-2-entry-picker" tabindex="4">
										<option value="">— Select —</option>
									</select>
									<button type="button" class="library-entry-edit-toggle hide" id="alt-2-entry-edit" title="Edit selected entry">
										<div class="icon-btn icon icon-pen"></div>
									</button>
									<button type="button" class="library-entry-clear" id="alt-2-entry-clear" title="Clear selection">
										<div class="icon-btn icon icon-cross"></div>
									</button>
								</div>
								<input type="text" id="alt-2-name" class="library-entry-display" placeholder="Name" disabled>
								<div id="alt-2-name-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-name-transform" checked>
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-name-weight" checked>
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-2-name-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<input type="text" id="alt-2-info" class="library-entry-display" placeholder="Info" disabled>
								<div id="alt-2-info-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-info-transform">
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-info-weight">
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-2-info-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<div style="clear:both"></div>
							</div>
						</div>
						<div id="alt-2-right-person" class="person-edit-group two-person-only is-hidden">
							<div class="person-role">R</div>
							<div class="logo-container" onclick="openLogoPopup('alt-2-right-logo-preview', 'alt-2-logo-default')">
								<img id="alt-2-right-logo-preview" class="logo-storable alt-logo-preview" >
							</div>
							<div class="textfields-container">
								<div class="library-picker-row">
									<select class="storable library-entry-picker" id="alt-2-right-entry-picker" tabindex="6">
										<option value="">— Select —</option>
									</select>
									<button type="button" class="library-entry-edit-toggle hide" id="alt-2-right-entry-edit" title="Edit selected entry">
										<div class="icon-btn icon icon-pen"></div>
									</button>
									<button type="button" class="library-entry-clear" id="alt-2-right-entry-clear" title="Clear selection">
										<div class="icon-btn icon icon-cross"></div>
									</button>
								</div>
								<input type="text" id="alt-2-right-name" class="library-entry-display" placeholder="Name" disabled>
								<div id="alt-2-right-name-appearance" class="right-text-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-right-name-transform" checked>
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-right-name-weight" checked>
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-2-right-name-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<input type="text" id="alt-2-right-info" class="library-entry-display" placeholder="Info" disabled>
								<div id="alt-2-right-info-appearance" class="right-text-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-right-info-transform">
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-2-right-info-weight">
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-2-right-info-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<div style="clear:both"></div>
							</div>
						</div>
					</div>
					<div class="panel-bottom">
						<div id="alt-2-clean-inputs" class="clean"><div class="icon icon-cross"></div></div>
						<ul id="alt-2-memory-slots">
							<li id="alt-2-slot-1"><div class="slot-number">1</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-1"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-1"></div></li>
							<li id="alt-2-slot-2"><div class="slot-number">2</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-2"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-2"></div></li>
							<li id="alt-2-slot-3"><div class="slot-number">3</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-3"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-3"></div></li>
							<li id="alt-2-slot-4"><div class="slot-number">4</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-4"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-4"></div></li>
							<li id="alt-2-slot-5"><div class="slot-number">5</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-5"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-5"></div></li>
							<li id="alt-2-slot-6"><div class="slot-number">6</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-6"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-6"></div></li>
							<li id="alt-2-slot-7"><div class="slot-number">7</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-7"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-7"></div></li>
							<li id="alt-2-slot-8"><div class="slot-number">8</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-8"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-8"></div></li>
							<li id="alt-2-slot-9"><div class="slot-number">9</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-9"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-9"></div></li>
							<li id="alt-2-slot-10"><div class="slot-number">10</div><div class="slot-storable stored-left-entry-id" id="alt-2-left-entry-id-10"></div><div class="slot-storable stored-right-entry-id" id="alt-2-right-entry-id-10"></div></li>
						</ul>
						<div class="time-bar">
							<div id="alt-2-active-time-monitor">0</div>
							<div id="alt-2-inactive-time-monitor">0</div>
						</div>
						<label class="config-btn">
							<input class="checkbox-storable" type="checkbox" id="alt-2-autotrigger">
							<div class="icon-btn icon icon-autotrigger"></div>
						</label>
						<label class="config-btn">
							<input class="checkbox-storable" type="checkbox" id="alt-2-autoload">
							<div class="icon-btn icon icon-sync"></div>
						</label>
						<label id="alt-2-custom-times" class="accordion">
							<div class="icon-btn icon icon-clock"></div>
						</label>
						<div class="hidable">
							<div class="alt-time-options">
								<div class="settings-title">LT2 Times</div>
								<div class="settings-inputs">
									<input class="storable" id="alt-2-animation-time" type="number" placeholder="in-out" tabindex="12">
									<input class="storable" id="alt-2-active-time" type="number" placeholder="active" tabindex="13">
									<label class="config-btn lock-input">
										<input class="checkbox-storable" type="checkbox" id="alt-2-lock-active">
										<div class="icon-btn icon icon-lock"></div>
									</label>
									<input class="storable" id="alt-2-inactive-time" type="number" placeholder="inactive" tabindex="14">
									<label class="config-btn lock-input">
										<input class="checkbox-storable" type="checkbox" id="alt-2-oneshot">
										<div class="icon-btn icon icon-oneshot"></div>
									</label>
								</div>
								</div>
							</div>
						</div>
				</div>`,
		controllerFactory: function (context) {
			var container = context && context.container;
			var slotIndex = context && context.slotIndex ? context.slotIndex : 2;
			var updateMoreMaxHeight = typeof window.updateMoreMaxHeight === "function" ? window.updateMoreMaxHeight : null;
			var listeners = [];
			var typeSelect;
			var typeControl;
			var numberIcon;
			var titleEl;
			var styleInput;
			var logoCheckbox;
			var logoSizeInput;
			var slotSwitch;
			// Tracks which memory slot (if any) the pickers' current selections are
			// "bound" to — set when a slot is loaded or saved into, cleared only
			// when a different slot is loaded/saved into, or both sides are empty.
			// While bound, further changes to either picker (a new selection,
			// "— Select —", or its clear button) write back into that same slot's
			// corresponding side instead of just changing what's showing — this is
			// what makes an existing memory slot editable. See the single-person
			// component (phase 3) for the non-paired version of this.
			var activeSlotEl = null;
			var updateBusState = { bus: null };
			var slotStatusState = { activeIsOn: false, inactiveIsOn: false };
			var jumpNextArmed = false;
			var unsubscribeStatus = null;
			var modularUtils = window.ControlPanelModularUtils || {};

			function queryBySuffix(suffix) {
				return container ? container.querySelector('[id$="' + suffix + '"]') : null;
			}

			function bind(el, eventName, handler) {
				if (!el || typeof el.addEventListener !== "function") {
					return;
				}
				el.addEventListener(eventName, handler);
				listeners.push(function () {
					el.removeEventListener(eventName, handler);
				});
			}

			function bindAccordionHandlers(root) {
				if (typeof modularUtils.bindAccordionHandlers === "function") {
					modularUtils.bindAccordionHandlers(root, updateMoreMaxHeight);
					return;
				}
				Array.prototype.forEach.call(root.querySelectorAll(".accordion"), function (accordion) {
					if (accordion.__modularAccordionBound) {
						return;
					}
					accordion.__modularAccordionBound = true;
					accordion.addEventListener("click", function () {
						var panel = accordion.nextElementSibling;
						if (!panel) {
							return;
						}
						accordion.classList.toggle("active");
						if (panel.style.maxHeight) {
							panel.style.maxHeight = null;
							return;
						}
						panel.style.maxHeight = panel.scrollHeight + "px";
						if (updateMoreMaxHeight) {
							updateMoreMaxHeight();
						}
					});
				});
			}

			function bindMoreHandlers(root) {
				if (typeof modularUtils.bindMoreHandlers === "function") {
					modularUtils.bindMoreHandlers(root, updateMoreMaxHeight);
					return;
				}
				Array.prototype.forEach.call(root.querySelectorAll(".more"), function (moreToggle) {
					if (moreToggle.__modularMoreBound) {
						return;
					}
					moreToggle.__modularMoreBound = true;
					moreToggle.addEventListener("click", function () {
						var hideMore = moreToggle.nextElementSibling;
						if (hideMore && !hideMore.style.maxHeight) {
							var activeTab = container ? container.querySelector(".tablinks.active") : null;
							var defaultTab = container ? container.querySelector('[id$="defaultTab"]') : null;
							if (!activeTab && defaultTab && typeof defaultTab.click === "function") {
								defaultTab.click();
							}
						}
						moreToggle.classList.toggle("active");
						if (!hideMore) {
							return;
						}
						if (hideMore.style.maxHeight) {
							hideMore.style.maxHeight = null;
							hideMore.style.display = "";
							return;
						}
						hideMore.style.display = "block";
						hideMore.style.maxHeight = hideMore.scrollHeight + "px";
						if (updateMoreMaxHeight) {
							updateMoreMaxHeight();
						}
					});
				});
			}

			function syncBorderControlsLocal(evt) {
				if (typeof modularUtils.syncBorderControls === "function") {
					modularUtils.syncBorderControls({
						thickness: queryBySuffix("-border-thickness"),
						color: queryBySuffix("-border-color"),
						thicknessAmount: queryBySuffix("-border-thickness-amount"),
						borderAppearance: queryBySuffix("-style-border-color-appearance"),
						// Which checkbox the user actually just changed, so both
						// mirror THAT one's new state rather than getting OR'd back
						// on by whichever one didn't just change (see
						// syncBorderControls' comment for why OR-ing was broken).
						source: evt && evt.target
					});
				}
			}

			function updateCustomTimeIndicatorsLocal() {
				if (typeof modularUtils.updateCustomTimeIndicators === "function") {
					modularUtils.updateCustomTimeIndicators({
						animationTime: queryBySuffix("-animation-time"),
						activeTime: queryBySuffix("-active-time"),
						inactiveTime: queryBySuffix("-inactive-time"),
						lockActive: queryBySuffix("-lock-active"),
						oneshot: queryBySuffix("-oneshot"),
						customTimes: queryBySuffix("-custom-times")
					});
				}
			}

			// Shared by the logo checkbox's own "change" handler, the initial
			// mount-time sync, and applyStyleRestrictionsLocal (below) — that
			// last caller sets logoCheckbox.checked/.disabled directly (not via
			// a real user interaction), which never fires a "change" event, so
			// without this explicit call the logo previews stayed visible/hidden
			// out of sync with the checkbox after a style change (only a full
			// reload re-ran the mount-time sync and corrected it). Toggles both
			// sides' .logo-container — the single logo checkbox controls both.
			function syncLogoContainerVisibility() {
				if (!logoCheckbox) { return; }
				Array.prototype.forEach.call(container.querySelectorAll(".logo-container"), function (lc) {
					lc.classList.toggle("hide", logoCheckbox.disabled || !logoCheckbox.checked);
				});
			}

			function applyStyleRestrictionsLocal() {
				var style = styleInput ? String(styleInput.value || "1") : "1";
				var savedLogo;
				var borderColorAppearance;
				var rightPersonGroup;

				if (!container) {
					return;
				}

				rightPersonGroup = queryBySuffix("-right-person");
				if (rightPersonGroup) {
					rightPersonGroup.classList.remove("is-hidden");
				}

				if (style === "2") {
					if (logoCheckbox) {
						logoCheckbox.disabled = true;
						logoCheckbox.checked = false;
					}
					if (logoSizeInput) {
						logoSizeInput.disabled = false;
					}
				} else {
					if (logoCheckbox) {
						logoCheckbox.disabled = false;
						savedLogo = typeof modularUtils.storageReadByControlId === "function"
							? modularUtils.storageReadByControlId(logoCheckbox.id)
							: localStorage.getItem(logoCheckbox.id);
						// Restore from storage if the user has ever explicitly set
						// this; otherwise fall back to checked (the checkbox's own
						// HTML default) rather than leaving whatever the style-2
						// branch above last forced it to (false) — without this,
						// leaving style-2 without ever having touched this checkbox
						// left the logo permanently disabled-looking until reload.
						logoCheckbox.checked = savedLogo !== null ? savedLogo === "true" : true;
					}
					if (logoSizeInput) {
						logoSizeInput.disabled = style === "3";
					}
				}

				borderColorAppearance = queryBySuffix("-style-border-color-appearance");
				if (borderColorAppearance && borderColorAppearance.children[2]) {
					borderColorAppearance.children[2].classList.toggle("disabled", style === "1");
				}

				syncLogoContainerVisibility();
			}

			function clearPanelInputs() {
				// Name/info (both sides) are now derived from their entry pickers,
				// not directly editable — clearing means clearing both pickers'
				// selections, whose own "change" handlers (bound in
				// bindMemorySlotsLocal) then blank the display fields.
				var leftPickerEl = queryBySuffix("-entry-picker");
				var rightPickerEl = queryBySuffix("-right-entry-picker");
				[leftPickerEl, rightPickerEl].forEach(function (pickerEl) {
					if (pickerEl) {
						pickerEl.value = "";
						pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
					}
				});
				if (typeof modularUtils.clearPanelInputs === "function") {
					modularUtils.clearPanelInputs({
						nameInput: queryBySuffix("-name"),
						infoInput: queryBySuffix("-info"),
						logoPreview: queryBySuffix("-logo-preview"),
						logoDefault: queryBySuffix("-logo-default"),
						rightNameInput: queryBySuffix("-right-name"),
						rightInfoInput: queryBySuffix("-right-info"),
						rightLogoPreview: queryBySuffix("-right-logo-preview")
					});
				}
			}

			function bindRenameableHandlers() {
				if (typeof modularUtils.bindRenameableHandlers === "function") {
					modularUtils.bindRenameableHandlers(container, bind);
				}
			}

			function updatePanelVisualStateLocal() {
				var nameInput = queryBySuffix("-name");
				var infoInput = queryBySuffix("-info");
				var rightNameInput = queryBySuffix("-right-name");
				var rightInfoInput = queryBySuffix("-right-info");
				var hasLeft;
				var hasRight;

				hasLeft = !!(nameInput && infoInput && nameInput.value && infoInput.value);
				hasRight = !!(rightNameInput && rightInfoInput && rightNameInput.value && rightInfoInput.value);

				if (typeof modularUtils.updatePanelVisualState === "function" && modularUtils.updatePanelVisualState({
					configContent: queryBySuffix("-config-content"),
					masterSwitch: document.getElementById("lower-thirds-masterswitch"),
					slotSwitch: slotSwitch
				}, {
					hasContent: hasLeft || hasRight,
					inactiveIsOn: slotStatusState.inactiveIsOn
				})) {
					jumpNextArmed = true;
				}
			}

			function emitSlotUpdateLocal() {
				var bus = typeof modularUtils.getCachedEventBus === "function"
					? modularUtils.getCachedEventBus(updateBusState, (context && context.busName) || "obs-lower-thirds-modular")
					: null;
				var prefix = (context && context.slotPrefix) || ("alt-" + slotIndex);
				var key = "alt_" + slotIndex;
				var masterSwitch = document.getElementById("lower-thirds-masterswitch");
				var componentType = "two-person";
				var style = queryBySuffix("-style") ? queryBySuffix("-style").value || "1" : "1";
				var size = queryBySuffix("-size") ? queryBySuffix("-size").value || "24" : "24";
				var marginH = queryBySuffix("-margin-h") ? queryBySuffix("-margin-h").value || "4" : "4";
				var marginV = queryBySuffix("-margin-v") ? queryBySuffix("-margin-v").value || "4" : "4";
				var inverseRatio = queryBySuffix("-inverse-ratio") ? queryBySuffix("-inverse-ratio").value || "9" : "9";
				var lineSpacing = queryBySuffix("-line-spacing") ? queryBySuffix("-line-spacing").value || "0" : "0";
				var font = queryBySuffix("-font") ? queryBySuffix("-font").value || "'Open Sans', sans-serif" : "'Open Sans', sans-serif";
				var logoSize = Number(queryBySuffix("-logo-size") ? queryBySuffix("-logo-size").value || 0 : 0) * 0.25 + 3.5;
				var shadowAmount = Number(queryBySuffix("-shadow-amount") ? queryBySuffix("-shadow-amount").value || 5 : 5) * 0.1;
				var corners = Number(queryBySuffix("-corners") ? queryBySuffix("-corners").value || 0 : 0) * 0.25;
				var borderThickness = queryBySuffix("-border-thickness-amount") ? queryBySuffix("-border-thickness-amount").value || "0" : "0";
				var nameColor = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-name-color") ? queryBySuffix("-name-color").value : "", "#F2F2F2") : "#F2F2F2";
				var infoColor = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-info-color") ? queryBySuffix("-info-color").value : "", "#8A8A8A") : "#8A8A8A";
				var rightNameColor = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-right-name-color") ? queryBySuffix("-right-name-color").value : "", nameColor) : nameColor;
				var rightInfoColor = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-right-info-color") ? queryBySuffix("-right-info-color").value : "", infoColor) : infoColor;
				var styleColor1 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-1") ? queryBySuffix("-style-color-1").value : "", "#D54141") : "#D54141";
				var styleColor2 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-2") ? queryBySuffix("-style-color-2").value : "", "#222222") : "#222222";
				var styleColor3 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-3") ? queryBySuffix("-style-color-3").value : "", "#D54141") : "#D54141";
				var styleColor4 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-4") ? queryBySuffix("-style-color-4").value : "", "#222222") : "#222222";
				var logoPreview = queryBySuffix("-logo-preview");
				var logoDefault = queryBySuffix("-logo-default");
				var rightLogoPreview = queryBySuffix("-right-logo-preview");
				var logoImage = (logoPreview && logoPreview.getAttribute("src")) || (logoDefault && logoDefault.getAttribute("src")) || "";
				var rightLogoImage = (rightLogoPreview && rightLogoPreview.getAttribute("src")) || logoImage;
				// No alignment control for two-person (see the panel HTML comment
				// above the settings grid) — this is a fixed value only because
				// buildSlotStyleSettings/buildSlotUpdatePayload (shared with
				// single-person, which does have a real alignment control) still
				// expect an `align` field; the two-person renderer itself never
				// reads it (render.css always lays left/right out via
				// justify-content: space-between).
				var align = "left";
				var globalAnimationTime = document.getElementById("global-animation-time");
				var globalActiveTime = document.getElementById("global-active-time");
				var globalInactiveTime = document.getElementById("global-inactive-time");
				// Falls back to the global in-out time when this slot's own field is
				// empty, same as active/inactive time below — this used to fall back
				// straight to the literal "4" and silently ignore the global value.
				var animationTime = (queryBySuffix("-animation-time") && queryBySuffix("-animation-time").value) || (globalAnimationTime && globalAnimationTime.value) || "4";
				var lockActive = !!(queryBySuffix("-lock-active") && queryBySuffix("-lock-active").checked);
				// Unlike active/inactive time, oneshot has no global fallback: it's
				// purely a per-slot on/off with no "inherit from global" concept —
				// #global-oneshot is a separate, independent toggle (see README's
				// timing docs). This is intentional, not an oversight.
				var oneshot = !!(queryBySuffix("-oneshot") && queryBySuffix("-oneshot").checked);
				var autoload = !!(queryBySuffix("-autoload") && queryBySuffix("-autoload").checked);
				var autotrigger = !!(queryBySuffix("-autotrigger") && queryBySuffix("-autotrigger").checked);
				var activeTime = lockActive ? "Infinity" : ((queryBySuffix("-active-time") && queryBySuffix("-active-time").value) || (globalActiveTime && globalActiveTime.value) || "25");
				var inactiveTime = (queryBySuffix("-inactive-time") && queryBySuffix("-inactive-time").value) || (globalInactiveTime && globalInactiveTime.value) || "420";
				var logoSwitch = !!(queryBySuffix("-logo") && queryBySuffix("-logo").checked);
				var backgroundSwitch = !!(queryBySuffix("-background") && queryBySuffix("-background").checked);
				var shadows = !!(queryBySuffix("-shadows") && queryBySuffix("-shadows").checked);
				var nameTransform = queryBySuffix("-name-transform") && queryBySuffix("-name-transform").checked ? "uppercase" : "normal";
				var infoTransform = queryBySuffix("-info-transform") && queryBySuffix("-info-transform").checked ? "uppercase" : "normal";
				var nameWeight = queryBySuffix("-name-weight") && queryBySuffix("-name-weight").checked ? "bold" : "lighter";
				var infoWeight = queryBySuffix("-info-weight") && queryBySuffix("-info-weight").checked ? "bold" : "lighter";
				var rightNameTransform = queryBySuffix("-right-name-transform") && queryBySuffix("-right-name-transform").checked ? "uppercase" : "normal";
				var rightInfoTransform = queryBySuffix("-right-info-transform") && queryBySuffix("-right-info-transform").checked ? "uppercase" : "normal";
				var rightNameWeight = queryBySuffix("-right-name-weight") && queryBySuffix("-right-name-weight").checked ? "bold" : "lighter";
				var rightInfoWeight = queryBySuffix("-right-info-weight") && queryBySuffix("-right-info-weight").checked ? "bold" : "lighter";
				var borderSwitch = !!((queryBySuffix("-border-thickness") && queryBySuffix("-border-thickness").checked) || (queryBySuffix("-border-color") && queryBySuffix("-border-color").checked));
				var preview = !!(queryBySuffix("-preview") && queryBySuffix("-preview").checked);
				var name = queryBySuffix("-name") ? queryBySuffix("-name").value || "" : "";
				var info = queryBySuffix("-info") ? queryBySuffix("-info").value || "" : "";
				var rightName = queryBySuffix("-right-name") ? queryBySuffix("-right-name").value || "" : "";
				var rightInfo = queryBySuffix("-right-info") ? queryBySuffix("-right-info").value || "" : "";
				var switchState = !!(masterSwitch && masterSwitch.checked && slotSwitch && slotSwitch.checked);
				var hasLeft = name.length > 0 && info.length > 0;
				var hasRight = rightName.length > 0 && rightInfo.length > 0;
				var visible = switchState && (hasLeft || hasRight);
				var styleSettings;

				if (!bus || typeof bus.emit !== "function") {
					return;
				}

				styleSettings = typeof modularUtils.buildSlotStyleSettings === "function"
					? modularUtils.buildSlotStyleSettings({
						key: key,
						switchState: switchState,
						preview: preview,
						style: style,
						componentType: componentType,
						name: name,
						info: info,
						rightName: rightName,
						rightInfo: rightInfo,
						rightLogoImage: rightLogoImage,
						inverseRatio: inverseRatio,
						nameTransform: nameTransform,
						infoTransform: infoTransform,
						nameWeight: nameWeight,
						infoWeight: infoWeight,
						rightNameTransform: rightNameTransform,
						rightInfoTransform: rightInfoTransform,
						rightNameWeight: rightNameWeight,
						rightInfoWeight: rightInfoWeight,
						nameColor: nameColor,
						infoColor: infoColor,
						rightNameColor: rightNameColor,
						rightInfoColor: rightInfoColor,
						logoSwitch: logoSwitch,
						backgroundSwitch: backgroundSwitch,
						shadows: shadows,
						align: align,
						size: size,
						marginH: marginH,
						marginV: marginV,
						font: font,
						logoImage: logoImage,
						logoSize: logoSize,
						shadowAmount: shadowAmount,
						corners: corners,
						borderSwitch: borderSwitch,
						styleColor1: styleColor1,
						styleColor2: styleColor2,
						styleColor3: styleColor3,
						styleColor4: styleColor4,
						lineSpacing: lineSpacing,
						borderThickness: borderThickness,
						animationTime: animationTime,
						activeTime: activeTime,
						inactiveTime: inactiveTime,
						oneshot: oneshot,
						autoload: autoload,
						autotrigger: autotrigger,
						lockActive: lockActive
					})
					: {};

				var _tp2Payload = typeof modularUtils.buildSlotUpdatePayload === "function"
					? modularUtils.buildSlotUpdatePayload({
						slotId: (context && context.slotId) || ("slot-" + slotIndex),
						componentType: componentType,
						style: style,
						name: name,
						info: info,
						logoSwitch: logoSwitch,
						logoImage: logoImage,
						leftName: name,
						leftInfo: info,
						leftLogo: logoImage,
						rightName: rightName,
						rightInfo: rightInfo,
						rightLogo: rightLogoImage,
						rightNameColor: rightNameColor,
						rightInfoColor: rightInfoColor,
						rightNameTransform: rightNameTransform,
						rightInfoTransform: rightInfoTransform,
						rightNameWeight: rightNameWeight,
						rightInfoWeight: rightInfoWeight,
						visible: visible,
						align: align,
						styleSettings: styleSettings
					})
					: {
						slotId: (context && context.slotId) || ("slot-" + slotIndex),
						patch: {
							componentId: componentType,
							styleId: typeof modularUtils.styleIdFromStyle === "function" ? modularUtils.styleIdFromStyle(style) : "original-style-1",
							settings: {
								name: name,
								info: info,
								logo: logoSwitch ? logoImage : "",
								leftName: name,
								leftInfo: info,
								leftLogo: logoSwitch ? logoImage : "",
								rightName: rightName,
								rightInfo: rightInfo,
								rightLogo: logoSwitch ? rightLogoImage : "",
								rightNameColor: rightNameColor,
								rightInfoColor: rightInfoColor,
								rightNameTransform: rightNameTransform,
								rightInfoTransform: rightInfoTransform,
								rightNameWeight: rightNameWeight,
								rightInfoWeight: rightInfoWeight,
								visible: visible,
								align: align,
								style: style
							},
							styleSettings: styleSettings
						}
					};
				bus.emit("slot/update", _tp2Payload);
				// localStorage relay: fallback for cross-context/cross-process scenarios.
				try {
					var _relayKey2 = "lt_su_" + ((context && context.slotId) || ("slot-" + slotIndex));
					localStorage.setItem(_relayKey2, JSON.stringify(_tp2Payload) + "|" + Date.now());
				} catch (_relayErr2) {}
			}

			// ── Content Library integration (CHANGELOG.md, phase 4) ─────
			// Two-person's name/info (both sides) are no longer free-typed: each
			// side has its own -entry-picker (a <select class="storable"> whose
			// persisted value is a library entryId), with -name/-info (and the
			// right-side equivalents) as derived, disabled display fields. Each of
			// the 10 memory slots stores one entryId per side
			// (.stored-left-entry-id / .stored-right-entry-id) instead of four
			// independently-snapshotted text fields. Picking the same entry for
			// both sides is allowed — no uniqueness is enforced.
			function escapeHtmlLocal(str) {
				return String(str || "")
					.replace(/&/g, "&amp;")
					.replace(/</g, "&lt;")
					.replace(/>/g, "&gt;")
					.replace(/"/g, "&quot;");
			}

			function getLibraryEntries() {
				return (window.ControlPanelLibrary && typeof window.ControlPanelLibrary.readEntries === "function")
					? window.ControlPanelLibrary.readEntries()
					: [];
			}

			function findLibraryEntry(entryId) {
				if (!entryId) {
					return null;
				}
				var entries = getLibraryEntries();
				for (var i = 0; i < entries.length; i++) {
					if (entries[i] && entries[i].id === entryId) {
						return entries[i];
					}
				}
				return null;
			}

			function populateEntryPicker(suffix) {
				var pickerEl = queryBySuffix(suffix);
				var entries;
				var currentValue;
				var html;

				if (!pickerEl) {
					return;
				}

				currentValue = pickerEl.value;
				entries = getLibraryEntries();
				html = '<option value="">— Select —</option>';
				entries.forEach(function (entry) {
					var label = escapeHtmlLocal(entry.name) + (entry.info ? " — " + escapeHtmlLocal(entry.info) : "");
					html += '<option value="' + escapeHtmlLocal(entry.id) + '">' + label + '</option>';
				});
				pickerEl.innerHTML = html;
				// A stale value (its entry was deleted) simply won't match any
				// <option>, so the select falls back to "" — the corresponding
				// side then renders nothing, per CHANGELOG.md's
				// deleted-entry rule.
				pickerEl.value = currentValue;
			}

			function applyEntryToDisplay(pickerSuffix, nameSuffix, infoSuffix, side) {
				var pickerEl = queryBySuffix(pickerSuffix);
				var nameDisplay = queryBySuffix(nameSuffix);
				var infoDisplay = queryBySuffix(infoSuffix);
				var entry;

				// Don't clobber an in-progress inline edit on this side if the
				// library changes elsewhere while it's open for editing (see
				// setEntryEditMode below).
				if (side && editingBySide[side]) {
					return;
				}

				entry = pickerEl ? findLibraryEntry(pickerEl.value) : null;
				if (nameDisplay) { nameDisplay.value = entry ? entry.name : ""; }
				if (infoDisplay) { infoDisplay.value = entry ? entry.info : ""; }
			}

			// ── Inline edit (CHANGELOG.md, phase 5) ──────────────────────
			// Same as single-person, but tracked per side — editing the left entry
			// doesn't disable the right picker (and vice versa). A pencil button
			// (shown only when that side has an entry selected) enables its
			// name/info display fields in place and swaps into a "Save" look; that
			// side's clear button doubles as "Cancel" while editing. Saving writes
			// back to the *library entry itself* via
			// window.ControlPanelLibrary.updateEntry() — since it's a shared
			// record, this updates every LT/slot/side referencing it.
			var editingBySide = { left: false, right: false };

			var SIDE_CONFIG = {
				left: { picker: "-entry-picker", name: "-name", info: "-info", edit: "-entry-edit", clear: "-entry-clear" },
				right: { picker: "-right-entry-picker", name: "-right-name", info: "-right-info", edit: "-right-entry-edit", clear: "-right-entry-clear" }
			};

			function updateEntryEditAvailability(side) {
				var cfg = SIDE_CONFIG[side];
				var pickerEl = queryBySuffix(cfg.picker);
				var editBtn = queryBySuffix(cfg.edit);
				if (editBtn) {
					editBtn.classList.toggle("hide", !pickerEl || !pickerEl.value);
				}
			}

			function setEntryEditMode(side, editing) {
				var cfg = SIDE_CONFIG[side];
				var nameDisplay = queryBySuffix(cfg.name);
				var infoDisplay = queryBySuffix(cfg.info);
				var pickerEl = queryBySuffix(cfg.picker);
				var editBtn = queryBySuffix(cfg.edit);
				var clearBtn = queryBySuffix(cfg.clear);

				editingBySide[side] = editing;
				if (nameDisplay) { nameDisplay.disabled = !editing; }
				if (infoDisplay) { infoDisplay.disabled = !editing; }
				if (pickerEl) { pickerEl.disabled = editing; }
				if (editBtn) {
					editBtn.innerHTML = editing ? '<div class="icon-btn icon icon-check"></div>' : '<div class="icon-btn icon icon-pen"></div>';
					editBtn.title = editing ? "Save changes" : "Edit selected entry";
				}
				if (clearBtn) {
					clearBtn.title = editing ? "Cancel edit" : "Clear selection";
				}
				if (editing && nameDisplay) {
					nameDisplay.focus();
				}
			}

			function checkSlotsLocal() {
				var memorySlots = queryBySuffix("-memory-slots");
				var leftPickerEl = queryBySuffix("-entry-picker");
				var rightPickerEl = queryBySuffix("-right-entry-picker");
				var currentLeftId;
				var currentRightId;

				if (!memorySlots || !leftPickerEl) {
					return;
				}

				currentLeftId = leftPickerEl.value || "";
				currentRightId = rightPickerEl ? (rightPickerEl.value || "") : "";

				Array.prototype.forEach.call(memorySlots.querySelectorAll("li"), function (slotEl) {
					var storedLeft = slotEl.querySelector(".stored-left-entry-id");
					var storedRight = slotEl.querySelector(".stored-right-entry-id");
					var leftId = storedLeft ? (storedLeft.textContent || "") : "";
					var rightId = storedRight ? (storedRight.textContent || "") : "";
					var empty = !leftId && !rightId;
					var matches = !empty && leftId === currentLeftId && rightId === currentRightId;

					slotEl.classList.toggle("stored", !empty);
					slotEl.classList.remove("next-to-load");
					slotEl.classList.toggle("active-slot", matches);
				});
			}

			function bindMemorySlotsLocal() {
				var memorySlots = queryBySuffix("-memory-slots");
				var leftPickerEl = queryBySuffix("-entry-picker");
				var rightPickerEl = queryBySuffix("-right-entry-picker");
				var slotDeletedLocal = false;

				function persistSlotValues(slotEl) {
					Array.prototype.forEach.call(slotEl.querySelectorAll(".slot-storable"), function (el) {
						if (el.id) {
							if (typeof modularUtils.storageWriteByControlId === "function") {
								modularUtils.storageWriteByControlId(el.id, el.textContent || "");
							} else {
								localStorage.setItem(el.id, el.textContent || "");
							}
						}
					});
				}

				function selectEntryInPicker(pickerEl, entryId) {
					pickerEl.value = entryId || "";
					pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				}

				function unbindIfBothEmpty() {
					if (activeSlotEl && !leftPickerEl.value && (!rightPickerEl || !rightPickerEl.value)) {
						activeSlotEl = null;
					}
				}

				if (!memorySlots || !leftPickerEl) {
					return;
				}

				Array.prototype.forEach.call(memorySlots.querySelectorAll("li"), function (slotEl) {
					var holdTimer;
					bind(slotEl, "mousedown", function () {
						var wasActive = slotEl === activeSlotEl;

						clearTimeout(holdTimer);
						holdTimer = setTimeout(function () {
							var storedLeft = slotEl.querySelector(".stored-left-entry-id");
							var storedRight = slotEl.querySelector(".stored-right-entry-id");
							slotEl.classList.add("delete");
							if (storedLeft) { storedLeft.textContent = ""; }
							if (storedRight) { storedRight.textContent = ""; }
							persistSlotValues(slotEl);
							checkSlotsLocal();
							slotDeletedLocal = true;
							// Clearing the slot that's currently bound to the LT also
							// clears the LT itself, not just the shortcut.
							if (wasActive) {
								selectEntryInPicker(leftPickerEl, "");
								if (rightPickerEl) { selectEntryInPicker(rightPickerEl, ""); }
								activeSlotEl = null;
							}
						}, 600);
					});

					bind(slotEl, "mouseup", function () {
						var storedLeft = slotEl.querySelector(".stored-left-entry-id");
						var storedRight = slotEl.querySelector(".stored-right-entry-id");

						clearTimeout(holdTimer);
						slotEl.classList.remove("delete");

						if (slotDeletedLocal) {
							slotDeletedLocal = false;
							return;
						}

						if (storedLeft && storedRight && !storedLeft.textContent && !storedRight.textContent) {
							// Empty slot: save whichever entries are currently selected,
							// and bind this slot so further picker changes edit it.
							if (leftPickerEl.value || (rightPickerEl && rightPickerEl.value)) {
								storedLeft.textContent = leftPickerEl.value || "";
								storedRight.textContent = rightPickerEl ? (rightPickerEl.value || "") : "";
								persistSlotValues(slotEl);
								activeSlotEl = slotEl;
								checkSlotsLocal();
							}
							return;
						}

						// Filled slot: load it — select these entries in both pickers
						// (loads immediately, no separate "apply" step) and bind this
						// slot so further picker changes edit/clear it in place.
						activeSlotEl = slotEl;
						if (storedLeft) { selectEntryInPicker(leftPickerEl, storedLeft.textContent || ""); }
						if (storedRight && rightPickerEl) { selectEntryInPicker(rightPickerEl, storedRight.textContent || ""); }
						if (typeof modularUtils.maybeAutotrigger === "function") {
							modularUtils.maybeAutotrigger(slotSwitch, queryBySuffix("-autotrigger"));
						}
						checkSlotsLocal();
					});

					bind(slotEl, "mouseleave", function () {
						clearTimeout(holdTimer);
						slotEl.classList.remove("delete");
					});
				});

				bind(leftPickerEl, "change", function () {
					applyEntryToDisplay("-entry-picker", "-name", "-info", "left");
					updateEntryEditAvailability("left");
					if (activeSlotEl) {
						var boundEntry = activeSlotEl.querySelector(".stored-left-entry-id");
						if (boundEntry) {
							boundEntry.textContent = leftPickerEl.value || "";
							persistSlotValues(activeSlotEl);
						}
						unbindIfBothEmpty();
					}
					checkSlotsLocal();
				});
				if (rightPickerEl) {
					bind(rightPickerEl, "change", function () {
						applyEntryToDisplay("-right-entry-picker", "-right-name", "-right-info", "right");
						updateEntryEditAvailability("right");
						if (activeSlotEl) {
							var boundEntry = activeSlotEl.querySelector(".stored-right-entry-id");
							if (boundEntry) {
								boundEntry.textContent = rightPickerEl.value || "";
								persistSlotValues(activeSlotEl);
							}
							unbindIfBothEmpty();
						}
						checkSlotsLocal();
					});
				}
				checkSlotsLocal();
			}

			function loadMemorySlotFromElement(slotEl) {
				var leftPickerEl = queryBySuffix("-entry-picker");
				var rightPickerEl = queryBySuffix("-right-entry-picker");
				var storedLeft = slotEl ? slotEl.querySelector(".stored-left-entry-id") : null;
				var storedRight = slotEl ? slotEl.querySelector(".stored-right-entry-id") : null;

				if (!leftPickerEl) {
					return;
				}
				// Bind this slot before dispatching "change" so each picker's own
				// change handler (which writes back into activeSlotEl) targets the
				// right slot — here that's a harmless no-op write of the same value
				// back into the slot it just came from.
				activeSlotEl = slotEl;
				leftPickerEl.value = storedLeft ? (storedLeft.textContent || "") : "";
				leftPickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				if (rightPickerEl) {
					rightPickerEl.value = storedRight ? (storedRight.textContent || "") : "";
					rightPickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				}
				checkSlotsLocal();
			}

			function jumpNextSlotLocal() {
				var memorySlots = queryBySuffix("-memory-slots");
				var leftPickerEl = queryBySuffix("-entry-picker");
				var slots;
				var currentLeftId;
				var currentRightId;
				var rightPickerEl = queryBySuffix("-right-entry-picker");
				var i;
				var currentIndex = -1;
				var nextIndex;
				var storedLeft;
				var storedRight;

				if (!memorySlots || !leftPickerEl) {
					return;
				}

				slots = memorySlots.querySelectorAll("li");
				currentLeftId = leftPickerEl.value || "";
				currentRightId = rightPickerEl ? (rightPickerEl.value || "") : "";

				// Find the slot matching what's currently on the LT, then advance to
				// the next non-empty slot after it (wrapping around), mirroring the
				// old name/info-based findNextMemorySlotNumber but keyed on entryId.
				for (i = 0; i < slots.length; i++) {
					storedLeft = slots[i].querySelector(".stored-left-entry-id");
					storedRight = slots[i].querySelector(".stored-right-entry-id");
					if ((storedLeft && storedLeft.textContent === currentLeftId) &&
							(!storedRight || storedRight.textContent === currentRightId)) {
						currentIndex = i;
						break;
					}
				}

				for (i = 1; i <= slots.length; i++) {
					nextIndex = (currentIndex + i) % slots.length;
					storedLeft = slots[nextIndex].querySelector(".stored-left-entry-id");
					storedRight = slots[nextIndex].querySelector(".stored-right-entry-id");
					if ((storedLeft && storedLeft.textContent) || (storedRight && storedRight.textContent)) {
						loadMemorySlotFromElement(slots[nextIndex]);
						return;
					}
				}
			}

			function bindSlotStatusAutoloadLocal() {
				var bus = typeof modularUtils.getCachedEventBus === "function"
					? modularUtils.getCachedEventBus(updateBusState, (context && context.busName) || "obs-lower-thirds-modular")
					: null;

				if (!bus || typeof bus.on !== "function") {
					return;
				}

				unsubscribeStatus = bus.on("slot/status", function (payload) {
					var autoload;
					if (!payload || payload.slotId !== ((context && context.slotId) || ("slot-" + slotIndex))) {
						return;
					}

					if (!slotStatusState.activeIsOn && payload.activeIsOn) {
						jumpNextArmed = true;
					}

					autoload = queryBySuffix("-autoload");
					if (!slotStatusState.inactiveIsOn && payload.inactiveIsOn && autoload && autoload.checked && jumpNextArmed) {
						jumpNextArmed = false;
						jumpNextSlotLocal();
					}

					slotStatusState = payload;
					if (typeof modularUtils.updateTimeMonitors === "function") {
						modularUtils.updateTimeMonitors({
							activeMonitor: queryBySuffix("-active-time-monitor"),
							inactiveMonitor: queryBySuffix("-inactive-time-monitor")
						}, payload);
					}
					updatePanelVisualStateLocal();
				});
			}

			function initTooltips() {

					// Number input groups: input → .number-input → outer div
					function tipOnGrandparent(suffix, text) {
						var el = queryBySuffix(suffix);
						var gp = el && el.parentNode && el.parentNode.parentNode;
						if (gp) { gp.title = text; }
					}
					tipOnGrandparent("-style", "Style: Changes the look of the LT.");
					tipOnGrandparent("-size", "Size of the LT.");
					tipOnGrandparent("-inverse-ratio", "Ratio between the size of the texts.");
					tipOnGrandparent("-line-spacing", "Space between texts.");
					tipOnGrandparent("-corners", "Round corners.");

					// Margin group
					var marginH = queryBySuffix("-margin-h");
					var marginGroup = marginH && marginH.closest(".margin-config");
					if (marginGroup) { marginGroup.title = "Horizontal and vertical margin."; }

					// Font group
					var fontEl = queryBySuffix("-font");
					var fontGroup = fontEl && fontEl.closest(".font-config");
					if (fontGroup) { fontGroup.title = "LT Text font."; }

					// Checkbox labels: input → label.config-btn
					function tipOnLabel(suffix, text) {
						var el = queryBySuffix(suffix);
						var lbl = el && el.parentNode;
						if (lbl && lbl.tagName === "LABEL") { lbl.title = text; }
					}
					tipOnLabel("-logo", "Show/hide the logo image.");
					tipOnLabel("-shadows", "Show/hide shadows.");
					tipOnLabel("-background", "Enable/disable fill or background colors.");
					tipOnLabel("-border-thickness", "Enable/disable borders.");
					tipOnLabel("-border-color", "Enable/disable borders.");
					tipOnLabel("-autotrigger", "Autotrigger: Turns on the switch automatically when a slot memory is loaded.");
					tipOnLabel("-autoload", "Autoload: Loads the next memory slot automatically when the LT goes inactive.");
					tipOnLabel("-lock-active", "Lock the active state: Always active.");
					tipOnLabel("-oneshot", "Oneshot: Turns off the LT switch when it goes into inactive state.");
					tipOnLabel("-preview", "Show/hide the LT in the preview window.");

					// Number input parent (.number-input div)
					function tipOnParent(suffix, text) {
						var el = queryBySuffix(suffix);
						if (el && el.parentNode) { el.parentNode.title = text; }
					}
					tipOnParent("-logo-size", "Size of the logo image.");
					tipOnParent("-shadow-amount", "Shadows opacity.");
					tipOnParent("-border-thickness-amount", "Border thickness.");

					// Direct element titles
					var cleanEl = queryBySuffix("-clean-inputs");
					if (cleanEl) { cleanEl.title = "Clear the text fields and set the logo to default."; }
					var customTimes = queryBySuffix("-custom-times");
					if (customTimes) { customTimes.title = "Show/hide custom time settings."; }
					var animTimeEl = queryBySuffix("-animation-time");
					if (animTimeEl) { animTimeEl.title = "Length of the in and out animation."; }
					var activeTimeEl = queryBySuffix("-active-time");
					if (activeTimeEl) { activeTimeEl.title = "How long the LT is active."; }
					var inactiveTimeEl = queryBySuffix("-inactive-time");
					if (inactiveTimeEl) { inactiveTimeEl.title = "How long the LT is inactive."; }
				}

				if (container) {
				container.setAttribute("data-controller-mounted", "true");
				container.setAttribute("data-panel-key", "two-person");
				container.setAttribute("data-slot-index", String(slotIndex));

				numberIcon = container.querySelector(".alt-number-icon");
				titleEl = container.querySelector('[id$="-title"]');
				if (numberIcon) {
					numberIcon.textContent = String(slotIndex);
				}
				if (titleEl && (!titleEl.textContent || /Lower Third/i.test(titleEl.textContent))) {
					titleEl.textContent = "Lower Third " + slotIndex;
				}

				typeSelect = container.querySelector('select[id$="-component-type"]');
				typeControl = container.querySelector('.lt-type-control');
				if (typeSelect) {
					typeSelect.value = "two-person";
					typeSelect.disabled = true;
				}
				if (typeControl) {
					typeControl.classList.add("is-hidden");
				}

				styleInput = queryBySuffix("-style");
				logoCheckbox = queryBySuffix("-logo");
				logoSizeInput = queryBySuffix("-logo-size");
				slotSwitch = container.querySelector('[id^="lower-thirds-switch"]');

				bindAccordionHandlers(container);
				bindMoreHandlers(container);

				// "change" covers a restored/typed value; "input" covers the
				// stepper up/down buttons, which only dispatch a synthetic
				// "input" event (see the delegated click handler below) — style
				// restrictions (logo enable/disable, etc.) need to re-run on
				// both, or switching style via the buttons alone leaves stale
				// restrictions in place until a full page reload.
				bind(styleInput, "change", applyStyleRestrictionsLocal);
				bind(styleInput, "input", applyStyleRestrictionsLocal);
				bind(queryBySuffix("-border-thickness"), "change", syncBorderControlsLocal);
				bind(queryBySuffix("-border-color"), "change", syncBorderControlsLocal);
				bind(queryBySuffix("-animation-time"), "input", updateCustomTimeIndicatorsLocal);
				bind(queryBySuffix("-active-time"), "input", updateCustomTimeIndicatorsLocal);
				bind(queryBySuffix("-inactive-time"), "input", updateCustomTimeIndicatorsLocal);
				bind(queryBySuffix("-lock-active"), "change", updateCustomTimeIndicatorsLocal);
				bind(queryBySuffix("-oneshot"), "change", updateCustomTimeIndicatorsLocal);
				bind(queryBySuffix("-clean-inputs"), "click", clearPanelInputs);
				bind(document.getElementById("lower-thirds-masterswitch"), "change", updatePanelVisualStateLocal);
				bind(slotSwitch, "change", updatePanelVisualStateLocal);
				bind(queryBySuffix("-name"), "input", updatePanelVisualStateLocal);
				bind(queryBySuffix("-info"), "input", updatePanelVisualStateLocal);
				bind(queryBySuffix("-right-name"), "input", updatePanelVisualStateLocal);
				bind(queryBySuffix("-right-info"), "input", updatePanelVisualStateLocal);
				// Debounce batches rapid sequential changes (e.g. loading a memory slot fires
				// multiple change events synchronously) into one slot/update emission so the
				// browser source always receives a single, fully-consistent payload.
				var _emitTimer = null;
				function scheduleEmitSlotUpdate() {
					clearTimeout(_emitTimer);
					_emitTimer = setTimeout(emitSlotUpdateLocal, 0);
				}
				bind(document.getElementById("lower-thirds-masterswitch"), "change", scheduleEmitSlotUpdate);
				bind(slotSwitch, "change", scheduleEmitSlotUpdate);
				bind(container, "input", scheduleEmitSlotUpdate);
				bind(container, "change", scheduleEmitSlotUpdate);

				// Sync logo-container panel visibility (both sides) when the logo
				// checkbox changes.
				bind(logoCheckbox, "change", syncLogoContainerVisibility);

				// Number input stepper buttons (stepUp/stepDown via onclick) don't fire
				// native input/change events. Dispatch one during the bubbling phase so
				// scheduleEmitSlotUpdate is triggered after the value has already changed.
				bind(container, "click", function (e) {
					var btn = e.target;
					if (btn && btn.tagName === "BUTTON" &&
							(btn.classList.contains("up") || btn.classList.contains("down"))) {
						var inp = btn.parentNode && btn.parentNode.querySelector("input[type=number]");
						if (inp) {
							inp.dispatchEvent(new Event("input", { bubbles: true }));
						}
					}
				});

				// Populate both entry pickers' <option>s before restoring storable
				// values below, so each persisted entryId has a matching <option>
				// to select when it's restored.
				populateEntryPicker("-entry-picker");
				populateEntryPicker("-right-entry-picker");

				// Restore all storable inputs (name, info, colours, switches, times, etc.)
				// from localStorage. This replaces the legacy loadData() call (see the
				// now-removed control-panel-modular.global.js).
				if (typeof modularUtils.loadStorableData === "function") {
					modularUtils.loadStorableData(container, modularUtils);
				}

				// Sync the derived name/info display fields to whichever entries
				// were just restored into the pickers.
				applyEntryToDisplay("-entry-picker", "-name", "-info", "left");
				applyEntryToDisplay("-right-entry-picker", "-right-name", "-right-info", "right");
				updateEntryEditAvailability("left");
				updateEntryEditAvailability("right");

				// Re-populate both pickers and re-sync their displays whenever the
				// library changes (add/edit/delete) anywhere on this page.
				bind(window, "library:changed", function () {
					populateEntryPicker("-entry-picker");
					populateEntryPicker("-right-entry-picker");
					applyEntryToDisplay("-entry-picker", "-name", "-info", "left");
					applyEntryToDisplay("-right-entry-picker", "-right-name", "-right-info", "right");
					updateEntryEditAvailability("left");
					updateEntryEditAvailability("right");
					checkSlotsLocal();
				});

				// A single "+" button at the LT level (in the header, next to
				// preview) rather than one per side — with two sides, a per-side add
				// button looked redundant/odd (which one would it even add for?).
				bind(queryBySuffix("-entry-add"), "click", function () {
					if (window.ControlPanelLibrary && typeof window.ControlPanelLibrary.focusAddForm === "function") {
						window.ControlPanelLibrary.focusAddForm();
					}
				});

				[
					{ side: "left", pickerSuffix: "-entry-picker", clearSuffix: "-entry-clear", editSuffix: "-entry-edit", nameSuffix: "-name", infoSuffix: "-info" },
					{ side: "right", pickerSuffix: "-right-entry-picker", clearSuffix: "-right-entry-clear", editSuffix: "-right-entry-edit", nameSuffix: "-right-name", infoSuffix: "-right-info" }
				].forEach(function (cfg) {
					bind(queryBySuffix(cfg.clearSuffix), "click", function () {
						var pickerEl = queryBySuffix(cfg.pickerSuffix);
						if (!pickerEl) { return; }
						if (editingBySide[cfg.side]) {
							// Cancel: exit edit mode *before* re-syncing, since
							// applyEntryToDisplay() no-ops while this side is
							// editing (see applyEntryToDisplay's guard above).
							setEntryEditMode(cfg.side, false);
							applyEntryToDisplay(cfg.pickerSuffix, cfg.nameSuffix, cfg.infoSuffix, cfg.side);
							return;
						}
						pickerEl.value = "";
						pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
					});

					bind(queryBySuffix(cfg.editSuffix), "click", function () {
						var pickerEl = queryBySuffix(cfg.pickerSuffix);
						var nameDisplay;
						var infoDisplay;

						if (!pickerEl || !pickerEl.value) {
							return;
						}

						if (!editingBySide[cfg.side]) {
							setEntryEditMode(cfg.side, true);
							return;
						}

						// Save: write the edited fields back to the library entry
						// itself — a shared record, so it updates every LT/slot/side
						// referencing it, not just this one.
						nameDisplay = queryBySuffix(cfg.nameSuffix);
						infoDisplay = queryBySuffix(cfg.infoSuffix);
						if (window.ControlPanelLibrary && typeof window.ControlPanelLibrary.updateEntry === "function") {
							window.ControlPanelLibrary.updateEntry(pickerEl.value, {
								name: nameDisplay ? nameDisplay.value.trim() : "",
								info: infoDisplay ? infoDisplay.value.trim() : ""
							});
						}
						setEntryEditMode(cfg.side, false);
					});
				});

				// Bind delegated save handlers so every storable input persists on change.
				if (typeof modularUtils.bindStorableSave === "function") {
					modularUtils.bindStorableSave(container, modularUtils);
				}

				syncBorderControlsLocal();
				updateCustomTimeIndicatorsLocal();
				// applyStyleRestrictionsLocal() calls syncLogoContainerVisibility()
				// itself, so the initial logo-container visibility (both sides) is
				// already correct after this call — no separate sync needed here.
				applyStyleRestrictionsLocal();
				bindRenameableHandlers();

				// .slot-storable text is handled by loadStorableData above (via the
				// .storable / title-storable path). The explicit loop below is kept as a
				// safety net for any slot that still needs the legacy key fallback.
				Array.prototype.forEach.call(container.querySelectorAll(".slot-storable"), function (el) {
					if (!el.id) { return; }
					var val = typeof modularUtils.storageReadByControlId === "function"
						? modularUtils.storageReadByControlId(el.id)
						: localStorage.getItem(el.id);
					if (val) { el.textContent = val; }
				});

				bindMemorySlotsLocal();
				// Expose a lightweight refresh hook so external code (e.g. control-panel-modular)
				// can re-run slot visual checks after loading data into the DOM.
				container.__refreshMemorySlots = checkSlotsLocal;
				bindSlotStatusAutoloadLocal();
				updatePanelVisualStateLocal();
				emitSlotUpdateLocal();
				initTooltips();
			}

			return {
				dispose: function () {
					if (typeof unsubscribeStatus === "function") {
						unsubscribeStatus();
					}
					while (listeners.length) {
						listeners.pop()();
					}
					return null;
				},
				context: context
			};
		}
	};
})();
