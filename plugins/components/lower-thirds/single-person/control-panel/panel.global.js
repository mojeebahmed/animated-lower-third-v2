(function () {
	// Registers the LT1 (single-person) control-panel HTML template so the
	// shared runtime can inject it into #alt_1 at startup instead of relying
	// on the markup being hard-coded in control-panel-modular.html.
	window.ModularPanels = window.ModularPanels || {};
	window.ModularPanels["single-person"] = {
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
								<input class="storable" type="text" id="alt-1-name" placeholder="Left Name" tabindex="4">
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
								<input class="storable" type="text" id="alt-1-info" placeholder="Left Info" tabindex="5">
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
							<li id="alt-1-slot-1"><div class="slot-number">1</div><div class="slot-storable stored-name" id="alt-1-name-1"></div><div class="slot-storable stored-info" id="alt-1-info-1"></div><div class="slot-storable stored-logo" id="alt-1-logo-1"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-1"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-1"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-1"></div></li>
							<li id="alt-1-slot-2"><div class="slot-number">2</div><div class="slot-storable stored-name" id="alt-1-name-2"></div><div class="slot-storable stored-info" id="alt-1-info-2"></div><div class="slot-storable stored-logo" id="alt-1-logo-2"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-2"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-2"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-2"></div></li>
							<li id="alt-1-slot-3"><div class="slot-number">3</div><div class="slot-storable stored-name" id="alt-1-name-3"></div><div class="slot-storable stored-info" id="alt-1-info-3"></div><div class="slot-storable stored-logo" id="alt-1-logo-3"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-3"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-3"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-3"></div></li>
							<li id="alt-1-slot-4"><div class="slot-number">4</div><div class="slot-storable stored-name" id="alt-1-name-4"></div><div class="slot-storable stored-info" id="alt-1-info-4"></div><div class="slot-storable stored-logo" id="alt-1-logo-4"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-4"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-4"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-4"></div></li>
							<li id="alt-1-slot-5"><div class="slot-number">5</div><div class="slot-storable stored-name" id="alt-1-name-5"></div><div class="slot-storable stored-info" id="alt-1-info-5"></div><div class="slot-storable stored-logo" id="alt-1-logo-5"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-5"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-5"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-5"></div></li>
							<li id="alt-1-slot-6"><div class="slot-number">6</div><div class="slot-storable stored-name" id="alt-1-name-6"></div><div class="slot-storable stored-info" id="alt-1-info-6"></div><div class="slot-storable stored-logo" id="alt-1-logo-6"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-6"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-6"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-6"></div></li>
							<li id="alt-1-slot-7"><div class="slot-number">7</div><div class="slot-storable stored-name" id="alt-1-name-7"></div><div class="slot-storable stored-info" id="alt-1-info-7"></div><div class="slot-storable stored-logo" id="alt-1-logo-7"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-7"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-7"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-7"></div></li>
							<li id="alt-1-slot-8"><div class="slot-number">8</div><div class="slot-storable stored-name" id="alt-1-name-8"></div><div class="slot-storable stored-info" id="alt-1-info-8"></div><div class="slot-storable stored-logo" id="alt-1-logo-8"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-8"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-8"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-8"></div></li>
							<li id="alt-1-slot-9"><div class="slot-number">9</div><div class="slot-storable stored-name" id="alt-1-name-9"></div><div class="slot-storable stored-info" id="alt-1-info-9"></div><div class="slot-storable stored-logo" id="alt-1-logo-9"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-9"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-9"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-9"></div></li>
							<li id="alt-1-slot-10"><div class="slot-number">10</div><div class="slot-storable stored-name" id="alt-1-name-10"></div><div class="slot-storable stored-info" id="alt-1-info-10"></div><div class="slot-storable stored-logo" id="alt-1-logo-10"></div><div class="slot-storable stored-right-name" id="alt-1-right-name-10"></div><div class="slot-storable stored-right-info" id="alt-1-right-info-10"></div><div class="slot-storable stored-right-logo" id="alt-1-right-logo-10"></div></li>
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
				</div>`
	};
})();
