(function () {
	// Registers the LT1 (single-person) control-panel HTML template so the
	// shared runtime can inject it into #alt_1 at startup instead of relying
	// on the markup being hard-coded in control-panel-modular.html.
	window.ModularPanels = window.ModularPanels || {};
	window.ModularPanels["single-person"] = {
		baseSlotIndex: 1,
		cssPaths: [
			"../plugins/components/lower-thirds/single-person/control-panel/panel.css",
			"../plugins/components/lower-thirds/single-person/control-panel/cp-icons.css"
		],
		html: `<div id="alt-1-config-content">
					<label class="switch">
					<input class="checkbox-storable" type="checkbox" id="lower-thirds-switch1">
					<span class="slider round"></span>
					</label>
					<label class="config-btn preview-btn">
						<input class="checkbox-storable" type="checkbox" id="alt-1-preview">
						<div class="icon-btn icon icon-search"></div>
					</label>
					<div class="drag-handle">
						<div class="alt-number-icon">1</div>
						<div id="alt-1-title" class="renameable title-storable">Lower Third 1</div>
					</div>
					<label class="accordion"></label>
					<div class="hidable">
						<div class="grid-container">
							<div class="grid-row">
								<div>
									<div class="align-toggle">
									<input class="radio-storable" id="alt-1-align-left" name="alt-1-align" type="radio" value="left" checked/>
									<label for="alt-1-align-left" onclick=""><div class="icon icon-aling-left"></div></label>
									<input class="radio-storable" id="alt-1-align-center" name="alt-1-align" type="radio" value="center" />
									<label for="alt-1-align-center" onclick=""><div class="icon icon-aling-center"></div></label>
									<input class="radio-storable" id="alt-1-align-right" name="alt-1-align" type="radio" value="right" />
									<label for="alt-1-align-right" onclick=""><div class="icon icon-aling-right"></div></label>
									</div>
								</div>
								<div>
									<div class="input-icon icon icon-paint-brush"></div>
									<div class="number-input">
										<input id="alt-1-style" class="storable" min="1" max="3" name="quantity" value="1" type="number" placeholder="1" readonly>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="lt-type-control">
									<div class="lt-type-label">LT</div>
									<select id="alt-1-component-type" class="select-settings-storable lt-type-select">
										<option value="single-person">1 Person</option>
										<option value="two-person">2 Person</option>
									</select>
								</div>
								<div>
									<div class="input-icon icon icon-size"></div>
									<div class="number-input">
										<input id="alt-1-size" class="storable" min="10" max="50" name="quantity" value="24" type="number" placeholder="24">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="margin-config group">
									<div class="input-icon icon icon-position"></div>
									<div class="number-input">
										<input id="alt-1-margin-h" class="storable" min="0" max="100" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
									<div class="number-input input-no-icon">
										<input id="alt-1-margin-v" class="storable" min="0" max="55" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<div class="input-icon icon icon-text-height"></div>
										<div class="number-input">
										<input id="alt-1-inverse-ratio" class="storable" min="0" max="10" name="quantity" value="9" type="number" placeholder="9">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<div class="input-icon icon icon-line-spacing"></div>
										<div class="number-input">
										<input id="alt-1-line-spacing" class="storable" min="-5" max="5" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div class="font-config group">
									<div class="input-icon icon icon-font"></div>
									<select id="alt-1-font" class="font-storable">
										<!--Fonts list-->
									</select>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-1-logo" checked>
										<div class="icon-btn icon icon-image"></div>
									</label>
									<div class="number-input">
										<input id="alt-1-logo-size" class="storable" min="-10" max="10" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-1-shadows">
										<div class="icon-btn icon icon-shadow"></div>
									</label>
									<div class="number-input">
										<input id="alt-1-shadow-amount" class="storable" min="1" max="10" name="quantity" value="5" type="number" placeholder="5">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable" type="checkbox" id="alt-1-background" checked>
										<div class="icon-btn icon icon-fill-drip"></div>
									</label>
									<div id="alt-1-style-color-appearance" class="fill-color-appearance">
										<div class="tool-tittle">Clr 1</div>
										<input class="storable" id="alt-1-style-color-1" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
										<div class="tool-tittle">Clr 2</div>
										<input class="storable" id="alt-1-style-color-2" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
									</div>
								</div>
							</div>
							<div class="grid-row">
								<div>
									<div class="input-icon icon icon-corner"></div>
									<div class="number-input">
										<input id="alt-1-corners" class="storable" min="0" max="10" name="quantity" value="0" type="number" placeholder="0">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable twin-checkbox" type="checkbox" name="alt-1-border" id="alt-1-border-thickness">
										<div class="icon-btn icon icon-thickness"></div>
									</label>
									<div class="number-input">
										<input id="alt-1-border-thickness-amount" class="storable" min="1" max="10" name="quantity" value="4" type="number" placeholder="4">
										<button onclick="this.parentNode.querySelector('input[type=number]').stepDown()" class="down"></button>
										<button onclick="this.parentNode.querySelector('input[type=number]').stepUp()" class="up"></button>
									</div>
								</div>
								<div>
									<label class="config-btn">
										<input class="checkbox-storable twin-checkbox" type="checkbox" name="alt-1-border" id="alt-1-border-color">
										<div class="icon-btn icon icon-pen"></div>
									</label>
									<div id="alt-1-style-border-color-appearance" class="border-color-appearance">
										<div class="tool-tittle">Clr 3</div>
										<input class="storable" id="alt-1-style-color-3" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
										<div class="tool-tittle">Clr 4</div>
										<input class="storable" id="alt-1-style-color-4" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
									</div>
								</div>
							</div>
						</div>
					</div>
					<div class="first-edit-container">
						<div class="person-edit-group">
							<div class="person-role">L</div>
							<div class="logo-container" onclick="openLogoPopup('alt-1-logo-preview', 'alt-1-logo-default')">
								<img id="alt-1-logo-preview" class="logo-storable alt-logo-preview" >
							</div>
							<div class="textfields-container">
								<div class="library-action-bar">
									<button type="button" class="library-entry-add-header" id="alt-1-entry-add" title="Add new library entry">
										<div class="icon-btn icon icon-plus"></div>
									</button>
								</div>
								<div class="library-picker-row">
									<select class="storable library-entry-picker" id="alt-1-entry-picker" tabindex="4">
										<option value="">— Select —</option>
									</select>
									<button type="button" class="library-entry-edit-toggle hide" id="alt-1-entry-edit" title="Edit selected entry">
										<div class="icon-btn icon icon-pen"></div>
									</button>
									<button type="button" class="library-entry-clear" id="alt-1-entry-clear" title="Clear selection">
										<div class="icon-btn icon icon-cross"></div>
									</button>
								</div>
								<input type="text" id="alt-1-name" class="library-entry-display" placeholder="Name" disabled>
								<div id="alt-1-name-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-1-name-transform" checked>
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-1-name-weight" checked>
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-1-name-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<input type="text" id="alt-1-info" class="library-entry-display" placeholder="Info" disabled>
								<div id="alt-1-info-appearance">
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-1-info-transform">
										<div class="icon-btn icon small icon-uppercase"></div>
									</label>
									<label class="config-btn small">
										<input class="checkbox-storable" type="checkbox" id="alt-1-info-weight">
										<div class="icon-btn icon small icon-bold"></div>
									</label>
									<input class="storable" id="alt-1-info-color" data-jscolor="{width:100, padding:5, borderRadius:3, borderWidth:0, controlBorderWidth:0, backgroundColor:'#1f1e1f', position:'right', shadow:true, previewSize:60}" value="">
								</div>
								<div style="clear:both"></div>
							</div>
						</div>
						<div id="alt-1-right-person" class="person-edit-group two-person-only is-hidden">
							<div class="person-role">R</div>
							<div class="logo-container" onclick="openLogoPopup('alt-1-right-logo-preview', 'alt-1-logo-default')">
								<img id="alt-1-right-logo-preview" class="logo-storable alt-logo-preview" >
							</div>
							<div class="textfields-container">
								<input class="storable" type="text" id="alt-1-right-name" placeholder="Right Name" tabindex="6">
								<input class="storable" type="text" id="alt-1-right-info" placeholder="Right Info" tabindex="7">
								<div style="clear:both"></div>
							</div>
						</div>
					</div>
					<div class="panel-bottom">
						<div id="alt-1-clean-inputs" class="clean"><div class="icon icon-cross"></div></div>
						<ul id="alt-1-memory-slots">
							<li id="alt-1-slot-1"><div class="slot-number">1</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-1"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-1"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-1"></div></li>
							<li id="alt-1-slot-2"><div class="slot-number">2</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-2"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-2"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-2"></div></li>
							<li id="alt-1-slot-3"><div class="slot-number">3</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-3"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-3"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-3"></div></li>
							<li id="alt-1-slot-4"><div class="slot-number">4</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-4"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-4"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-4"></div></li>
							<li id="alt-1-slot-5"><div class="slot-number">5</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-5"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-5"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-5"></div></li>
							<li id="alt-1-slot-6"><div class="slot-number">6</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-6"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-6"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-6"></div></li>
							<li id="alt-1-slot-7"><div class="slot-number">7</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-7"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-7"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-7"></div></li>
							<li id="alt-1-slot-8"><div class="slot-number">8</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-8"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-8"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-8"></div></li>
							<li id="alt-1-slot-9"><div class="slot-number">9</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-9"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-9"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-9"></div></li>
							<li id="alt-1-slot-10"><div class="slot-number">10</div><div class="slot-storable stored-entry-id" id="alt-1-entry-id-10"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-10"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-10"></div></li>
						</ul>
						<div class="time-bar">
							<div id="alt-1-active-time-monitor">0</div>
							<div id="alt-1-inactive-time-monitor">0</div>
						</div>
						<label class="config-btn">
							<input class="checkbox-storable" type="checkbox" id="alt-1-autotrigger">
							<div class="icon-btn icon icon-autotrigger"></div>
						</label>
						<label class="config-btn">
							<input class="checkbox-storable" type="checkbox" id="alt-1-autoload">
							<div class="icon-btn icon icon-sync"></div>
						</label>
						<label id="alt-1-custom-times" class="accordion">
							<div class="icon-btn icon icon-clock"></div>
						</label>
						<div class="hidable">
							<div class="alt-time-options">
								<div class="settings-title">LT1 Times</div>
								<div class="settings-inputs">
									<input class="storable" id="alt-1-animation-time" type="number" placeholder="in-out" tabindex="12">
									<input class="storable" id="alt-1-active-time" type="number" placeholder="active" tabindex="13">
									<label class="config-btn lock-input">
										<input class="checkbox-storable" type="checkbox" id="alt-1-lock-active">
										<div class="icon-btn icon icon-lock"></div>
									</label>
									<input class="storable" id="alt-1-inactive-time" type="number" placeholder="inactive" tabindex="14">
									<label class="config-btn lock-input">
										<input class="checkbox-storable" type="checkbox" id="alt-1-oneshot">
										<div class="icon-btn icon icon-oneshot"></div>
									</label>
								</div>
								</div>
							</div>
						</div>
				</div>`,
		controllerFactory: function (context) {
			var container = context && context.container;
			var slotIndex = context && context.slotIndex ? context.slotIndex : 1;
			var updateMoreMaxHeight = typeof window.updateMoreMaxHeight === "function" ? window.updateMoreMaxHeight : null;
			var listeners = [];
			var typeSelect;
			var typeControl;
			var numberIcon;
			var titleEl;
			var styleInput;
			var logoCheckbox;
			var logoSizeInput;
			var alignCenterInput;
			var alignLeftInput;
			var slotSwitch;
			// Tracks which memory slot (if any) the picker's current selection is
			// "bound" to — set when a slot is loaded or saved into, cleared only
			// when a different slot is loaded/saved. While bound, further changes
			// to the picker (a new selection, "— Select —", or the clear button)
			// write back into this same slot instead of just changing what's
			// showing — this is what makes an existing memory slot editable.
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

			function syncBorderControlsLocal() {
				if (typeof modularUtils.syncBorderControls === "function") {
					modularUtils.syncBorderControls({
						thickness: queryBySuffix("-border-thickness"),
						color: queryBySuffix("-border-color"),
						thicknessAmount: queryBySuffix("-border-thickness-amount"),
						borderAppearance: queryBySuffix("-style-border-color-appearance")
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

			function applyStyleRestrictionsLocal() {
				var style = styleInput ? String(styleInput.value || "1") : "1";
				var savedLogo;
				var borderColorAppearance;

				if (!container) {
					return;
				}

				Array.prototype.forEach.call(container.querySelectorAll('[id$="-align-left"], [id$="-align-center"], [id$="-align-right"]'), function (el) {
					el.disabled = false;
				});

				if (alignCenterInput) {
					alignCenterInput.disabled = true;
					if (alignCenterInput.checked && alignLeftInput) {
						alignLeftInput.checked = true;
						$(alignLeftInput).change();
					}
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
						if (savedLogo !== null) {
							logoCheckbox.checked = savedLogo === "true";
						}
					}
					if (logoSizeInput) {
						logoSizeInput.disabled = style === "3";
					}
				}

				borderColorAppearance = queryBySuffix("-style-border-color-appearance");
				if (borderColorAppearance && borderColorAppearance.children[2]) {
					borderColorAppearance.children[2].classList.toggle("disabled", style === "1");
				}
			}

			function clearPanelInputs() {
				// Name/info are now derived from the library entry picker (see
				// -entry-picker below), not directly editable, so clearing them
				// means clearing the picker's selection — its own "change" handler
				// (bound in bindMemorySlotsLocal) then blanks the display fields.
				var pickerEl = queryBySuffix("-entry-picker");
				if (pickerEl) {
					pickerEl.value = "";
					pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				}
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
				var hasLeft;

				hasLeft = !!(nameInput && infoInput && nameInput.value && infoInput.value);

				if (typeof modularUtils.updatePanelVisualState === "function" && modularUtils.updatePanelVisualState({
					configContent: queryBySuffix("-config-content"),
					masterSwitch: document.getElementById("lower-thirds-masterswitch"),
					slotSwitch: slotSwitch
				}, {
					hasContent: hasLeft,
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
				var componentType = "single-person";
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
				var styleColor1 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-1") ? queryBySuffix("-style-color-1").value : "", "#D54141") : "#D54141";
				var styleColor2 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-2") ? queryBySuffix("-style-color-2").value : "", "#222222") : "#222222";
				var styleColor3 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-3") ? queryBySuffix("-style-color-3").value : "", "#D54141") : "#D54141";
				var styleColor4 = typeof modularUtils.colorToCSS === "function" ? modularUtils.colorToCSS(queryBySuffix("-style-color-4") ? queryBySuffix("-style-color-4").value : "", "#222222") : "#222222";
				var logoPreview = queryBySuffix("-logo-preview");
				var logoDefault = queryBySuffix("-logo-default");
				var logoImage = (logoPreview && logoPreview.getAttribute("src")) || (logoDefault && logoDefault.getAttribute("src")) || "";
				var alignRadio = container ? container.querySelector('input[name="' + prefix + '-align"]:checked') : null;
				var align = alignRadio ? alignRadio.value || "left" : "left";
				var globalActiveTime = document.getElementById("global-active-time");
				var globalInactiveTime = document.getElementById("global-inactive-time");
				var animationTime = queryBySuffix("-animation-time") ? queryBySuffix("-animation-time").value || "4" : "4";
				var lockActive = !!(queryBySuffix("-lock-active") && queryBySuffix("-lock-active").checked);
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
				var borderSwitch = !!((queryBySuffix("-border-thickness") && queryBySuffix("-border-thickness").checked) || (queryBySuffix("-border-color") && queryBySuffix("-border-color").checked));
				var preview = !!(queryBySuffix("-preview") && queryBySuffix("-preview").checked);
				var name = queryBySuffix("-name") ? queryBySuffix("-name").value || "" : "";
				var info = queryBySuffix("-info") ? queryBySuffix("-info").value || "" : "";
				var switchState = !!(masterSwitch && masterSwitch.checked && slotSwitch && slotSwitch.checked);
				var hasLeft = name.length > 0 && info.length > 0;
				var visible = switchState && hasLeft;
				var styleSettings;

				if (!bus || typeof bus.emit !== "function") {
					return;
				}

				styleSettings = typeof modularUtils.buildSlotStyleSettings === "function"
					? modularUtils.buildSlotStyleSettings({
						globalAnimationTime: (document.getElementById("global-animation-time") && document.getElementById("global-animation-time").value) || "4",
						globalActiveTime: (globalActiveTime && globalActiveTime.value) || "25",
						globalInactiveTime: (globalInactiveTime && globalInactiveTime.value) || "420",
						globalOneshot: !!(document.getElementById("global-oneshot") && document.getElementById("global-oneshot").checked),
						key: key,
						switchState: switchState,
						preview: preview,
						style: style,
						componentType: componentType,
						name: name,
						info: info,
						rightName: "",
						rightInfo: "",
						rightLogoImage: "",
						inverseRatio: inverseRatio,
						nameTransform: nameTransform,
						infoTransform: infoTransform,
						nameWeight: nameWeight,
						infoWeight: infoWeight,
						rightNameTransform: "normal",
						rightInfoTransform: "normal",
						rightNameWeight: "lighter",
						rightInfoWeight: "lighter",
						nameColor: nameColor,
						infoColor: infoColor,
						rightNameColor: nameColor,
						rightInfoColor: infoColor,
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

				var _suPayload = typeof modularUtils.buildSlotUpdatePayload === "function"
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
								rightName: "",
								rightInfo: "",
								rightLogo: "",
								rightNameColor: "",
								rightInfoColor: "",
								rightNameTransform: "",
								rightInfoTransform: "",
								rightNameWeight: "",
								rightInfoWeight: "",
								visible: visible,
								align: align,
								style: style
							},
							styleSettings: styleSettings
						}
					};
				bus.emit("slot/update", _suPayload);
				// localStorage relay: fallback for cross-context/cross-process scenarios
				// (e.g. OBS custom dock + browser source in separate CEF processes).
				try {
					var _relayKey = "lt_su_" + ((context && context.slotId) || ("slot-" + slotIndex));
					localStorage.setItem(_relayKey, JSON.stringify(_suPayload) + "|" + Date.now());
				} catch (_relayErr) {}
			}

			// ── Content Library integration (CONTENT-LIBRARY-PLAN.md, phase 3) ─────
			// The left-side name/info are no longer free-typed: -entry-picker is a
			// <select class="storable"> whose persisted value IS the source of
			// truth (a library entryId), and -name/-info are derived, disabled
			// display fields kept in sync with whichever entry is selected. The
			// 10 memory slots now store a single entryId reference each
			// (.stored-entry-id) instead of independently-snapshotted name/info
			// text — clicking a slot selects that entry in the picker rather than
			// restoring typed text.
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

			function populateEntryPicker() {
				var pickerEl = queryBySuffix("-entry-picker");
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
				// <option>, so the select falls back to "" — the LT then renders
				// nothing, per CONTENT-LIBRARY-PLAN.md's deleted-entry rule.
				pickerEl.value = currentValue;
			}

			function applyEntryToDisplay(entryId) {
				var nameDisplay = queryBySuffix("-name");
				var infoDisplay = queryBySuffix("-info");
				var entry;

				// Don't clobber an in-progress inline edit if the library changes
				// elsewhere while this LT has the fields open for editing (see
				// setEntryEditMode below).
				if (isEditingEntry) {
					return;
				}

				entry = findLibraryEntry(entryId);
				if (nameDisplay) { nameDisplay.value = entry ? entry.name : ""; }
				if (infoDisplay) { infoDisplay.value = entry ? entry.info : ""; }
			}

			// ── Inline edit (CONTENT-LIBRARY-PLAN.md, phase 5) ──────────────────────
			// A pencil button (shown only when an entry is selected) enables the
			// name/info display fields in place and swaps itself into a "Save"
			// look; the clear button doubles as "Cancel" while editing. Saving
			// writes back to the *library entry itself* via
			// window.ControlPanelLibrary.updateEntry() — since it's a shared
			// record, this updates every LT/slot referencing it, not just this one.
			var isEditingEntry = false;

			function updateEntryEditAvailability() {
				var pickerEl = queryBySuffix("-entry-picker");
				var editBtn = queryBySuffix("-entry-edit");
				if (editBtn) {
					editBtn.classList.toggle("hide", !pickerEl || !pickerEl.value);
				}
			}

			function setEntryEditMode(editing) {
				var nameDisplay = queryBySuffix("-name");
				var infoDisplay = queryBySuffix("-info");
				var pickerEl = queryBySuffix("-entry-picker");
				var editBtn = queryBySuffix("-entry-edit");
				var clearBtn = queryBySuffix("-entry-clear");

				isEditingEntry = editing;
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
				var pickerEl = queryBySuffix("-entry-picker");
				var currentId;

				if (!memorySlots || !pickerEl) {
					return;
				}

				currentId = pickerEl.value || "";

				Array.prototype.forEach.call(memorySlots.querySelectorAll("li"), function (slotEl) {
					var storedEntry = slotEl.querySelector(".stored-entry-id");
					var entryId = storedEntry ? (storedEntry.textContent || "") : "";

					slotEl.classList.toggle("stored", !!entryId);
					slotEl.classList.remove("next-to-load");
					slotEl.classList.toggle("active-slot", !!entryId && entryId === currentId);
				});
			}

			function bindMemorySlotsLocal() {
				var memorySlots = queryBySuffix("-memory-slots");
				var pickerEl = queryBySuffix("-entry-picker");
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

				function selectEntryInPicker(entryId) {
					pickerEl.value = entryId || "";
					pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				}

				if (!memorySlots || !pickerEl) {
					return;
				}

				Array.prototype.forEach.call(memorySlots.querySelectorAll("li"), function (slotEl) {
					var holdTimer;
					bind(slotEl, "mousedown", function () {
						var storedEntry = slotEl.querySelector(".stored-entry-id");
						var wasActive = slotEl === activeSlotEl;

						clearTimeout(holdTimer);
						holdTimer = setTimeout(function () {
							slotEl.classList.add("delete");
							if (storedEntry) { storedEntry.textContent = ""; }
							persistSlotValues(slotEl);
							checkSlotsLocal();
							slotDeletedLocal = true;
							// Clearing the slot that's currently bound to the LT also
							// clears the LT itself, not just the shortcut.
							if (wasActive) {
								selectEntryInPicker("");
							}
						}, 600);
					});

					bind(slotEl, "mouseup", function () {
						var storedEntry = slotEl.querySelector(".stored-entry-id");

						clearTimeout(holdTimer);
						slotEl.classList.remove("delete");

						if (slotDeletedLocal) {
							slotDeletedLocal = false;
							return;
						}

						if (storedEntry && !storedEntry.textContent) {
							// Empty slot: save whichever entry is currently selected, and
							// bind this slot so further picker changes edit it in place.
							if (pickerEl.value) {
								storedEntry.textContent = pickerEl.value;
								persistSlotValues(slotEl);
								activeSlotEl = slotEl;
								checkSlotsLocal();
							}
							return;
						}

						// Filled slot: load it — select this entry in the picker (loads
						// immediately, no separate "apply" step) and bind this slot so
						// further picker changes — a new selection, "— Select —", or the
						// clear button — edit/clear it in place instead of just changing
						// what's showing.
						activeSlotEl = slotEl;
						if (storedEntry) {
							selectEntryInPicker(storedEntry.textContent || "");
						}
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

				bind(pickerEl, "change", function () {
					applyEntryToDisplay(pickerEl.value);
					updateEntryEditAvailability();
					if (activeSlotEl) {
						var boundEntry = activeSlotEl.querySelector(".stored-entry-id");
						if (boundEntry) {
							boundEntry.textContent = pickerEl.value || "";
							persistSlotValues(activeSlotEl);
						}
						// Clearing the selection also unbinds — otherwise the next,
						// unrelated pick would silently write back into a slot the
						// operator just emptied and likely considers "done with".
						if (!pickerEl.value) {
							activeSlotEl = null;
						}
					}
					checkSlotsLocal();
				});
				checkSlotsLocal();
			}

			function loadMemorySlotFromElement(slotEl) {
				var pickerEl = queryBySuffix("-entry-picker");
				var storedEntry = slotEl ? slotEl.querySelector(".stored-entry-id") : null;

				if (!pickerEl) {
					return;
				}
				// Bind this slot before dispatching "change" so the picker's own
				// change handler (which writes back into activeSlotEl) targets the
				// right slot — here that's a harmless no-op write of the same value
				// back into the slot it just came from.
				activeSlotEl = slotEl;
				pickerEl.value = storedEntry ? (storedEntry.textContent || "") : "";
				pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				checkSlotsLocal();
			}

			function jumpNextSlotLocal() {
				var memorySlots = queryBySuffix("-memory-slots");
				var pickerEl = queryBySuffix("-entry-picker");
				var slots;
				var currentId;
				var i;
				var currentIndex = -1;
				var nextIndex;
				var entryId;

				if (!memorySlots || !pickerEl) {
					return;
				}

				slots = memorySlots.querySelectorAll("li");
				currentId = pickerEl.value || "";

				// Find the slot matching what's currently on the LT, then advance to
				// the next non-empty slot after it (wrapping around), mirroring the
				// old name/info-based findNextMemorySlotNumber but keyed on entryId.
				for (i = 0; i < slots.length; i++) {
					entryId = slots[i].querySelector(".stored-entry-id");
					if (entryId && entryId.textContent && entryId.textContent === currentId) {
						currentIndex = i;
						break;
					}
				}

				for (i = 1; i <= slots.length; i++) {
					nextIndex = (currentIndex + i) % slots.length;
					entryId = slots[nextIndex].querySelector(".stored-entry-id");
					if (entryId && entryId.textContent) {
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
					// Alignment buttons
					var alignLeft = container.querySelector('label[for$="-align-left"]');
					var alignCenter = container.querySelector('label[for$="-align-center"]');
					var alignRight = container.querySelector('label[for$="-align-right"]');
					if (alignLeft) { alignLeft.title = "Left alignment."; }
					if (alignCenter) { alignCenter.title = "Center alignment."; }
					if (alignRight) { alignRight.title = "Right alignment."; }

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

					// Margin group (contains both h and v inputs)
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
				container.setAttribute("data-panel-key", "single-person");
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
					typeSelect.value = "single-person";
					typeSelect.disabled = true;
				}
				if (typeControl) {
					typeControl.classList.add("is-hidden");
				}

				styleInput = queryBySuffix("-style");
				logoCheckbox = queryBySuffix("-logo");
				logoSizeInput = queryBySuffix("-logo-size");
				alignCenterInput = queryBySuffix("-align-center");
				alignLeftInput = queryBySuffix("-align-left");
				slotSwitch = container.querySelector('[id^="lower-thirds-switch"]');

				bindAccordionHandlers(container);
				bindMoreHandlers(container);

				bind(styleInput, "change", applyStyleRestrictionsLocal);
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

				// Sync logo-container panel visibility when the logo checkbox changes.
				bind(logoCheckbox, "change", function () {
					var lc = container.querySelector(".logo-container");
					if (lc) { lc.classList.toggle("hide", !logoCheckbox.checked); }
				});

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

				// Populate the entry picker's <option>s before restoring storable
				// values below, so the persisted entryId (in .storable's saved
				// value) has a matching <option> to select when it's restored.
				populateEntryPicker();

				// Restore all storable inputs (name, info, colours, switches, times, etc.)
				// from localStorage. This replaces the legacy loadData() call (see the
				// now-removed control-panel-modular.global.js).
				if (typeof modularUtils.loadStorableData === "function") {
					modularUtils.loadStorableData(container, modularUtils);
				}

				// Sync the derived name/info display fields to whichever entry was
				// just restored into the picker.
				applyEntryToDisplay(queryBySuffix("-entry-picker") ? queryBySuffix("-entry-picker").value : "");
				updateEntryEditAvailability();

				// Re-populate the picker and re-sync the display whenever the
				// library changes (add/edit/delete) anywhere on this page — the
				// Library section and every LT's picker share one page, so this
				// is a same-document custom event, not a cross-window sync.
				bind(window, "library:changed", function () {
					populateEntryPicker();
					applyEntryToDisplay(queryBySuffix("-entry-picker") ? queryBySuffix("-entry-picker").value : "");
					updateEntryEditAvailability();
					checkSlotsLocal();
				});

				bind(queryBySuffix("-entry-clear"), "click", function () {
					var pickerEl = queryBySuffix("-entry-picker");
					if (!pickerEl) { return; }
					if (isEditingEntry) {
						// Cancel: exit edit mode *before* re-syncing, since
						// applyEntryToDisplay() no-ops while isEditingEntry is true
						// (that guard is what stops it clobbering an in-progress edit
						// when the library changes elsewhere — see applyEntryToDisplay).
						setEntryEditMode(false);
						applyEntryToDisplay(pickerEl.value);
						return;
					}
					pickerEl.value = "";
					pickerEl.dispatchEvent(new Event("change", { bubbles: true }));
				});

				bind(queryBySuffix("-entry-add"), "click", function () {
					if (window.ControlPanelLibrary && typeof window.ControlPanelLibrary.focusAddForm === "function") {
						window.ControlPanelLibrary.focusAddForm();
					}
				});

				bind(queryBySuffix("-entry-edit"), "click", function () {
					var pickerEl = queryBySuffix("-entry-picker");
					var nameDisplay;
					var infoDisplay;

					if (!pickerEl || !pickerEl.value) {
						return;
					}

					if (!isEditingEntry) {
						setEntryEditMode(true);
						return;
					}

					// Save: write the edited fields back to the library entry itself —
					// this is a shared record, so it updates every LT/slot referencing
					// it, not just this one. The resulting "library:changed" event
					// re-syncs this LT's own display from the (now up to date) entry.
					nameDisplay = queryBySuffix("-name");
					infoDisplay = queryBySuffix("-info");
					if (window.ControlPanelLibrary && typeof window.ControlPanelLibrary.updateEntry === "function") {
						window.ControlPanelLibrary.updateEntry(pickerEl.value, {
							name: nameDisplay ? nameDisplay.value.trim() : "",
							info: infoDisplay ? infoDisplay.value.trim() : ""
						});
					}
					setEntryEditMode(false);
				});

				// Bind delegated save handlers so every storable input persists on change.
				if (typeof modularUtils.bindStorableSave === "function") {
					modularUtils.bindStorableSave(container, modularUtils);
				}

				syncBorderControlsLocal();
				updateCustomTimeIndicatorsLocal();
				applyStyleRestrictionsLocal();
				// Apply initial logo-container visibility based on stored checkbox state.
				(function () {
					var lc = container.querySelector(".logo-container");
					if (lc && logoCheckbox) {
						lc.classList.toggle("hide", logoCheckbox.disabled || !logoCheckbox.checked);
					}
				}());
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
