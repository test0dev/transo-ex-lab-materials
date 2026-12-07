window.__ModuleLoader__.load({
	id: "@transo/transo-lab-materials",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		_deepseek_ai_dsh_client_ui_primitives = __toESM(_deepseek_ai_dsh_client_ui_primitives, 1);
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/shared/protocol.ts
		const PACKAGE_ID = "@transo/transo-lab-materials";
		const API_PREFIX = "/api/transo-lab-materials";
		const ROUTES = {
			command: `${API_PREFIX}/cmd`,
			info: `${API_PREFIX}/info`,
			events: `${API_PREFIX}/events`
		};
		// src/client/i18n.ts
		/** Two-language copy: every string is written once as a zh/en pair at its call site. */
		function detectZh() {
			if (typeof document === "undefined") return true;
			const lang = document.documentElement.lang || (typeof navigator === "undefined" ? "" : navigator.language);
			return lang === "" || lang.toLowerCase().startsWith("zh");
		}
		const isZh = detectZh();
		/** Pick the string for the active UI language. */
		function L(zh, en) {
			return isZh ? zh : en;
		}
		const pair = (zh, en) => L(zh, en);
		const sampleStatusLabel = (s) => ({
			registered: pair("已登记", "Registered"),
			in_stock: pair("在库", "In stock"),
			dispensed: pair("已分发", "Dispensed"),
			in_transit: pair("流转中", "In transit"),
			returned: pair("已归还", "Returned"),
			discarded: pair("已废弃", "Discarded")
		})[s] ?? s;
		const equipmentStatusLabel = (s) => ({
			available: pair("可用", "Available"),
			in_use: pair("使用中", "In use"),
			maintenance: pair("维护中", "Maintenance"),
			retired: pair("已停用", "Retired")
		})[s] ?? s;
		const typeIconLabel = (s) => ({
			vial: pair("样品管", "Vial"),
			droplet: pair("液滴", "Drop"),
			droplets: pair("多液滴", "Drops"),
			microscope: pair("显微镜", "Microscope"),
			cell: pair("细胞", "Cell"),
			dna: "DNA",
			pipette: pair("移液器", "Pipette"),
			molecule: pair("分子", "Molecule"),
			flask: pair("锥形瓶", "Flask"),
			beaker: pair("烧杯", "Beaker"),
			rack: pair("试管架", "Rack"),
			syringe: pair("注射器", "Syringe"),
			virus: pair("病毒", "Virus"),
			brain: pair("组织", "Tissue"),
			biohazard: pair("生物危害", "Biohazard"),
			pill: pair("化合物", "Compound"),
			ring: pair("环状", "Ring"),
			thermometer: pair("温度计", "Thermometer")
		})[s] ?? s;
		const txLabel = (s) => ({
			receive: pair("入库", "Receive"),
			issue: pair("领用", "Issue"),
			return: pair("退库", "Return"),
			stocktake: pair("盘点", "Stocktake"),
			scrap: pair("报废", "Scrap")
		})[s] ?? s;
		const storageKindLabel = (s) => ({
			fridge: pair("冰箱", "Fridge"),
			cabinet: pair("柜", "Cabinet"),
			shelf: pair("层架", "Shelf"),
			position: pair("位置", "Position")
		})[s] ?? s;
		const actionLabel = (s) => ({
			register: pair("登记", "Register"),
			store: pair("入库存放", "Store"),
			dispense: pair("分发", "Dispense"),
			transfer: pair("转移", "Transfer"),
			return: pair("归还", "Return"),
			discard: pair("废弃", "Discard"),
			derive: pair("衍生", "Derive"),
			update: pair("编辑", "Edit"),
			create: pair("创建", "Create"),
			"derive-parent": pair("已衍生子样品", "Derived children"),
			approve: pair("通过", "Approve"),
			reject: pair("退回", "Reject"),
			cancel: pair("取消", "Cancel"),
			reserve: pair("预约", "Reserve"),
			"override-cancel": pair("冲突预约被取消", "Overridden reservation"),
			request: pair("提交审批", "Approval requested"),
			add: pair("添加", "Add"),
			remove: pair("删除", "Remove"),
			"use-start": pair("开始使用", "Start use"),
			"use-end": pair("结束使用", "End use"),
			"maintain-start": pair("开始维护", "Start maintenance"),
			"maintain-end": pair("结束维护", "End maintenance"),
			retire: pair("停用", "Retire"),
			receive: pair("入库", "Receive"),
			issue: pair("领用", "Issue"),
			stocktake: pair("盘点", "Stocktake"),
			scrap: pair("报废", "Scrap")
		})[s] ?? s;
		/** Status label from any entity's status vocabulary. */
		const anyStatusLabel = (s) => {
			for (const f of [sampleStatusLabel, equipmentStatusLabel]) {
				const label = f(s);
				if (label !== s) return label;
			}
			return {
				pending: pair("待审批", "Pending"),
				approved: pair("已批准", "Approved"),
				rejected: pair("已驳回", "Rejected"),
				booked: pair("已预约", "Booked")
			}[s] ?? s;
		};
		const CODE_LABELS = {
			invalid: ["参数有误", "Invalid input"],
			not_found: ["未找到", "Not found"],
			conflict: ["冲突", "Conflict"],
			state: ["状态不允许", "Not allowed in this state"],
			locked: ["数据目录被占用", "Data directory busy"],
			io: ["读写失败", "Read/write failed"],
			internal: ["内部错误", "Internal error"]
		};
		/** Localized lead line for an error code; the server message follows as detail. */
		function errorLead(code) {
			const entry = CODE_LABELS[code];
			return entry === void 0 ? code : pair(entry[0], entry[1]);
		}
		function formatDateTime(iso) {
			if (iso === void 0 || iso === "") return "";
			const d = new Date(iso);
			if (Number.isNaN(d.getTime())) return iso;
			return d.toLocaleString(isZh ? "zh-CN" : "en-US", {
				hour12: false,
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		function formatDate(iso) {
			if (iso === void 0 || iso === "") return "";
			return iso.slice(0, 10);
		}
		function formatQty(n) {
			return Number(n.toFixed(6)).toLocaleString(isZh ? "zh-CN" : "en-US", { maximumFractionDigits: 6 });
		}
		// src/client/api.ts
		/** Fetch + SSE helpers for the lab routes (work over browser HTTP and the Electron fetch bridge). */
		/**
		* Run one lab command through the host route.
		* @param command - registry key such as `samples.list`.
		* @param params - command parameters.
		* @param operator - audit label for this call.
		* @param signal - optional abort signal.
		* @returns the unwrapped data or a structured error; network failures become `io` errors.
		*/
		async function callCommand(command, params, operator, signal) {
			try {
				const response = await fetch(ROUTES.command, {
					method: "POST",
					credentials: "same-origin",
					headers: {
						"content-type": "application/json",
						accept: "application/json"
					},
					body: JSON.stringify({
						command,
						params,
						operator
					}),
					signal: signal ?? null
				});
				const text = await response.text();
				let envelope;
				try {
					envelope = JSON.parse(text);
				} catch {
					envelope = void 0;
				}
				if (envelope === void 0) return {
					ok: false,
					error: {
						code: "io",
						message: `HTTP ${String(response.status)}`
					}
				};
				if (envelope.ok) return {
					ok: true,
					data: envelope.data
				};
				return {
					ok: false,
					error: envelope.error ?? {
						code: "internal",
						message: `HTTP ${String(response.status)}`
					}
				};
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") return {
					ok: false,
					error: {
						code: "aborted",
						message: "aborted"
					}
				};
				return {
					ok: false,
					error: {
						code: "io",
						message: error instanceof Error ? error.message : String(error)
					}
				};
			}
		}
		async function fetchInfo(signal) {
			try {
				const response = await fetch(ROUTES.info, {
					credentials: "same-origin",
					signal: signal ?? null
				});
				return response.ok ? await response.json() : void 0;
			} catch {
				return;
			}
		}
		/** Read the SSE stream until it ends or aborts; resolves when the stream closes. */
		async function consumeEvents(signal, onEvent) {
			const response = await fetch(ROUTES.events, {
				credentials: "same-origin",
				headers: { accept: "text/event-stream" },
				signal
			});
			if (!response.ok || response.body === null) throw new Error(`events HTTP ${String(response.status)}`);
			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = "";
			try {
				for (;;) {
					const { value, done } = await reader.read();
					if (done) break;
					buffer += decoder.decode(value, { stream: true });
					let boundary = buffer.indexOf("\n\n");
					while (boundary !== -1) {
						const frame = buffer.slice(0, boundary);
						buffer = buffer.slice(boundary + 2);
						const data = frame.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
						if (data !== "") try {
							onEvent(JSON.parse(data));
						} catch {}
						boundary = buffer.indexOf("\n\n");
					}
				}
			} finally {
				await reader.cancel().catch(() => void 0);
			}
		}
		// src/core/enums.ts
		/** Status enums shared by the core and the browser client; must stay free of Node imports. */
		const SAMPLE_STATUSES = [
			"registered",
			"in_stock",
			"dispensed",
			"in_transit",
			"returned",
			"discarded"
		];
		const EQUIPMENT_STATUSES = [
			"available",
			"in_use",
			"maintenance",
			"retired"
		];
		/** Icon keys a sample type may carry. The browser draws each from the vendored Lucide science set. */
		const SAMPLE_TYPE_ICONS = [
			"vial",
			"droplet",
			"droplets",
			"microscope",
			"cell",
			"dna",
			"pipette",
			"molecule",
			"flask",
			"beaker",
			"rack",
			"syringe",
			"virus",
			"brain",
			"biohazard",
			"pill",
			"ring",
			"thermometer"
		];
		/** Type-key fragment to icon, so a category keeps its own glyph even when no icon was saved. */
		const ICON_BY_KEYWORD = [
			["general", "vial"],
			["serum", "droplet"],
			["blood", "droplet"],
			["plasma", "droplets"],
			["tissue", "microscope"],
			["organ", "brain"],
			["cell", "cell"],
			["plasmid", "ring"],
			["dna", "dna"],
			["rna", "pipette"],
			["protein", "molecule"],
			["peptide", "molecule"],
			["antibody", "syringe"],
			["virus", "virus"],
			["reagent", "flask"],
			["chemical", "flask"]
		];
		/** Icon for a sample type that has none, or whose saved icon is no longer in the set. */
		function defaultTypeIcon(key) {
			const k = key.toLowerCase();
			const hit = ICON_BY_KEYWORD.find(([word]) => k.includes(word));
			if (hit !== void 0) return hit[1];
			let h = 0;
			for (const ch of k) h = h * 31 + ch.charCodeAt(0) >>> 0;
			const pool = SAMPLE_TYPE_ICONS.filter((i) => i !== "vial");
			return pool[h % pool.length];
		}
		function isSampleTypeIcon(value) {
			return typeof value === "string" && SAMPLE_TYPE_ICONS.includes(value);
		}
		// src/client/formKit.ts
		/** Field builders that adapt to the configured reference data (projects, people). */
		const NONE = {
			value: "",
			label: "—"
		};
		/** Project picker when projects are configured, free text otherwise. */
		function projectField(schema, extra = {}) {
			const projects = schema?.projects ?? [];
			const base = {
				key: "project",
				label: L("项目", "Project")
			};
			if (projects.length === 0) return {
				...base,
				...extra
			};
			return {
				...base,
				kind: "select",
				options: [NONE, ...projects.map((p) => ({
					value: p,
					label: p
				}))],
				...extra
			};
		}
		/** Person picker when people are configured, free text otherwise. */
		function personField(schema, key, label, extra = {}) {
			const people = schema?.people ?? [];
			const base = {
				key,
				label
			};
			if (people.length === 0) return {
				...base,
				...extra
			};
			return {
				...base,
				kind: "select",
				options: [NONE, ...people.map((p) => ({
					value: p,
					label: p
				}))],
				...extra
			};
		}
		function tagsOf(v) {
			return Array.isArray(v) ? v.join(", ") : "";
		}
		// src/client/model.ts
		/** Shared client model: the LabApi handed to every view, the schema payload and the query hook. */
		function formatError(error) {
			return `${errorLead(error.code)}: ${error.message}`;
		}
		/**
		* Fetch a read command and keep it fresh as `lab.rev` changes. Previous data stays visible during refetch.
		* @param lab - the shared api.
		* @param command - read command key.
		* @param params - parameters; `undefined` skips the fetch.
		*/
		function useQuery(lab, command, params) {
			const key = JSON.stringify(params ?? null);
			const [data, setData] = (0, react.useState)(void 0);
			const [error, setError] = (0, react.useState)(void 0);
			const [loading, setLoading] = (0, react.useState)(params !== void 0);
			const [tick, setTick] = (0, react.useState)(0);
			const operator = (0, react.useRef)(lab.operator);
			operator.current = lab.operator;
			(0, react.useEffect)(() => {
				if (params === void 0) {
					setLoading(false);
					return;
				}
				const controller = new AbortController();
				callCommand(command, params, operator.current, controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					if (result.ok) {
						setData(result.data);
						setError(void 0);
					} else setError(result.error);
					setLoading(false);
				});
				return () => {
					controller.abort();
				};
			}, [
				command,
				key,
				lab.rev,
				tick
			]);
			return {
				data,
				error,
				loading,
				reload: (0, react.useCallback)(() => {
					setTick((n) => n + 1);
				}, [])
			};
		}
		/** Custom field definitions that apply to a sample type. */
		function sampleFieldDefs(schema, type) {
			return (schema?.customFields.sampleTypes ?? {})[type ?? "general"]?.fields ?? [];
		}
		// src/client/primitives.ts
		/**
		* Single import point for every Transo Reasona UI primitive this plugin composes.
		* The host provides the real module at runtime; the installed typings may lag the host, so
		* primitives that newer hosts add are resolved by name with a primitive-only fallback.
		*/
		const exported = _deepseek_ai_dsh_client_ui_primitives;
		typeof exported.InlineEditor === "function" && exported.InlineEditor;
		/** Resolve a product icon by its export name; missing names render nothing instead of crashing. */
		function icon(name, size = 16) {
			const Component = exported[name];
			if (typeof Component !== "function") return null;
			return (0, react.createElement)(Component, { size });
		}
		const ICON = {
			plus: "IconPlusOutlineRegular",
			search: "IconSearchOutlineRegular",
			refresh: "IconRefreshOutlineRegular",
			trash: "IconTrashOutlineRegular",
			edit: "IconEditOutlineRegular",
			close: "IconCloseOutlineRegular",
			check: "IconCheckOutlineRegular",
			folder: "IconFolderCloseRegular",
			folderOpen: "IconFolderOpenRegular",
			link: "IconLinkOutlineRegular",
			list: "IconFlatListOutlineRegular",
			data: "IconDatabaseOutlineRegular",
			settings: "IconSettingsOutlineRegular",
			checklist: "IconChecklistOutlineRegular",
			warning: "IconWarningOutlineRegular",
			clock: "IconClockOutlineRegular",
			user: "IconUserOutlineRegular",
			download: "IconDownloadOutlineRegular",
			copy: "IconCopyOutlineRegular",
			tree: "IconWorkspaceTreeOutlineRegular",
			more: "IconEllipsisOutlineRegular",
			info: "IconInfoOutlineRegular",
			archive: "IconArchiveOutlineRegular"
		};
		// node_modules/.pnpm/qrcode-generator@2.0.4/node_modules/qrcode-generator/dist/qrcode.mjs
		/**
		* qrcode
		* @param typeNumber 1 to 40
		* @param errorCorrectionLevel 'L','M','Q','H'
		*/
		const qrcode = function(typeNumber, errorCorrectionLevel) {
			const PAD0 = 236;
			const PAD1 = 17;
			let _typeNumber = typeNumber;
			const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
			let _modules = null;
			let _moduleCount = 0;
			let _dataCache = null;
			const _dataList = [];
			const _this = {};
			const makeImpl = function(test, maskPattern) {
				_moduleCount = _typeNumber * 4 + 17;
				_modules = function(moduleCount) {
					const modules = new Array(moduleCount);
					for (let row = 0; row < moduleCount; row += 1) {
						modules[row] = new Array(moduleCount);
						for (let col = 0; col < moduleCount; col += 1) modules[row][col] = null;
					}
					return modules;
				}(_moduleCount);
				setupPositionProbePattern(0, 0);
				setupPositionProbePattern(_moduleCount - 7, 0);
				setupPositionProbePattern(0, _moduleCount - 7);
				setupPositionAdjustPattern();
				setupTimingPattern();
				setupTypeInfo(test, maskPattern);
				if (_typeNumber >= 7) setupTypeNumber(test);
				if (_dataCache == null) _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
				mapData(_dataCache, maskPattern);
			};
			const setupPositionProbePattern = function(row, col) {
				for (let r = -1; r <= 7; r += 1) {
					if (row + r <= -1 || _moduleCount <= row + r) continue;
					for (let c = -1; c <= 7; c += 1) {
						if (col + c <= -1 || _moduleCount <= col + c) continue;
						if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) _modules[row + r][col + c] = true;
						else _modules[row + r][col + c] = false;
					}
				}
			};
			const getBestMaskPattern = function() {
				let minLostPoint = 0;
				let pattern = 0;
				for (let i = 0; i < 8; i += 1) {
					makeImpl(true, i);
					const lostPoint = QRUtil.getLostPoint(_this);
					if (i == 0 || minLostPoint > lostPoint) {
						minLostPoint = lostPoint;
						pattern = i;
					}
				}
				return pattern;
			};
			const setupTimingPattern = function() {
				for (let r = 8; r < _moduleCount - 8; r += 1) {
					if (_modules[r][6] != null) continue;
					_modules[r][6] = r % 2 == 0;
				}
				for (let c = 8; c < _moduleCount - 8; c += 1) {
					if (_modules[6][c] != null) continue;
					_modules[6][c] = c % 2 == 0;
				}
			};
			const setupPositionAdjustPattern = function() {
				const pos = QRUtil.getPatternPosition(_typeNumber);
				for (let i = 0; i < pos.length; i += 1) for (let j = 0; j < pos.length; j += 1) {
					const row = pos[i];
					const col = pos[j];
					if (_modules[row][col] != null) continue;
					for (let r = -2; r <= 2; r += 1) for (let c = -2; c <= 2; c += 1) if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) _modules[row + r][col + c] = true;
					else _modules[row + r][col + c] = false;
				}
			};
			const setupTypeNumber = function(test) {
				const bits = QRUtil.getBCHTypeNumber(_typeNumber);
				for (let i = 0; i < 18; i += 1) {
					const mod = !test && (bits >> i & 1) == 1;
					_modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
				}
				for (let i = 0; i < 18; i += 1) {
					const mod = !test && (bits >> i & 1) == 1;
					_modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
				}
			};
			const setupTypeInfo = function(test, maskPattern) {
				const data = _errorCorrectionLevel << 3 | maskPattern;
				const bits = QRUtil.getBCHTypeInfo(data);
				for (let i = 0; i < 15; i += 1) {
					const mod = !test && (bits >> i & 1) == 1;
					if (i < 6) _modules[i][8] = mod;
					else if (i < 8) _modules[i + 1][8] = mod;
					else _modules[_moduleCount - 15 + i][8] = mod;
				}
				for (let i = 0; i < 15; i += 1) {
					const mod = !test && (bits >> i & 1) == 1;
					if (i < 8) _modules[8][_moduleCount - i - 1] = mod;
					else if (i < 9) _modules[8][15 - i - 1 + 1] = mod;
					else _modules[8][15 - i - 1] = mod;
				}
				_modules[_moduleCount - 8][8] = !test;
			};
			const mapData = function(data, maskPattern) {
				let inc = -1;
				let row = _moduleCount - 1;
				let bitIndex = 7;
				let byteIndex = 0;
				const maskFunc = QRUtil.getMaskFunction(maskPattern);
				for (let col = _moduleCount - 1; col > 0; col -= 2) {
					if (col == 6) col -= 1;
					while (true) {
						for (let c = 0; c < 2; c += 1) if (_modules[row][col - c] == null) {
							let dark = false;
							if (byteIndex < data.length) dark = (data[byteIndex] >>> bitIndex & 1) == 1;
							if (maskFunc(row, col - c)) dark = !dark;
							_modules[row][col - c] = dark;
							bitIndex -= 1;
							if (bitIndex == -1) {
								byteIndex += 1;
								bitIndex = 7;
							}
						}
						row += inc;
						if (row < 0 || _moduleCount <= row) {
							row -= inc;
							inc = -inc;
							break;
						}
					}
				}
			};
			const createBytes = function(buffer, rsBlocks) {
				let offset = 0;
				let maxDcCount = 0;
				let maxEcCount = 0;
				const dcdata = new Array(rsBlocks.length);
				const ecdata = new Array(rsBlocks.length);
				for (let r = 0; r < rsBlocks.length; r += 1) {
					const dcCount = rsBlocks[r].dataCount;
					const ecCount = rsBlocks[r].totalCount - dcCount;
					maxDcCount = Math.max(maxDcCount, dcCount);
					maxEcCount = Math.max(maxEcCount, ecCount);
					dcdata[r] = new Array(dcCount);
					for (let i = 0; i < dcdata[r].length; i += 1) dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
					offset += dcCount;
					const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
					const modPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1).mod(rsPoly);
					ecdata[r] = new Array(rsPoly.getLength() - 1);
					for (let i = 0; i < ecdata[r].length; i += 1) {
						const modIndex = i + modPoly.getLength() - ecdata[r].length;
						ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
					}
				}
				let totalCodeCount = 0;
				for (let i = 0; i < rsBlocks.length; i += 1) totalCodeCount += rsBlocks[i].totalCount;
				const data = new Array(totalCodeCount);
				let index = 0;
				for (let i = 0; i < maxDcCount; i += 1) for (let r = 0; r < rsBlocks.length; r += 1) if (i < dcdata[r].length) {
					data[index] = dcdata[r][i];
					index += 1;
				}
				for (let i = 0; i < maxEcCount; i += 1) for (let r = 0; r < rsBlocks.length; r += 1) if (i < ecdata[r].length) {
					data[index] = ecdata[r][i];
					index += 1;
				}
				return data;
			};
			const createData = function(typeNumber, errorCorrectionLevel, dataList) {
				const rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);
				const buffer = qrBitBuffer();
				for (let i = 0; i < dataList.length; i += 1) {
					const data = dataList[i];
					buffer.put(data.getMode(), 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber));
					data.write(buffer);
				}
				let totalDataCount = 0;
				for (let i = 0; i < rsBlocks.length; i += 1) totalDataCount += rsBlocks[i].dataCount;
				if (buffer.getLengthInBits() > totalDataCount * 8) throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
				if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) buffer.put(0, 4);
				while (buffer.getLengthInBits() % 8 != 0) buffer.putBit(false);
				while (true) {
					if (buffer.getLengthInBits() >= totalDataCount * 8) break;
					buffer.put(PAD0, 8);
					if (buffer.getLengthInBits() >= totalDataCount * 8) break;
					buffer.put(PAD1, 8);
				}
				return createBytes(buffer, rsBlocks);
			};
			_this.addData = function(data, mode) {
				mode = mode || "Byte";
				let newData = null;
				switch (mode) {
					case "Numeric":
						newData = qrNumber(data);
						break;
					case "Alphanumeric":
						newData = qrAlphaNum(data);
						break;
					case "Byte":
						newData = qr8BitByte(data);
						break;
					case "Kanji":
						newData = qrKanji(data);
						break;
					default: throw "mode:" + mode;
				}
				_dataList.push(newData);
				_dataCache = null;
			};
			_this.isDark = function(row, col) {
				if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) throw row + "," + col;
				return _modules[row][col];
			};
			_this.getModuleCount = function() {
				return _moduleCount;
			};
			_this.make = function() {
				if (_typeNumber < 1) {
					let typeNumber = 1;
					for (; typeNumber < 40; typeNumber++) {
						const rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
						const buffer = qrBitBuffer();
						for (let i = 0; i < _dataList.length; i++) {
							const data = _dataList[i];
							buffer.put(data.getMode(), 4);
							buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber));
							data.write(buffer);
						}
						let totalDataCount = 0;
						for (let i = 0; i < rsBlocks.length; i++) totalDataCount += rsBlocks[i].dataCount;
						if (buffer.getLengthInBits() <= totalDataCount * 8) break;
					}
					_typeNumber = typeNumber;
				}
				makeImpl(false, getBestMaskPattern());
			};
			_this.createTableTag = function(cellSize, margin) {
				cellSize = cellSize || 2;
				margin = typeof margin == "undefined" ? cellSize * 4 : margin;
				let qrHtml = "";
				qrHtml += "<table style=\"";
				qrHtml += " border-width: 0px; border-style: none;";
				qrHtml += " border-collapse: collapse;";
				qrHtml += " padding: 0px; margin: " + margin + "px;";
				qrHtml += "\">";
				qrHtml += "<tbody>";
				for (let r = 0; r < _this.getModuleCount(); r += 1) {
					qrHtml += "<tr>";
					for (let c = 0; c < _this.getModuleCount(); c += 1) {
						qrHtml += "<td style=\"";
						qrHtml += " border-width: 0px; border-style: none;";
						qrHtml += " border-collapse: collapse;";
						qrHtml += " padding: 0px; margin: 0px;";
						qrHtml += " width: " + cellSize + "px;";
						qrHtml += " height: " + cellSize + "px;";
						qrHtml += " background-color: ";
						qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
						qrHtml += ";";
						qrHtml += "\"/>";
					}
					qrHtml += "</tr>";
				}
				qrHtml += "</tbody>";
				qrHtml += "</table>";
				return qrHtml;
			};
			_this.createSvgTag = function(cellSize, margin, alt, title) {
				let opts = {};
				if (typeof arguments[0] == "object") {
					opts = arguments[0];
					cellSize = opts.cellSize;
					margin = opts.margin;
					alt = opts.alt;
					title = opts.title;
				}
				cellSize = cellSize || 2;
				margin = typeof margin == "undefined" ? cellSize * 4 : margin;
				alt = typeof alt === "string" ? { text: alt } : alt || {};
				alt.text = alt.text || null;
				alt.id = alt.text ? alt.id || "qrcode-description" : null;
				title = typeof title === "string" ? { text: title } : title || {};
				title.text = title.text || null;
				title.id = title.text ? title.id || "qrcode-title" : null;
				const size = _this.getModuleCount() * cellSize + margin * 2;
				let c, mc, r, mr, qrSvg = "", rect;
				rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
				qrSvg += "<svg version=\"1.1\" xmlns=\"http://www.w3.org/2000/svg\"";
				qrSvg += !opts.scalable ? " width=\"" + size + "px\" height=\"" + size + "px\"" : "";
				qrSvg += " viewBox=\"0 0 " + size + " " + size + "\" ";
				qrSvg += " preserveAspectRatio=\"xMinYMin meet\"";
				qrSvg += title.text || alt.text ? " role=\"img\" aria-labelledby=\"" + escapeXml([title.id, alt.id].join(" ").trim()) + "\"" : "";
				qrSvg += ">";
				qrSvg += title.text ? "<title id=\"" + escapeXml(title.id) + "\">" + escapeXml(title.text) + "</title>" : "";
				qrSvg += alt.text ? "<description id=\"" + escapeXml(alt.id) + "\">" + escapeXml(alt.text) + "</description>" : "";
				qrSvg += "<rect width=\"100%\" height=\"100%\" fill=\"white\" cx=\"0\" cy=\"0\"/>";
				qrSvg += "<path d=\"";
				for (r = 0; r < _this.getModuleCount(); r += 1) {
					mr = r * cellSize + margin;
					for (c = 0; c < _this.getModuleCount(); c += 1) if (_this.isDark(r, c)) {
						mc = c * cellSize + margin;
						qrSvg += "M" + mc + "," + mr + rect;
					}
				}
				qrSvg += "\" stroke=\"transparent\" fill=\"black\"/>";
				qrSvg += "</svg>";
				return qrSvg;
			};
			_this.createDataURL = function(cellSize, margin) {
				cellSize = cellSize || 2;
				margin = typeof margin == "undefined" ? cellSize * 4 : margin;
				const size = _this.getModuleCount() * cellSize + margin * 2;
				const min = margin;
				const max = size - margin;
				return createDataURL(size, size, function(x, y) {
					if (min <= x && x < max && min <= y && y < max) {
						const c = Math.floor((x - min) / cellSize);
						const r = Math.floor((y - min) / cellSize);
						return _this.isDark(r, c) ? 0 : 1;
					} else return 1;
				});
			};
			_this.createImgTag = function(cellSize, margin, alt) {
				cellSize = cellSize || 2;
				margin = typeof margin == "undefined" ? cellSize * 4 : margin;
				const size = _this.getModuleCount() * cellSize + margin * 2;
				let img = "";
				img += "<img";
				img += " src=\"";
				img += _this.createDataURL(cellSize, margin);
				img += "\"";
				img += " width=\"";
				img += size;
				img += "\"";
				img += " height=\"";
				img += size;
				img += "\"";
				if (alt) {
					img += " alt=\"";
					img += escapeXml(alt);
					img += "\"";
				}
				img += "/>";
				return img;
			};
			const escapeXml = function(s) {
				let escaped = "";
				for (let i = 0; i < s.length; i += 1) {
					const c = s.charAt(i);
					switch (c) {
						case "<":
							escaped += "&lt;";
							break;
						case ">":
							escaped += "&gt;";
							break;
						case "&":
							escaped += "&amp;";
							break;
						case "\"":
							escaped += "&quot;";
							break;
						default: escaped += c;
					}
				}
				return escaped;
			};
			const _createHalfASCII = function(margin) {
				const cellSize = 1;
				margin = typeof margin == "undefined" ? 2 : margin;
				const size = _this.getModuleCount() * cellSize + margin * 2;
				const min = margin;
				const max = size - margin;
				let y, x, r1, r2, p;
				const blocks = {
					"██": "█",
					"█ ": "▀",
					" █": "▄",
					"  ": " "
				};
				const blocksLastLineNoMargin = {
					"██": "▀",
					"█ ": "▀",
					" █": " ",
					"  ": " "
				};
				let ascii = "";
				for (y = 0; y < size; y += 2) {
					r1 = Math.floor((y - min) / cellSize);
					r2 = Math.floor((y + 1 - min) / cellSize);
					for (x = 0; x < size; x += 1) {
						p = "█";
						if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) p = " ";
						if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) p += " ";
						else p += "█";
						ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
					}
					ascii += "\n";
				}
				if (size % 2 && margin > 0) return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("▀");
				return ascii.substring(0, ascii.length - 1);
			};
			_this.createASCII = function(cellSize, margin) {
				cellSize = cellSize || 1;
				if (cellSize < 2) return _createHalfASCII(margin);
				cellSize -= 1;
				margin = typeof margin == "undefined" ? cellSize * 2 : margin;
				const size = _this.getModuleCount() * cellSize + margin * 2;
				const min = margin;
				const max = size - margin;
				let y, x, r, p;
				const white = Array(cellSize + 1).join("██");
				const black = Array(cellSize + 1).join("  ");
				let ascii = "";
				let line = "";
				for (y = 0; y < size; y += 1) {
					r = Math.floor((y - min) / cellSize);
					line = "";
					for (x = 0; x < size; x += 1) {
						p = 1;
						if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) p = 0;
						line += p ? white : black;
					}
					for (r = 0; r < cellSize; r += 1) ascii += line + "\n";
				}
				return ascii.substring(0, ascii.length - 1);
			};
			_this.renderTo2dContext = function(context, cellSize) {
				cellSize = cellSize || 2;
				const length = _this.getModuleCount();
				for (let row = 0; row < length; row++) for (let col = 0; col < length; col++) {
					context.fillStyle = _this.isDark(row, col) ? "black" : "white";
					context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
				}
			};
			return _this;
		};
		qrcode.stringToBytes = function(s) {
			const bytes = [];
			for (let i = 0; i < s.length; i += 1) {
				const c = s.charCodeAt(i);
				bytes.push(c & 255);
			}
			return bytes;
		};
		/**
		* @param unicodeData base64 string of byte array.
		* [16bit Unicode],[16bit Bytes], ...
		* @param numChars
		*/
		qrcode.createStringToBytes = function(unicodeData, numChars) {
			const unicodeMap = function() {
				const bin = base64DecodeInputStream(unicodeData);
				const read = function() {
					const b = bin.read();
					if (b == -1) throw "eof";
					return b;
				};
				let count = 0;
				const unicodeMap = {};
				while (true) {
					const b0 = bin.read();
					if (b0 == -1) break;
					const b1 = read();
					const b2 = read();
					const b3 = read();
					const k = String.fromCharCode(b0 << 8 | b1);
					unicodeMap[k] = b2 << 8 | b3;
					count += 1;
				}
				if (count != numChars) throw count + " != " + numChars;
				return unicodeMap;
			}();
			const unknownChar = "?".charCodeAt(0);
			return function(s) {
				const bytes = [];
				for (let i = 0; i < s.length; i += 1) {
					const c = s.charCodeAt(i);
					if (c < 128) bytes.push(c);
					else {
						const b = unicodeMap[s.charAt(i)];
						if (typeof b == "number") {
							if ((b & 255) == b) bytes.push(b);
							else {
								bytes.push(b >>> 8);
								bytes.push(b & 255);
							}
						} else bytes.push(unknownChar);
					}
				}
				return bytes;
			};
		};
		const QRMode = {
			MODE_NUMBER: 1,
			MODE_ALPHA_NUM: 2,
			MODE_8BIT_BYTE: 4,
			MODE_KANJI: 8
		};
		const QRErrorCorrectionLevel = {
			L: 1,
			M: 0,
			Q: 3,
			H: 2
		};
		const QRMaskPattern = {
			PATTERN000: 0,
			PATTERN001: 1,
			PATTERN010: 2,
			PATTERN011: 3,
			PATTERN100: 4,
			PATTERN101: 5,
			PATTERN110: 6,
			PATTERN111: 7
		};
		const QRUtil = function() {
			const PATTERN_POSITION_TABLE = [
				[],
				[6, 18],
				[6, 22],
				[6, 26],
				[6, 30],
				[6, 34],
				[
					6,
					22,
					38
				],
				[
					6,
					24,
					42
				],
				[
					6,
					26,
					46
				],
				[
					6,
					28,
					50
				],
				[
					6,
					30,
					54
				],
				[
					6,
					32,
					58
				],
				[
					6,
					34,
					62
				],
				[
					6,
					26,
					46,
					66
				],
				[
					6,
					26,
					48,
					70
				],
				[
					6,
					26,
					50,
					74
				],
				[
					6,
					30,
					54,
					78
				],
				[
					6,
					30,
					56,
					82
				],
				[
					6,
					30,
					58,
					86
				],
				[
					6,
					34,
					62,
					90
				],
				[
					6,
					28,
					50,
					72,
					94
				],
				[
					6,
					26,
					50,
					74,
					98
				],
				[
					6,
					30,
					54,
					78,
					102
				],
				[
					6,
					28,
					54,
					80,
					106
				],
				[
					6,
					32,
					58,
					84,
					110
				],
				[
					6,
					30,
					58,
					86,
					114
				],
				[
					6,
					34,
					62,
					90,
					118
				],
				[
					6,
					26,
					50,
					74,
					98,
					122
				],
				[
					6,
					30,
					54,
					78,
					102,
					126
				],
				[
					6,
					26,
					52,
					78,
					104,
					130
				],
				[
					6,
					30,
					56,
					82,
					108,
					134
				],
				[
					6,
					34,
					60,
					86,
					112,
					138
				],
				[
					6,
					30,
					58,
					86,
					114,
					142
				],
				[
					6,
					34,
					62,
					90,
					118,
					146
				],
				[
					6,
					30,
					54,
					78,
					102,
					126,
					150
				],
				[
					6,
					24,
					50,
					76,
					102,
					128,
					154
				],
				[
					6,
					28,
					54,
					80,
					106,
					132,
					158
				],
				[
					6,
					32,
					58,
					84,
					110,
					136,
					162
				],
				[
					6,
					26,
					54,
					82,
					110,
					138,
					166
				],
				[
					6,
					30,
					58,
					86,
					114,
					142,
					170
				]
			];
			const G15 = 1335;
			const G18 = 7973;
			const G15_MASK = 21522;
			const _this = {};
			const getBCHDigit = function(data) {
				let digit = 0;
				while (data != 0) {
					digit += 1;
					data >>>= 1;
				}
				return digit;
			};
			_this.getBCHTypeInfo = function(data) {
				let d = data << 10;
				while (getBCHDigit(d) - getBCHDigit(G15) >= 0) d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
				return (data << 10 | d) ^ G15_MASK;
			};
			_this.getBCHTypeNumber = function(data) {
				let d = data << 12;
				while (getBCHDigit(d) - getBCHDigit(G18) >= 0) d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
				return data << 12 | d;
			};
			_this.getPatternPosition = function(typeNumber) {
				return PATTERN_POSITION_TABLE[typeNumber - 1];
			};
			_this.getMaskFunction = function(maskPattern) {
				switch (maskPattern) {
					case QRMaskPattern.PATTERN000: return function(i, j) {
						return (i + j) % 2 == 0;
					};
					case QRMaskPattern.PATTERN001: return function(i, j) {
						return i % 2 == 0;
					};
					case QRMaskPattern.PATTERN010: return function(i, j) {
						return j % 3 == 0;
					};
					case QRMaskPattern.PATTERN011: return function(i, j) {
						return (i + j) % 3 == 0;
					};
					case QRMaskPattern.PATTERN100: return function(i, j) {
						return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
					};
					case QRMaskPattern.PATTERN101: return function(i, j) {
						return i * j % 2 + i * j % 3 == 0;
					};
					case QRMaskPattern.PATTERN110: return function(i, j) {
						return (i * j % 2 + i * j % 3) % 2 == 0;
					};
					case QRMaskPattern.PATTERN111: return function(i, j) {
						return (i * j % 3 + (i + j) % 2) % 2 == 0;
					};
					default: throw "bad maskPattern:" + maskPattern;
				}
			};
			_this.getErrorCorrectPolynomial = function(errorCorrectLength) {
				let a = qrPolynomial([1], 0);
				for (let i = 0; i < errorCorrectLength; i += 1) a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
				return a;
			};
			_this.getLengthInBits = function(mode, type) {
				if (1 <= type && type < 10) switch (mode) {
					case QRMode.MODE_NUMBER: return 10;
					case QRMode.MODE_ALPHA_NUM: return 9;
					case QRMode.MODE_8BIT_BYTE: return 8;
					case QRMode.MODE_KANJI: return 8;
					default: throw "mode:" + mode;
				}
				else if (type < 27) switch (mode) {
					case QRMode.MODE_NUMBER: return 12;
					case QRMode.MODE_ALPHA_NUM: return 11;
					case QRMode.MODE_8BIT_BYTE: return 16;
					case QRMode.MODE_KANJI: return 10;
					default: throw "mode:" + mode;
				}
				else if (type < 41) switch (mode) {
					case QRMode.MODE_NUMBER: return 14;
					case QRMode.MODE_ALPHA_NUM: return 13;
					case QRMode.MODE_8BIT_BYTE: return 16;
					case QRMode.MODE_KANJI: return 12;
					default: throw "mode:" + mode;
				}
				else throw "type:" + type;
			};
			_this.getLostPoint = function(qrcode) {
				const moduleCount = qrcode.getModuleCount();
				let lostPoint = 0;
				for (let row = 0; row < moduleCount; row += 1) for (let col = 0; col < moduleCount; col += 1) {
					let sameCount = 0;
					const dark = qrcode.isDark(row, col);
					for (let r = -1; r <= 1; r += 1) {
						if (row + r < 0 || moduleCount <= row + r) continue;
						for (let c = -1; c <= 1; c += 1) {
							if (col + c < 0 || moduleCount <= col + c) continue;
							if (r == 0 && c == 0) continue;
							if (dark == qrcode.isDark(row + r, col + c)) sameCount += 1;
						}
					}
					if (sameCount > 5) lostPoint += 3 + sameCount - 5;
				}
				for (let row = 0; row < moduleCount - 1; row += 1) for (let col = 0; col < moduleCount - 1; col += 1) {
					let count = 0;
					if (qrcode.isDark(row, col)) count += 1;
					if (qrcode.isDark(row + 1, col)) count += 1;
					if (qrcode.isDark(row, col + 1)) count += 1;
					if (qrcode.isDark(row + 1, col + 1)) count += 1;
					if (count == 0 || count == 4) lostPoint += 3;
				}
				for (let row = 0; row < moduleCount; row += 1) for (let col = 0; col < moduleCount - 6; col += 1) if (qrcode.isDark(row, col) && !qrcode.isDark(row, col + 1) && qrcode.isDark(row, col + 2) && qrcode.isDark(row, col + 3) && qrcode.isDark(row, col + 4) && !qrcode.isDark(row, col + 5) && qrcode.isDark(row, col + 6)) lostPoint += 40;
				for (let col = 0; col < moduleCount; col += 1) for (let row = 0; row < moduleCount - 6; row += 1) if (qrcode.isDark(row, col) && !qrcode.isDark(row + 1, col) && qrcode.isDark(row + 2, col) && qrcode.isDark(row + 3, col) && qrcode.isDark(row + 4, col) && !qrcode.isDark(row + 5, col) && qrcode.isDark(row + 6, col)) lostPoint += 40;
				let darkCount = 0;
				for (let col = 0; col < moduleCount; col += 1) for (let row = 0; row < moduleCount; row += 1) if (qrcode.isDark(row, col)) darkCount += 1;
				const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
				lostPoint += ratio * 10;
				return lostPoint;
			};
			return _this;
		}();
		const QRMath = function() {
			const EXP_TABLE = new Array(256);
			const LOG_TABLE = new Array(256);
			for (let i = 0; i < 8; i += 1) EXP_TABLE[i] = 1 << i;
			for (let i = 8; i < 256; i += 1) EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
			for (let i = 0; i < 255; i += 1) LOG_TABLE[EXP_TABLE[i]] = i;
			const _this = {};
			_this.glog = function(n) {
				if (n < 1) throw "glog(" + n + ")";
				return LOG_TABLE[n];
			};
			_this.gexp = function(n) {
				while (n < 0) n += 255;
				while (n >= 256) n -= 255;
				return EXP_TABLE[n];
			};
			return _this;
		}();
		const qrPolynomial = function(num, shift) {
			if (typeof num.length == "undefined") throw num.length + "/" + shift;
			const _num = function() {
				let offset = 0;
				while (offset < num.length && num[offset] == 0) offset += 1;
				const _num = new Array(num.length - offset + shift);
				for (let i = 0; i < num.length - offset; i += 1) _num[i] = num[i + offset];
				return _num;
			}();
			const _this = {};
			_this.getAt = function(index) {
				return _num[index];
			};
			_this.getLength = function() {
				return _num.length;
			};
			_this.multiply = function(e) {
				const num = new Array(_this.getLength() + e.getLength() - 1);
				for (let i = 0; i < _this.getLength(); i += 1) for (let j = 0; j < e.getLength(); j += 1) num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
				return qrPolynomial(num, 0);
			};
			_this.mod = function(e) {
				if (_this.getLength() - e.getLength() < 0) return _this;
				const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
				const num = new Array(_this.getLength());
				for (let i = 0; i < _this.getLength(); i += 1) num[i] = _this.getAt(i);
				for (let i = 0; i < e.getLength(); i += 1) num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
				return qrPolynomial(num, 0).mod(e);
			};
			return _this;
		};
		const QRRSBlock = function() {
			const RS_BLOCK_TABLE = [
				[
					1,
					26,
					19
				],
				[
					1,
					26,
					16
				],
				[
					1,
					26,
					13
				],
				[
					1,
					26,
					9
				],
				[
					1,
					44,
					34
				],
				[
					1,
					44,
					28
				],
				[
					1,
					44,
					22
				],
				[
					1,
					44,
					16
				],
				[
					1,
					70,
					55
				],
				[
					1,
					70,
					44
				],
				[
					2,
					35,
					17
				],
				[
					2,
					35,
					13
				],
				[
					1,
					100,
					80
				],
				[
					2,
					50,
					32
				],
				[
					2,
					50,
					24
				],
				[
					4,
					25,
					9
				],
				[
					1,
					134,
					108
				],
				[
					2,
					67,
					43
				],
				[
					2,
					33,
					15,
					2,
					34,
					16
				],
				[
					2,
					33,
					11,
					2,
					34,
					12
				],
				[
					2,
					86,
					68
				],
				[
					4,
					43,
					27
				],
				[
					4,
					43,
					19
				],
				[
					4,
					43,
					15
				],
				[
					2,
					98,
					78
				],
				[
					4,
					49,
					31
				],
				[
					2,
					32,
					14,
					4,
					33,
					15
				],
				[
					4,
					39,
					13,
					1,
					40,
					14
				],
				[
					2,
					121,
					97
				],
				[
					2,
					60,
					38,
					2,
					61,
					39
				],
				[
					4,
					40,
					18,
					2,
					41,
					19
				],
				[
					4,
					40,
					14,
					2,
					41,
					15
				],
				[
					2,
					146,
					116
				],
				[
					3,
					58,
					36,
					2,
					59,
					37
				],
				[
					4,
					36,
					16,
					4,
					37,
					17
				],
				[
					4,
					36,
					12,
					4,
					37,
					13
				],
				[
					2,
					86,
					68,
					2,
					87,
					69
				],
				[
					4,
					69,
					43,
					1,
					70,
					44
				],
				[
					6,
					43,
					19,
					2,
					44,
					20
				],
				[
					6,
					43,
					15,
					2,
					44,
					16
				],
				[
					4,
					101,
					81
				],
				[
					1,
					80,
					50,
					4,
					81,
					51
				],
				[
					4,
					50,
					22,
					4,
					51,
					23
				],
				[
					3,
					36,
					12,
					8,
					37,
					13
				],
				[
					2,
					116,
					92,
					2,
					117,
					93
				],
				[
					6,
					58,
					36,
					2,
					59,
					37
				],
				[
					4,
					46,
					20,
					6,
					47,
					21
				],
				[
					7,
					42,
					14,
					4,
					43,
					15
				],
				[
					4,
					133,
					107
				],
				[
					8,
					59,
					37,
					1,
					60,
					38
				],
				[
					8,
					44,
					20,
					4,
					45,
					21
				],
				[
					12,
					33,
					11,
					4,
					34,
					12
				],
				[
					3,
					145,
					115,
					1,
					146,
					116
				],
				[
					4,
					64,
					40,
					5,
					65,
					41
				],
				[
					11,
					36,
					16,
					5,
					37,
					17
				],
				[
					11,
					36,
					12,
					5,
					37,
					13
				],
				[
					5,
					109,
					87,
					1,
					110,
					88
				],
				[
					5,
					65,
					41,
					5,
					66,
					42
				],
				[
					5,
					54,
					24,
					7,
					55,
					25
				],
				[
					11,
					36,
					12,
					7,
					37,
					13
				],
				[
					5,
					122,
					98,
					1,
					123,
					99
				],
				[
					7,
					73,
					45,
					3,
					74,
					46
				],
				[
					15,
					43,
					19,
					2,
					44,
					20
				],
				[
					3,
					45,
					15,
					13,
					46,
					16
				],
				[
					1,
					135,
					107,
					5,
					136,
					108
				],
				[
					10,
					74,
					46,
					1,
					75,
					47
				],
				[
					1,
					50,
					22,
					15,
					51,
					23
				],
				[
					2,
					42,
					14,
					17,
					43,
					15
				],
				[
					5,
					150,
					120,
					1,
					151,
					121
				],
				[
					9,
					69,
					43,
					4,
					70,
					44
				],
				[
					17,
					50,
					22,
					1,
					51,
					23
				],
				[
					2,
					42,
					14,
					19,
					43,
					15
				],
				[
					3,
					141,
					113,
					4,
					142,
					114
				],
				[
					3,
					70,
					44,
					11,
					71,
					45
				],
				[
					17,
					47,
					21,
					4,
					48,
					22
				],
				[
					9,
					39,
					13,
					16,
					40,
					14
				],
				[
					3,
					135,
					107,
					5,
					136,
					108
				],
				[
					3,
					67,
					41,
					13,
					68,
					42
				],
				[
					15,
					54,
					24,
					5,
					55,
					25
				],
				[
					15,
					43,
					15,
					10,
					44,
					16
				],
				[
					4,
					144,
					116,
					4,
					145,
					117
				],
				[
					17,
					68,
					42
				],
				[
					17,
					50,
					22,
					6,
					51,
					23
				],
				[
					19,
					46,
					16,
					6,
					47,
					17
				],
				[
					2,
					139,
					111,
					7,
					140,
					112
				],
				[
					17,
					74,
					46
				],
				[
					7,
					54,
					24,
					16,
					55,
					25
				],
				[
					34,
					37,
					13
				],
				[
					4,
					151,
					121,
					5,
					152,
					122
				],
				[
					4,
					75,
					47,
					14,
					76,
					48
				],
				[
					11,
					54,
					24,
					14,
					55,
					25
				],
				[
					16,
					45,
					15,
					14,
					46,
					16
				],
				[
					6,
					147,
					117,
					4,
					148,
					118
				],
				[
					6,
					73,
					45,
					14,
					74,
					46
				],
				[
					11,
					54,
					24,
					16,
					55,
					25
				],
				[
					30,
					46,
					16,
					2,
					47,
					17
				],
				[
					8,
					132,
					106,
					4,
					133,
					107
				],
				[
					8,
					75,
					47,
					13,
					76,
					48
				],
				[
					7,
					54,
					24,
					22,
					55,
					25
				],
				[
					22,
					45,
					15,
					13,
					46,
					16
				],
				[
					10,
					142,
					114,
					2,
					143,
					115
				],
				[
					19,
					74,
					46,
					4,
					75,
					47
				],
				[
					28,
					50,
					22,
					6,
					51,
					23
				],
				[
					33,
					46,
					16,
					4,
					47,
					17
				],
				[
					8,
					152,
					122,
					4,
					153,
					123
				],
				[
					22,
					73,
					45,
					3,
					74,
					46
				],
				[
					8,
					53,
					23,
					26,
					54,
					24
				],
				[
					12,
					45,
					15,
					28,
					46,
					16
				],
				[
					3,
					147,
					117,
					10,
					148,
					118
				],
				[
					3,
					73,
					45,
					23,
					74,
					46
				],
				[
					4,
					54,
					24,
					31,
					55,
					25
				],
				[
					11,
					45,
					15,
					31,
					46,
					16
				],
				[
					7,
					146,
					116,
					7,
					147,
					117
				],
				[
					21,
					73,
					45,
					7,
					74,
					46
				],
				[
					1,
					53,
					23,
					37,
					54,
					24
				],
				[
					19,
					45,
					15,
					26,
					46,
					16
				],
				[
					5,
					145,
					115,
					10,
					146,
					116
				],
				[
					19,
					75,
					47,
					10,
					76,
					48
				],
				[
					15,
					54,
					24,
					25,
					55,
					25
				],
				[
					23,
					45,
					15,
					25,
					46,
					16
				],
				[
					13,
					145,
					115,
					3,
					146,
					116
				],
				[
					2,
					74,
					46,
					29,
					75,
					47
				],
				[
					42,
					54,
					24,
					1,
					55,
					25
				],
				[
					23,
					45,
					15,
					28,
					46,
					16
				],
				[
					17,
					145,
					115
				],
				[
					10,
					74,
					46,
					23,
					75,
					47
				],
				[
					10,
					54,
					24,
					35,
					55,
					25
				],
				[
					19,
					45,
					15,
					35,
					46,
					16
				],
				[
					17,
					145,
					115,
					1,
					146,
					116
				],
				[
					14,
					74,
					46,
					21,
					75,
					47
				],
				[
					29,
					54,
					24,
					19,
					55,
					25
				],
				[
					11,
					45,
					15,
					46,
					46,
					16
				],
				[
					13,
					145,
					115,
					6,
					146,
					116
				],
				[
					14,
					74,
					46,
					23,
					75,
					47
				],
				[
					44,
					54,
					24,
					7,
					55,
					25
				],
				[
					59,
					46,
					16,
					1,
					47,
					17
				],
				[
					12,
					151,
					121,
					7,
					152,
					122
				],
				[
					12,
					75,
					47,
					26,
					76,
					48
				],
				[
					39,
					54,
					24,
					14,
					55,
					25
				],
				[
					22,
					45,
					15,
					41,
					46,
					16
				],
				[
					6,
					151,
					121,
					14,
					152,
					122
				],
				[
					6,
					75,
					47,
					34,
					76,
					48
				],
				[
					46,
					54,
					24,
					10,
					55,
					25
				],
				[
					2,
					45,
					15,
					64,
					46,
					16
				],
				[
					17,
					152,
					122,
					4,
					153,
					123
				],
				[
					29,
					74,
					46,
					14,
					75,
					47
				],
				[
					49,
					54,
					24,
					10,
					55,
					25
				],
				[
					24,
					45,
					15,
					46,
					46,
					16
				],
				[
					4,
					152,
					122,
					18,
					153,
					123
				],
				[
					13,
					74,
					46,
					32,
					75,
					47
				],
				[
					48,
					54,
					24,
					14,
					55,
					25
				],
				[
					42,
					45,
					15,
					32,
					46,
					16
				],
				[
					20,
					147,
					117,
					4,
					148,
					118
				],
				[
					40,
					75,
					47,
					7,
					76,
					48
				],
				[
					43,
					54,
					24,
					22,
					55,
					25
				],
				[
					10,
					45,
					15,
					67,
					46,
					16
				],
				[
					19,
					148,
					118,
					6,
					149,
					119
				],
				[
					18,
					75,
					47,
					31,
					76,
					48
				],
				[
					34,
					54,
					24,
					34,
					55,
					25
				],
				[
					20,
					45,
					15,
					61,
					46,
					16
				]
			];
			const qrRSBlock = function(totalCount, dataCount) {
				const _this = {};
				_this.totalCount = totalCount;
				_this.dataCount = dataCount;
				return _this;
			};
			const _this = {};
			const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
				switch (errorCorrectionLevel) {
					case QRErrorCorrectionLevel.L: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
					case QRErrorCorrectionLevel.M: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
					case QRErrorCorrectionLevel.Q: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
					case QRErrorCorrectionLevel.H: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
					default: return;
				}
			};
			_this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
				const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
				if (typeof rsBlock == "undefined") throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
				const length = rsBlock.length / 3;
				const list = [];
				for (let i = 0; i < length; i += 1) {
					const count = rsBlock[i * 3 + 0];
					const totalCount = rsBlock[i * 3 + 1];
					const dataCount = rsBlock[i * 3 + 2];
					for (let j = 0; j < count; j += 1) list.push(qrRSBlock(totalCount, dataCount));
				}
				return list;
			};
			return _this;
		}();
		const qrBitBuffer = function() {
			const _buffer = [];
			let _length = 0;
			const _this = {};
			_this.getBuffer = function() {
				return _buffer;
			};
			_this.getAt = function(index) {
				const bufIndex = Math.floor(index / 8);
				return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
			};
			_this.put = function(num, length) {
				for (let i = 0; i < length; i += 1) _this.putBit((num >>> length - i - 1 & 1) == 1);
			};
			_this.getLengthInBits = function() {
				return _length;
			};
			_this.putBit = function(bit) {
				const bufIndex = Math.floor(_length / 8);
				if (_buffer.length <= bufIndex) _buffer.push(0);
				if (bit) _buffer[bufIndex] |= 128 >>> _length % 8;
				_length += 1;
			};
			return _this;
		};
		const qrNumber = function(data) {
			const _mode = QRMode.MODE_NUMBER;
			const _data = data;
			const _this = {};
			_this.getMode = function() {
				return _mode;
			};
			_this.getLength = function(buffer) {
				return _data.length;
			};
			_this.write = function(buffer) {
				const data = _data;
				let i = 0;
				while (i + 2 < data.length) {
					buffer.put(strToNum(data.substring(i, i + 3)), 10);
					i += 3;
				}
				if (i < data.length) {
					if (data.length - i == 1) buffer.put(strToNum(data.substring(i, i + 1)), 4);
					else if (data.length - i == 2) buffer.put(strToNum(data.substring(i, i + 2)), 7);
				}
			};
			const strToNum = function(s) {
				let num = 0;
				for (let i = 0; i < s.length; i += 1) num = num * 10 + chatToNum(s.charAt(i));
				return num;
			};
			const chatToNum = function(c) {
				if ("0" <= c && c <= "9") return c.charCodeAt(0) - "0".charCodeAt(0);
				throw "illegal char :" + c;
			};
			return _this;
		};
		const qrAlphaNum = function(data) {
			const _mode = QRMode.MODE_ALPHA_NUM;
			const _data = data;
			const _this = {};
			_this.getMode = function() {
				return _mode;
			};
			_this.getLength = function(buffer) {
				return _data.length;
			};
			_this.write = function(buffer) {
				const s = _data;
				let i = 0;
				while (i + 1 < s.length) {
					buffer.put(getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)), 11);
					i += 2;
				}
				if (i < s.length) buffer.put(getCode(s.charAt(i)), 6);
			};
			const getCode = function(c) {
				if ("0" <= c && c <= "9") return c.charCodeAt(0) - "0".charCodeAt(0);
				else if ("A" <= c && c <= "Z") return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
				else switch (c) {
					case " ": return 36;
					case "$": return 37;
					case "%": return 38;
					case "*": return 39;
					case "+": return 40;
					case "-": return 41;
					case ".": return 42;
					case "/": return 43;
					case ":": return 44;
					default: throw "illegal char :" + c;
				}
			};
			return _this;
		};
		const qr8BitByte = function(data) {
			const _mode = QRMode.MODE_8BIT_BYTE;
			const _bytes = qrcode.stringToBytes(data);
			const _this = {};
			_this.getMode = function() {
				return _mode;
			};
			_this.getLength = function(buffer) {
				return _bytes.length;
			};
			_this.write = function(buffer) {
				for (let i = 0; i < _bytes.length; i += 1) buffer.put(_bytes[i], 8);
			};
			return _this;
		};
		const qrKanji = function(data) {
			const _mode = QRMode.MODE_KANJI;
			const stringToBytes = qrcode.stringToBytes;
			(function(c, code) {
				const test = stringToBytes(c);
				if (test.length != 2 || (test[0] << 8 | test[1]) != code) throw "sjis not supported.";
			})("友", 38726);
			const _bytes = stringToBytes(data);
			const _this = {};
			_this.getMode = function() {
				return _mode;
			};
			_this.getLength = function(buffer) {
				return ~~(_bytes.length / 2);
			};
			_this.write = function(buffer) {
				const data = _bytes;
				let i = 0;
				while (i + 1 < data.length) {
					let c = (255 & data[i]) << 8 | 255 & data[i + 1];
					if (33088 <= c && c <= 40956) c -= 33088;
					else if (57408 <= c && c <= 60351) c -= 49472;
					else throw "illegal char at " + (i + 1) + "/" + c;
					c = (c >>> 8 & 255) * 192 + (c & 255);
					buffer.put(c, 13);
					i += 2;
				}
				if (i < data.length) throw "illegal char at " + (i + 1);
			};
			return _this;
		};
		const byteArrayOutputStream = function() {
			const _bytes = [];
			const _this = {};
			_this.writeByte = function(b) {
				_bytes.push(b & 255);
			};
			_this.writeShort = function(i) {
				_this.writeByte(i);
				_this.writeByte(i >>> 8);
			};
			_this.writeBytes = function(b, off, len) {
				off = off || 0;
				len = len || b.length;
				for (let i = 0; i < len; i += 1) _this.writeByte(b[i + off]);
			};
			_this.writeString = function(s) {
				for (let i = 0; i < s.length; i += 1) _this.writeByte(s.charCodeAt(i));
			};
			_this.toByteArray = function() {
				return _bytes;
			};
			_this.toString = function() {
				let s = "";
				s += "[";
				for (let i = 0; i < _bytes.length; i += 1) {
					if (i > 0) s += ",";
					s += _bytes[i];
				}
				s += "]";
				return s;
			};
			return _this;
		};
		const base64EncodeOutputStream = function() {
			let _buffer = 0;
			let _buflen = 0;
			let _length = 0;
			let _base64 = "";
			const _this = {};
			const writeEncoded = function(b) {
				_base64 += String.fromCharCode(encode(b & 63));
			};
			const encode = function(n) {
				if (n < 0) throw "n:" + n;
				else if (n < 26) return 65 + n;
				else if (n < 52) return 97 + (n - 26);
				else if (n < 62) return 48 + (n - 52);
				else if (n == 62) return 43;
				else if (n == 63) return 47;
				else throw "n:" + n;
			};
			_this.writeByte = function(n) {
				_buffer = _buffer << 8 | n & 255;
				_buflen += 8;
				_length += 1;
				while (_buflen >= 6) {
					writeEncoded(_buffer >>> _buflen - 6);
					_buflen -= 6;
				}
			};
			_this.flush = function() {
				if (_buflen > 0) {
					writeEncoded(_buffer << 6 - _buflen);
					_buffer = 0;
					_buflen = 0;
				}
				if (_length % 3 != 0) {
					const padlen = 3 - _length % 3;
					for (let i = 0; i < padlen; i += 1) _base64 += "=";
				}
			};
			_this.toString = function() {
				return _base64;
			};
			return _this;
		};
		const base64DecodeInputStream = function(str) {
			const _str = str;
			let _pos = 0;
			let _buffer = 0;
			let _buflen = 0;
			const _this = {};
			_this.read = function() {
				while (_buflen < 8) {
					if (_pos >= _str.length) {
						if (_buflen == 0) return -1;
						throw "unexpected end of file./" + _buflen;
					}
					const c = _str.charAt(_pos);
					_pos += 1;
					if (c == "=") {
						_buflen = 0;
						return -1;
					} else if (c.match(/^\s$/)) continue;
					_buffer = _buffer << 6 | decode(c.charCodeAt(0));
					_buflen += 6;
				}
				const n = _buffer >>> _buflen - 8 & 255;
				_buflen -= 8;
				return n;
			};
			const decode = function(c) {
				if (65 <= c && c <= 90) return c - 65;
				else if (97 <= c && c <= 122) return c - 97 + 26;
				else if (48 <= c && c <= 57) return c - 48 + 52;
				else if (c == 43) return 62;
				else if (c == 47) return 63;
				else throw "c:" + c;
			};
			return _this;
		};
		const gifImage = function(width, height) {
			const _width = width;
			const _height = height;
			const _data = new Array(width * height);
			const _this = {};
			_this.setPixel = function(x, y, pixel) {
				_data[y * _width + x] = pixel;
			};
			_this.write = function(out) {
				out.writeString("GIF87a");
				out.writeShort(_width);
				out.writeShort(_height);
				out.writeByte(128);
				out.writeByte(0);
				out.writeByte(0);
				out.writeByte(0);
				out.writeByte(0);
				out.writeByte(0);
				out.writeByte(255);
				out.writeByte(255);
				out.writeByte(255);
				out.writeString(",");
				out.writeShort(0);
				out.writeShort(0);
				out.writeShort(_width);
				out.writeShort(_height);
				out.writeByte(0);
				const lzwMinCodeSize = 2;
				const raster = getLZWRaster(lzwMinCodeSize);
				out.writeByte(lzwMinCodeSize);
				let offset = 0;
				while (raster.length - offset > 255) {
					out.writeByte(255);
					out.writeBytes(raster, offset, 255);
					offset += 255;
				}
				out.writeByte(raster.length - offset);
				out.writeBytes(raster, offset, raster.length - offset);
				out.writeByte(0);
				out.writeString(";");
			};
			const bitOutputStream = function(out) {
				const _out = out;
				let _bitLength = 0;
				let _bitBuffer = 0;
				const _this = {};
				_this.write = function(data, length) {
					if (data >>> length != 0) throw "length over";
					while (_bitLength + length >= 8) {
						_out.writeByte(255 & (data << _bitLength | _bitBuffer));
						length -= 8 - _bitLength;
						data >>>= 8 - _bitLength;
						_bitBuffer = 0;
						_bitLength = 0;
					}
					_bitBuffer = data << _bitLength | _bitBuffer;
					_bitLength = _bitLength + length;
				};
				_this.flush = function() {
					if (_bitLength > 0) _out.writeByte(_bitBuffer);
				};
				return _this;
			};
			const getLZWRaster = function(lzwMinCodeSize) {
				const clearCode = 1 << lzwMinCodeSize;
				const endCode = (1 << lzwMinCodeSize) + 1;
				let bitLength = lzwMinCodeSize + 1;
				const table = lzwTable();
				for (let i = 0; i < clearCode; i += 1) table.add(String.fromCharCode(i));
				table.add(String.fromCharCode(clearCode));
				table.add(String.fromCharCode(endCode));
				const byteOut = byteArrayOutputStream();
				const bitOut = bitOutputStream(byteOut);
				bitOut.write(clearCode, bitLength);
				let dataIndex = 0;
				let s = String.fromCharCode(_data[dataIndex]);
				dataIndex += 1;
				while (dataIndex < _data.length) {
					const c = String.fromCharCode(_data[dataIndex]);
					dataIndex += 1;
					if (table.contains(s + c)) s = s + c;
					else {
						bitOut.write(table.indexOf(s), bitLength);
						if (table.size() < 4095) {
							if (table.size() == 1 << bitLength) bitLength += 1;
							table.add(s + c);
						}
						s = c;
					}
				}
				bitOut.write(table.indexOf(s), bitLength);
				bitOut.write(endCode, bitLength);
				bitOut.flush();
				return byteOut.toByteArray();
			};
			const lzwTable = function() {
				const _map = {};
				let _size = 0;
				const _this = {};
				_this.add = function(key) {
					if (_this.contains(key)) throw "dup key:" + key;
					_map[key] = _size;
					_size += 1;
				};
				_this.size = function() {
					return _size;
				};
				_this.indexOf = function(key) {
					return _map[key];
				};
				_this.contains = function(key) {
					return typeof _map[key] != "undefined";
				};
				return _this;
			};
			return _this;
		};
		const createDataURL = function(width, height, getPixel) {
			const gif = gifImage(width, height);
			for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) gif.setPixel(x, y, getPixel(x, y));
			const b = byteArrayOutputStream();
			gif.write(b);
			const base64 = base64EncodeOutputStream();
			const bytes = b.toByteArray();
			for (let i = 0; i < bytes.length; i += 1) base64.writeByte(bytes[i]);
			base64.flush();
			return "data:image/gif;base64," + base64;
		};
		qrcode.stringToBytes;
		// src/client/labels.ts
		/**
		* Barcode (Code 128-B) and QR generation plus label printing.
		* Scanner-readable images need a fixed black-on-white palette; these literal colors are the
		* documented exception to the theme-token rule and live only in the generated SVG / print document.
		*/
		const CODE128_PATTERNS = [
			"212222",
			"222122",
			"222221",
			"121223",
			"121322",
			"131222",
			"122213",
			"122312",
			"132212",
			"221213",
			"221312",
			"231212",
			"112232",
			"122132",
			"122231",
			"113222",
			"123122",
			"123221",
			"223211",
			"221132",
			"221231",
			"213212",
			"223112",
			"312131",
			"311222",
			"321122",
			"321221",
			"312212",
			"322112",
			"322211",
			"212123",
			"212321",
			"232121",
			"111323",
			"131123",
			"131321",
			"112313",
			"132113",
			"132311",
			"211313",
			"231113",
			"231311",
			"112133",
			"112331",
			"132131",
			"113123",
			"113321",
			"133121",
			"313121",
			"211331",
			"231131",
			"213113",
			"213311",
			"213131",
			"311123",
			"311321",
			"331121",
			"312113",
			"312311",
			"332111",
			"314111",
			"221411",
			"431111",
			"111224",
			"111422",
			"121124",
			"121421",
			"141122",
			"141221",
			"112214",
			"112412",
			"122114",
			"122411",
			"142112",
			"142211",
			"241211",
			"221114",
			"413111",
			"241112",
			"134111",
			"111242",
			"121142",
			"121241",
			"114212",
			"124112",
			"124211",
			"411212",
			"421112",
			"421211",
			"212141",
			"214121",
			"412121",
			"111143",
			"111341",
			"131141",
			"114113",
			"114311",
			"411113",
			"411311",
			"113141",
			"114131",
			"311141",
			"411131",
			"211412",
			"211214",
			"211232"
		];
		const CODE128_STOP = "2331112";
		const START_B = 104;
		/** Code 128-B symbol values for a text (characters outside printable ASCII become "?"), including start, checksum and stop. */
		function code128Values(text) {
			const values = [...text].map((ch) => {
				const code = ch.charCodeAt(0);
				return code >= 32 && code <= 126 ? code - 32 : "?".charCodeAt(0) - 32;
			});
			const checksum = values.reduce((sum, v, i) => sum + v * (i + 1), START_B) % 103;
			return [
				START_B,
				...values,
				checksum
			];
		}
		/** Bar/space widths (modules) of the full symbol, starting with a bar. */
		function code128Widths(text) {
			const widths = [];
			for (const v of code128Values(text)) for (const w of CODE128_PATTERNS[v] ?? "") widths.push(Number(w));
			for (const w of CODE128_STOP) widths.push(Number(w));
			return widths;
		}
		const WHITE = "#ffffff";
		const BLACK = "#000000";
		function barcodeSvg(text, height = 36) {
			const quiet = 10;
			const widths = code128Widths(text);
			const total = widths.reduce((a, b) => a + b, 0);
			let x = quiet;
			let bars = "";
			widths.forEach((w, i) => {
				if (i % 2 === 0) bars += `M${String(x)} 0h${String(w)}v${String(height)}h-${String(w)}z`;
				x += w;
			});
			const width = total + 20;
			return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}" role="img" aria-label="${escapeHtml(text)}" preserveAspectRatio="xMidYMid meet"><rect width="${String(width)}" height="${String(height)}" fill="${WHITE}"/><path d="${bars}" fill="${BLACK}"/></svg>`;
		}
		function qrSvg(text) {
			const qr = qrcode(0, "M");
			qr.addData(text, "Byte");
			qr.make();
			const n = qr.getModuleCount();
			const quiet = 3;
			let path = "";
			for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${String(c + quiet)} ${String(r + quiet)}h1v1h-1z`;
			const size = n + 6;
			return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(size)} ${String(size)}" role="img" aria-label="${escapeHtml(text)}" shape-rendering="crispEdges"><rect width="${String(size)}" height="${String(size)}" fill="${WHITE}"/><path d="${path}" fill="${BLACK}"/></svg>`;
		}
		function escapeHtml(s) {
			return s.replace(/[&<>"']/g, (ch) => ({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				"\"": "&quot;",
				"'": "&#39;"
			})[ch] ?? ch);
		}
		function labelHtml(spec) {
			return `<div class="label"><div class="top"><div class="qr">${qrSvg(spec.code)}</div><div class="text"><b>${escapeHtml(spec.title)}</b>${spec.subtitle === void 0 ? "" : `<span>${escapeHtml(spec.subtitle)}</span>`}<code>${escapeHtml(spec.code)}</code></div></div><div class="bar">${barcodeSvg(spec.code)}</div></div>`;
		}
		const PRINT_CSS = `
@page { margin: 8mm; }
body { margin: 0; font-family: sans-serif; color: ${BLACK}; background: ${WHITE}; }
.sheet { display: flex; flex-wrap: wrap; gap: 4mm; }
.label { width: 62mm; padding: 2.5mm; border: 0.3mm solid ${BLACK}; box-sizing: border-box; break-inside: avoid; }
.top { display: flex; gap: 2.5mm; align-items: center; }
.qr { width: 20mm; height: 20mm; flex: none; }
.qr svg, .bar svg { display: block; width: 100%; height: 100%; }
.text { display: flex; flex-direction: column; gap: 0.6mm; min-width: 0; font-size: 8.5pt; line-height: 1.25; }
.text b { font-size: 9.5pt; overflow-wrap: anywhere; }
.text code { font-family: monospace; font-size: 7.5pt; overflow-wrap: anywhere; }
.bar { height: 9mm; margin-top: 1.5mm; }
`;
		/** Full HTML document for printing labels (self-contained, no app styles). */
		function labelDocument(specs) {
			return `<!doctype html><html><head><meta charset="utf-8"><title>Labels</title><style>${PRINT_CSS}</style></head><body><div class="sheet">${specs.map(labelHtml).join("")}</div></body></html>`;
		}
		/** Print labels through a hidden iframe so the app UI and its theme never reach the paper. */
		function printLabels(specs) {
			const frame = document.createElement("iframe");
			frame.setAttribute("aria-hidden", "true");
			frame.tabIndex = -1;
			frame.style.position = "fixed";
			frame.style.width = "0";
			frame.style.height = "0";
			frame.style.border = "0";
			frame.srcdoc = labelDocument(specs);
			frame.onload = () => {
				const win = frame.contentWindow;
				if (win === null) return;
				win.focus();
				win.print();
				setTimeout(() => {
					frame.remove();
				}, 6e4);
			};
			document.body.appendChild(frame);
		}
		// src/client/layout.ts
		/** Where the panel is mounted: the right-sidebar pane, or the main-column page with a heading and a detail column. */
		const LayoutContext = (0, react.createContext)({
			page: false,
			actionHost: null,
			detailHost: null,
			setDetailOpen: () => void 0
		});
		/** False for views kept mounted behind another tab, so they contribute nothing to the shared page chrome. */
		const ActiveContext = (0, react.createContext)(true);
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/type-icons.module.css.mjs
		const css$5 = ".lab_5IOiTq_palette{flex-wrap:wrap;gap:6px;min-width:0;margin:4px 0 8px;display:flex}.lab_5IOiTq_cell{border-radius:var(--dsw-radius-md);width:68px;color:var(--dsw-alias-label-secondary);background:0 0;border:1px solid #0000;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 6px;display:flex;position:relative}.lab_5IOiTq_cellButton{font:inherit;cursor:pointer}@media (hover:hover){.lab_5IOiTq_cellButton:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.lab_5IOiTq_cellChosen{border-color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.lab_5IOiTq_glyph{justify-content:center;align-items:center;height:22px;display:flex}.lab_5IOiTq_caption{text-overflow:ellipsis;white-space:nowrap;max-width:100%;font-size:11px;line-height:14px;overflow:hidden}.lab_5IOiTq_mark{color:var(--dsw-alias-state-business-primary);display:flex;position:absolute;top:3px;right:3px}";
		const tagId$5 = "@transo/transo-lab-materials/type-icons.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$5) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId$5;
			tag.textContent = css$5;
			document.head.appendChild(tag);
		}
		var type_icons_module_css_default = {
			"caption": "lab_5IOiTq_caption",
			"cell": "lab_5IOiTq_cell",
			"cellButton": "lab_5IOiTq_cellButton",
			"cellChosen": "lab_5IOiTq_cellChosen",
			"glyph": "lab_5IOiTq_glyph",
			"mark": "lab_5IOiTq_mark",
			"palette": "lab_5IOiTq_palette"
		};
		// src/client/type-icons.tsx
		const BODY = {
			vial: "<path d=\"M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2\" /> <path d=\"M8.5 2h7\" /> <path d=\"M14.5 16h-5\" />",
			droplet: "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\" />",
			droplets: "<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05\" /> <path d=\"M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\" />",
			microscope: "<path d=\"M6 18h8\" /> <path d=\"M3 22h18\" /> <path d=\"M14 22a7 7 0 1 0 0-14h-1\" /> <path d=\"M9 14h2\" /> <path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\" /> <path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\" />",
			cell: "<path d=\"m11 2 .925 1.848\" /> <path d=\"M13 15h.01\" /> <path d=\"m16 21-1-2.472\" /> <path d=\"m19 2-1 1.804\" /> <path d=\"m2 19 2.746-1.373\" /> <path d=\"m22 16-2.474-2.13\" /> <path d=\"m22 5-1.804 1\" /> <path d=\"m3 10 2 2\" /> <path d=\"M9 16h.01\" /> <path d=\"M9 20v2\" /> <path d=\"M9.33 7.035c-.51 1.478-1.786 2.93-3.09 3.794A5 5 0 0 0 9 20a12.1 12.1 0 0 0 11.902-9.916A6 6 0 0 0 9.33 7.035\" /> <circle cx=\"15\" cy=\"9\" r=\"2\" />",
			dna: "<path d=\"m10 16 1.5 1.5\" /> <path d=\"m14 8-1.5-1.5\" /> <path d=\"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993\" /> <path d=\"m16.5 10.5 1 1\" /> <path d=\"m17 6-2.891-2.891\" /> <path d=\"M2 15c6.667-6 13.333 0 20-6\" /> <path d=\"m20 9 .891.891\" /> <path d=\"M3.109 14.109 4 15\" /> <path d=\"m6.5 12.5 1 1\" /> <path d=\"m7 18 2.891 2.891\" /> <path d=\"M9 22c1.798-1.998 2.518-3.995 2.807-5.993\" />",
			pipette: "<path d=\"m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12\" /> <path d=\"m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z\" /> <path d=\"m2 22 .414-.414\" />",
			molecule: "<circle cx=\"12\" cy=\"12\" r=\"1\" /> <path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5\" /> <path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5\" />",
			flask: "<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\" /> <path d=\"M6.453 15h11.094\" /> <path d=\"M8.5 2h7\" />",
			beaker: "<path d=\"M4.5 3h15\" /> <path d=\"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3\" /> <path d=\"M6 14h12\" />",
			rack: "<path d=\"M9 2v17.5A2.5 2.5 0 0 1 6.5 22 2.5 2.5 0 0 1 4 19.5V2\" /> <path d=\"M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5V2\" /> <path d=\"M3 2h7\" /> <path d=\"M14 2h7\" /> <path d=\"M9 16H4\" /> <path d=\"M20 16h-5\" />",
			syringe: "<path d=\"m18 2 4 4\" /> <path d=\"m17 7 3-3\" /> <path d=\"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5\" /> <path d=\"m9 11 4 4\" /> <path d=\"m5 19-3 3\" /> <path d=\"m14 4 6 6\" />",
			virus: "<path d=\"M12 14.991h.01\" /> <path d=\"M12 22v-3\" /> <path d=\"M12 2v3\" /> <path d=\"M13 22h-2\" /> <path d=\"M13 2h-2\" /> <path d=\"M13.99 10H14\" /> <path d=\"m16.5 19.794-1-1.733\" /> <path d=\"m16.5 4.205-1 1.732\" /> <path d=\"m19.794 16.5-1.732-1\" /> <path d=\"m19.794 7.5-1.732 1\" /> <path d=\"M2 12h3\" /> <path d=\"M2 13v-2\" /> <path d=\"M22 12h-3\" /> <path d=\"M22 13v-2\" /> <path d=\"m4.206 16.5 1.732-1\" /> <path d=\"m4.206 7.5 1.732 1\" /> <path d=\"m7.5 19.794 1-1.733\" /> <path d=\"m7.5 4.205 1 1.732\" /> <path d=\"M9 12h.01\" /> <circle cx=\"12\" cy=\"12\" r=\"7\" />",
			brain: "<path d=\"M12 18V5\" /> <path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\" /> <path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\" /> <path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\" /> <path d=\"M18 18a4 4 0 0 0 2-7.465\" /> <path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\" /> <path d=\"M6 18a4 4 0 0 1-2-7.465\" /> <path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\" />",
			biohazard: "<circle cx=\"12\" cy=\"11.9\" r=\"2\" /> <path d=\"M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6\" /> <path d=\"m8.9 10.1 1.4.8\" /> <path d=\"M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5\" /> <path d=\"m15.1 10.1-1.4.8\" /> <path d=\"M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2\" /> <path d=\"M12 13.9v1.6\" /> <path d=\"M13.5 5.4q-1.5-.3-3 0\" /> <path d=\"M17 16.4c.7-.7 1.2-1.6 1.5-2.5\" /> <path d=\"M5.5 13.9c.3.9.8 1.8 1.5 2.5\" />",
			pill: "<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\" /> <path d=\"m8.5 8.5 7 7\" />",
			ring: "<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\" /> <path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" /> <circle cx=\"19\" cy=\"5\" r=\"2\" /> <circle cx=\"5\" cy=\"19\" r=\"2\" />",
			thermometer: "<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0\" />"
		};
		/** Draw a type's icon. A saved name from the previous icon set is ignored and the category's own glyph is used. */
		function sampleTypeIcon(iconKey, typeKey = "", size = 16) {
			const name = isSampleTypeIcon(iconKey) ? iconKey : defaultTypeIcon(typeKey);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 2,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				dangerouslySetInnerHTML: { __html: BODY[name] }
			});
		}
		/** The whole icon set as a single-choice picker; the chosen cell is marked. */
		function IconPalette({ value, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: type_icons_module_css_default.palette,
				role: "radiogroup",
				"aria-label": L("样品类型图标", "Sample type icons"),
				children: SAMPLE_TYPE_ICONS.map((key) => {
					const chosen = value === key;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "radio",
						"aria-checked": chosen,
						className: chosen ? `${type_icons_module_css_default.cell} ${type_icons_module_css_default.cellButton} ${type_icons_module_css_default.cellChosen}` : `${type_icons_module_css_default.cell} ${type_icons_module_css_default.cellButton}`,
						onClick: () => {
							onChange(key);
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: type_icons_module_css_default.glyph,
								children: sampleTypeIcon(key, key, 22)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: type_icons_module_css_default.caption,
								children: typeIconLabel(key)
							}),
							chosen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: type_icons_module_css_default.mark,
								children: icon(ICON.check, 12)
							})
						]
					}, key);
				})
			});
		}
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/ui.module.css.mjs
		const css$4 = ".lab_9a0Tua_view{flex-direction:column;gap:16px;min-width:0;display:flex}.lab_9a0Tua_toolbar{flex-wrap:wrap;align-items:center;gap:8px;min-width:0;display:flex}.lab_9a0Tua_grow{flex:160px;min-width:0}.lab_9a0Tua_chips{flex-wrap:wrap;gap:6px;min-width:0;display:flex}.lab_9a0Tua_section{flex-direction:column;gap:8px;min-width:0;display:flex}.lab_9a0Tua_sectionHead{min-width:0;color:var(--dsw-alias-label-primary);justify-content:space-between;align-items:center;gap:8px;font-weight:500;display:flex}.lab_9a0Tua_sectionTitle{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.lab_9a0Tua_list{flex-direction:column;gap:2px;min-width:0;display:flex}.lab_9a0Tua_row{border-radius:var(--dsw-radius-lg);min-width:0;color:inherit;text-align:start;background:0 0;border:none;align-items:center;gap:12px;padding:8px;display:flex}.lab_9a0Tua_rowButton{cursor:pointer}@media (hover:hover){.lab_9a0Tua_rowButton:hover{background:var(--dsw-alias-interactive-bg-hover)}}.lab_9a0Tua_rowGlyph{color:var(--dsw-alias-label-tertiary);flex:none;align-items:center;display:flex}.lab_9a0Tua_rowMain{flex-direction:row;flex:auto;align-items:baseline;gap:8px;min-width:0;display:flex}.lab_9a0Tua_rowTitle{text-overflow:ellipsis;white-space:nowrap;flex:0 160px;font-weight:500;line-height:23px;overflow:hidden}.lab_9a0Tua_metaInline{color:var(--dsw-alias-label-tertiary);white-space:nowrap;font-size:13px}.lab_9a0Tua_rowTitleOnly{flex-basis:100%}.lab_9a0Tua_rowMeta{min-width:0;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;flex:1 1 0;font-size:13px;line-height:21px;overflow:hidden}.lab_9a0Tua_rowEnd{color:var(--dsw-alias-label-tertiary);flex:none;align-items:center;gap:8px;font-size:13px;display:flex}.lab_9a0Tua_rowWrap{flex-wrap:wrap}.lab_9a0Tua_filters,.lab_9a0Tua_filterTabs{flex-wrap:wrap;align-items:center;gap:8px 12px;display:flex}.lab_9a0Tua_filterTab{height:28px;color:var(--dsw-alias-label-tertiary);font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:14px;flex:none;align-items:center;padding:0 10px;line-height:22px;display:inline-flex}@media (hover:hover){.lab_9a0Tua_filterTab:hover{background:var(--dsw-alias-interactive-bg-hover)}}.lab_9a0Tua_filterTabActive{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.lab_9a0Tua_filterDivider{border-left:.5px solid var(--dsw-alias-border-l3);width:0;height:16px}.lab_9a0Tua_searchRow{align-items:center;gap:8px;min-width:0;display:flex}.lab_9a0Tua_catalogMore{flex:none;width:36px;height:36px;padding:0}.lab_9a0Tua_searchField{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3);min-width:0;height:36px;color:var(--dsw-alias-label-tertiary);border-radius:12px;flex:1;align-items:center;margin:0;padding:0 10px;transition:border-color .15s;display:flex}@media (hover:hover){.lab_9a0Tua_searchField:hover{border-color:var(--dsw-alias-border-l2)}}.lab_9a0Tua_searchField:focus-within{border-color:var(--dsw-alias-state-business-primary)}.lab_9a0Tua_searchField>:first-child{background:0 0;border:0;border-radius:0;flex:1;min-width:0;height:100%;padding:0}.lab_9a0Tua_searchField>:first-child:focus-within{border-color:#0000}.lab_9a0Tua_searchField input::placeholder{color:var(--dsw-alias-label-caption)}.lab_9a0Tua_searchField input:focus-visible{outline:none}.lab_9a0Tua_searchField input::-webkit-search-cancel-button{display:none}.lab_9a0Tua_searchClear{width:28px;height:28px;color:var(--dsw-alias-label-tertiary);flex:none;margin-right:-6px;padding:0}.lab_9a0Tua_headerAction{border-radius:16px;height:32px;padding:0 12px;font-size:13px;line-height:20px}.lab_9a0Tua_paneAction{justify-content:flex-end;display:flex}.lab_9a0Tua_detail{--detail-gutter:24px;flex-direction:column;flex:auto;min-width:0;height:100%;min-height:0;display:flex}.lab_9a0Tua_detailBar{height:44px;min-height:44px;padding:0 calc(var(--detail-gutter) - 8px) 0 var(--detail-gutter);border-bottom:.5px solid var(--dsw-alias-border-l3);flex-shrink:0;justify-content:flex-end;align-items:center;display:flex}.lab_9a0Tua_detailIconButton{width:28px;height:28px;color:var(--dsw-alias-label-tertiary);flex:none;padding:0}.lab_9a0Tua_detailScroll{min-height:0;padding:24px var(--detail-gutter) 28px;scrollbar-gutter:stable;flex-direction:column;flex:1;gap:20px;display:flex;overflow:auto}.lab_9a0Tua_detailHeader{flex-direction:column;gap:4px;min-width:0;display:flex}.lab_9a0Tua_detailTitle{overflow-wrap:anywhere;margin:0;font-size:20px;font-weight:500;line-height:28px}.lab_9a0Tua_detailDescription{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}.lab_9a0Tua_actions{flex-wrap:wrap;gap:6px;min-width:0;display:flex}.lab_9a0Tua_form{flex-direction:column;gap:12px;min-width:0;display:flex}.lab_9a0Tua_formGrid{grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;display:grid}.lab_9a0Tua_field{flex-direction:column;gap:4px;min-width:0;display:flex}.lab_9a0Tua_fieldWide{grid-column:1/-1}.lab_9a0Tua_fieldLabel{color:var(--dsw-alias-label-secondary);font:var(--dsw-font-xxs-12)}.lab_9a0Tua_required{color:var(--dsw-alias-state-error-primary)}.lab_9a0Tua_hint{color:var(--dsw-alias-label-tertiary);font:var(--dsw-font-xxs-12)}.lab_9a0Tua_notice{border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);min-width:0;color:var(--dsw-alias-label-secondary);font:var(--dsw-font-xs-13);align-items:flex-start;gap:8px;padding:8px 12px;display:flex}.lab_9a0Tua_noticeText{overflow-wrap:anywhere;flex:auto;min-width:0}.lab_9a0Tua_center{color:var(--dsw-alias-label-tertiary);font:var(--dsw-font-xs-13);justify-content:center;align-items:center;padding:24px 0;display:flex}.lab_9a0Tua_kv{font:var(--dsw-font-xs-13);grid-template-columns:minmax(72px,max-content) minmax(0,1fr);gap:4px 12px;display:grid}.lab_9a0Tua_kvPair{display:contents}.lab_9a0Tua_kvKey{color:var(--dsw-alias-label-tertiary)}.lab_9a0Tua_kvValue{overflow-wrap:anywhere;min-width:0}.lab_9a0Tua_timelineItem{border-bottom:.5px solid var(--dsw-alias-border-l2);font:var(--dsw-font-xs-13);flex-direction:column;gap:2px;padding:6px 0;display:flex}.lab_9a0Tua_timelineHead{flex-wrap:wrap;align-items:baseline;gap:4px 8px;display:flex}.lab_9a0Tua_timelineTime{color:var(--dsw-alias-label-tertiary);font:var(--dsw-font-xxs-12)}.lab_9a0Tua_timelineNote{color:var(--dsw-alias-label-tertiary);font:var(--dsw-font-xxs-12);overflow-wrap:anywhere}.lab_9a0Tua_modalBody{flex-direction:column;gap:16px;min-width:0;display:flex}.lab_9a0Tua_mono{overflow-wrap:anywhere}.lab_9a0Tua_indent{padding-inline-start:16px}.lab_9a0Tua_labelPreview{flex-wrap:wrap;align-items:center;gap:12px;display:flex}.lab_9a0Tua_qrBox{flex:none;width:112px;height:112px}.lab_9a0Tua_barBox{width:min(100%,280px);height:56px}.lab_9a0Tua_qrBox svg,.lab_9a0Tua_barBox svg{width:100%;height:100%;display:block}.lab_9a0Tua_checkCell{flex:none}.lab_9a0Tua_checkOnly{gap:0;position:relative}.lab_9a0Tua_checkOnly span{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}.lab_9a0Tua_steps{color:var(--dsw-alias-label-tertiary);font:var(--dsw-font-xxs-12);flex-wrap:wrap;gap:6px 12px;display:flex}.lab_9a0Tua_step{align-items:center;gap:4px;display:inline-flex}.lab_9a0Tua_stepActive{color:var(--dsw-alias-label-primary)}@container (width<=480px){.lab_9a0Tua_filterDivider{display:none}}@container (width<=340px){.lab_9a0Tua_row{flex-wrap:wrap}.lab_9a0Tua_rowEnd{flex-wrap:wrap;flex-basis:100%}}";
		const tagId$4 = "@transo/transo-lab-materials/ui.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$4) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId$4;
			tag.textContent = css$4;
			document.head.appendChild(tag);
		}
		var ui_module_css_default = {
			"actions": "lab_9a0Tua_actions",
			"barBox": "lab_9a0Tua_barBox",
			"catalogMore": "lab_9a0Tua_catalogMore",
			"center": "lab_9a0Tua_center",
			"checkCell": "lab_9a0Tua_checkCell",
			"checkOnly": "lab_9a0Tua_checkOnly",
			"chips": "lab_9a0Tua_chips",
			"detail": "lab_9a0Tua_detail",
			"detailBar": "lab_9a0Tua_detailBar",
			"detailDescription": "lab_9a0Tua_detailDescription",
			"detailHeader": "lab_9a0Tua_detailHeader",
			"detailIconButton": "lab_9a0Tua_detailIconButton",
			"detailScroll": "lab_9a0Tua_detailScroll",
			"detailTitle": "lab_9a0Tua_detailTitle",
			"field": "lab_9a0Tua_field",
			"fieldLabel": "lab_9a0Tua_fieldLabel",
			"fieldWide": "lab_9a0Tua_fieldWide",
			"filterDivider": "lab_9a0Tua_filterDivider",
			"filterTab": "lab_9a0Tua_filterTab",
			"filterTabActive": "lab_9a0Tua_filterTabActive",
			"filterTabs": "lab_9a0Tua_filterTabs",
			"filters": "lab_9a0Tua_filters",
			"form": "lab_9a0Tua_form",
			"formGrid": "lab_9a0Tua_formGrid",
			"grow": "lab_9a0Tua_grow",
			"headerAction": "lab_9a0Tua_headerAction",
			"hint": "lab_9a0Tua_hint",
			"indent": "lab_9a0Tua_indent",
			"kv": "lab_9a0Tua_kv",
			"kvKey": "lab_9a0Tua_kvKey",
			"kvPair": "lab_9a0Tua_kvPair",
			"kvValue": "lab_9a0Tua_kvValue",
			"labelPreview": "lab_9a0Tua_labelPreview",
			"list": "lab_9a0Tua_list",
			"metaInline": "lab_9a0Tua_metaInline",
			"modalBody": "lab_9a0Tua_modalBody",
			"mono": "lab_9a0Tua_mono",
			"notice": "lab_9a0Tua_notice",
			"noticeText": "lab_9a0Tua_noticeText",
			"paneAction": "lab_9a0Tua_paneAction",
			"qrBox": "lab_9a0Tua_qrBox",
			"required": "lab_9a0Tua_required",
			"row": "lab_9a0Tua_row",
			"rowButton": "lab_9a0Tua_rowButton",
			"rowEnd": "lab_9a0Tua_rowEnd",
			"rowGlyph": "lab_9a0Tua_rowGlyph",
			"rowMain": "lab_9a0Tua_rowMain",
			"rowMeta": "lab_9a0Tua_rowMeta",
			"rowTitle": "lab_9a0Tua_rowTitle",
			"rowTitleOnly": "lab_9a0Tua_rowTitleOnly",
			"rowWrap": "lab_9a0Tua_rowWrap",
			"searchClear": "lab_9a0Tua_searchClear",
			"searchField": "lab_9a0Tua_searchField",
			"searchRow": "lab_9a0Tua_searchRow",
			"section": "lab_9a0Tua_section",
			"sectionHead": "lab_9a0Tua_sectionHead",
			"sectionTitle": "lab_9a0Tua_sectionTitle",
			"step": "lab_9a0Tua_step",
			"stepActive": "lab_9a0Tua_stepActive",
			"steps": "lab_9a0Tua_steps",
			"timelineHead": "lab_9a0Tua_timelineHead",
			"timelineItem": "lab_9a0Tua_timelineItem",
			"timelineNote": "lab_9a0Tua_timelineNote",
			"timelineTime": "lab_9a0Tua_timelineTime",
			"toolbar": "lab_9a0Tua_toolbar",
			"view": "lab_9a0Tua_view"
		};
		// src/client/ui.tsx
		/** Layout compositions of Transo Reasona primitives shared by every view. No visual style is defined here. */
		const cx = (...names) => names.filter(Boolean).join(" ");
		const S = ui_module_css_default;
		function Loading() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.center,
				role: "status",
				"aria-label": L("加载中", "Loading"),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
					state: "ongoing",
					size: 16
				})
			});
		}
		function Empty({ text }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.center,
				children: text
			});
		}
		function Notice({ text, action, onAction }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ui_module_css_default.notice,
				role: "alert",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ui_module_css_default.noticeText,
					children: text
				}), action !== void 0 && onAction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					size: "sm",
					variant: "outline",
					onClick: onAction,
					children: action
				})]
			});
		}
		function Section({ title, actions, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: ui_module_css_default.section,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.sectionHead,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ui_module_css_default.sectionTitle,
						children: title
					}), actions !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ui_module_css_default.actions,
						children: actions
					})]
				}), children]
			});
		}
		function Row({ title, meta, end, onClick, lead, glyph, label }) {
			const body = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				lead !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ui_module_css_default.checkCell,
					onClick: (event) => {
						event.stopPropagation();
					},
					children: lead
				}),
				glyph !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ui_module_css_default.rowGlyph,
					"aria-hidden": "true",
					children: glyph
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: ui_module_css_default.rowMain,
					title: [title, meta].filter((x) => typeof x === "string" && x !== "").join("  ·  ") || void 0,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: cx(ui_module_css_default.rowTitle, (meta === void 0 || meta === "") && ui_module_css_default.rowTitleOnly),
						children: title
					}), meta !== void 0 && meta !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ui_module_css_default.rowMeta,
						children: meta
					})]
				}),
				end !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ui_module_css_default.rowEnd,
					onClick: (event) => {
						if (event.target instanceof Element && event.target.closest("button") !== null) event.stopPropagation();
					},
					children: end
				})
			] });
			if (onClick === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.row,
				children: body
			});
			const onKeyDown = (event) => {
				if (event.target !== event.currentTarget) return;
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					onClick();
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: cx(ui_module_css_default.row, ui_module_css_default.rowButton),
				role: "button",
				tabIndex: 0,
				"aria-label": label,
				onClick,
				onKeyDown,
				children: body
			});
		}
		/** Filter chips: the Tasks page's borderless 28px capsules, the selected one on the hover fill. */
		function FilterTabs({ value, options, onChange, label }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.filterTabs,
				role: "group",
				"aria-label": label,
				children: options.map((o) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: cx(ui_module_css_default.filterTab, value === o.value && ui_module_css_default.filterTabActive),
					"aria-pressed": value === o.value,
					onClick: () => {
						onChange(o.value);
					},
					children: o.label
				}, o.value))
			});
		}
		/** The Tasks page's search field: a 36px hairline box around the Input primitive, with an inline clear button. */
		function SearchField({ value, onChange, placeholder, label, onEnter, more }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ui_module_css_default.searchRow,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.searchField,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
						type: "search",
						icon: icon(ICON.search, 14),
						"aria-label": label,
						placeholder,
						value,
						onChange: (event) => {
							onChange(event.currentTarget.value);
						},
						onKeyDown: (event) => {
							if (onEnter !== void 0 && event.key === "Enter" && !event.nativeEvent.isComposing) onEnter();
						}
					}), value !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						size: "sm",
						variant: "ghost",
						className: ui_module_css_default.searchClear,
						"aria-label": L("清除", "Clear"),
						icon: icon(ICON.close, 14),
						onClick: () => {
							onChange("");
						}
					})]
				}), more]
			});
		}
		/**
		* The view's one creation action: in the page it sits in the heading beside the title (as on the Tasks page);
		* in the sidebar pane it leads the view on its own right-aligned line.
		*/
		function PrimaryAction({ label, onClick }) {
			const layout = (0, react.useContext)(LayoutContext);
			const active = (0, react.useContext)(ActiveContext);
			const button = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "primary",
				size: "sm",
				className: ui_module_css_default.headerAction,
				icon: icon(ICON.plus, 13),
				onClick,
				children: label
			});
			if (!layout.page) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.paneAction,
				children: button
			});
			if (!active || layout.actionHost === null) return null;
			return (0, react_dom.createPortal)(button, layout.actionHost);
		}
		/**
		* The open record. In the page it fills the right-hand column beside the list (as the Tasks page's detail);
		* in the narrow sidebar pane it is a dialog.
		*/
		function DetailShell({ title, description, onClose, children }) {
			const layout = (0, react.useContext)(LayoutContext);
			const active = (0, react.useContext)(ActiveContext);
			const inPage = layout.page && layout.detailHost !== null;
			const { setDetailOpen } = layout;
			(0, react.useEffect)(() => {
				if (!inPage || !active) return void 0;
				setDetailOpen(true);
				return () => {
					setDetailOpen(false);
				};
			}, [
				inPage,
				active,
				setDetailOpen
			]);
			if (!inPage) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title,
				...description === void 0 ? {} : { description },
				closeLabel: L("关闭", "Close"),
				onClose,
				children
			});
			if (!active || layout.detailHost === null) return null;
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: ui_module_css_default.detail,
				"aria-label": title,
				onKeyDown: (event) => {
					if (event.key === "Escape" && !event.defaultPrevented) {
						event.preventDefault();
						onClose();
					}
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: ui_module_css_default.detailBar,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "ghost",
						size: "sm",
						className: ui_module_css_default.detailIconButton,
						"aria-label": L("关闭", "Close"),
						icon: icon(ICON.close, 14),
						onClick: onClose
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.detailScroll,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ui_module_css_default.detailHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							className: ui_module_css_default.detailTitle,
							children: title
						}), description !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ui_module_css_default.detailDescription,
							children: description
						})]
					}), children]
				})]
			}), layout.detailHost);
		}
		function Kv({ rows }) {
			const visible = rows.filter(([, v]) => v !== void 0 && v !== "" && v !== null);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.kv,
				children: visible.map(([k, v]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: ui_module_css_default.kvPair,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ui_module_css_default.kvKey,
						children: k
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ui_module_css_default.kvValue,
						children: v
					})]
				}, k))
			});
		}
		function statusTone(status) {
			switch (status) {
				case "in_stock":
				case "available":
				case "completed":
				case "approved":
				case "active":
				case "pass":
				case "done": return "success";
				case "dispensed":
				case "in_use":
				case "executing":
				case "in_transit":
				case "assigned":
				case "reviewing":
				case "reported": return "info";
				case "maintenance":
				case "returned":
				case "rejected":
				case "pending":
				case "urgent": return "warning";
				case "discarded":
				case "retired":
				case "cancelled":
				case "fail":
				case "expired":
				case "scrapped": return "danger";
				default: return "neutral";
			}
		}
		function StatusTag({ status, label }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
				tone: statusTone(status),
				children: label
			});
		}
		const EMPTY = "__empty";
		function SelectMenu({ value, options, onChange, label, placeholder, disabled }) {
			const [open, setOpen] = (0, react.useState)(false);
			const shown = options.find((o) => o.value === value)?.label ?? placeholder ?? L("请选择", "Select");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				portal: true,
				dense: true,
				selectedId: value === "" ? EMPTY : value,
				onClose: () => {
					setOpen(false);
				},
				onSelect: (id) => {
					onChange(id === EMPTY ? "" : id);
					setOpen(false);
				},
				items: options.map((o) => ({
					id: o.value === "" ? EMPTY : o.value,
					label: o.label
				})),
				anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled,
					"aria-label": label,
					"aria-haspopup": "listbox",
					"aria-expanded": open,
					onClick: () => {
						setOpen((o) => !o);
					},
					children: shown
				})
			});
		}
		/** The Tasks page's "more" control beside the search field: a 36px outlined ellipsis button with a menu. */
		function MoreMenu({ label, items, onSelect }) {
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				portal: true,
				dense: true,
				align: "end",
				onClose: () => {
					setOpen(false);
				},
				onSelect: (id) => {
					setOpen(false);
					onSelect(id);
				},
				items,
				anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					className: ui_module_css_default.catalogMore,
					"aria-label": label,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					icon: icon(ICON.more, 16),
					onClick: () => {
						setOpen((o) => !o);
					}
				})
			});
		}
		/** Small "more actions" menu used on dense rows. */
		function ActionMenu({ label, items, onSelect }) {
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				portal: true,
				dense: true,
				align: "end",
				onClose: () => {
					setOpen(false);
				},
				onSelect: (id) => {
					setOpen(false);
					onSelect(id);
				},
				items,
				anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					"aria-label": label,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					icon: icon(ICON.more, 16),
					onClick: () => {
						setOpen((o) => !o);
					}
				})
			});
		}
		function Timeline({ events }) {
			if (events.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("暂无记录", "No records yet") });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ui_module_css_default.list,
				children: events.map((e) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.timelineItem,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ui_module_css_default.timelineHead,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: actionLabel(e.action) }),
								e.toStatus !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ui_module_css_default.timelineTime,
									children: e.fromStatus === void 0 ? anyStatusLabel(e.toStatus) : `${anyStatusLabel(e.fromStatus)} → ${anyStatusLabel(e.toStatus)}`
								}),
								e.toLocation !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ui_module_css_default.timelineTime,
									children: e.toLocation
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ui_module_css_default.timelineTime,
							children: [
								formatDateTime(e.ts),
								" · ",
								e.operator
							]
						}),
						e.note !== void 0 && e.note !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ui_module_css_default.timelineNote,
							children: e.note
						})
					]
				}, e.id))
			});
		}
		function defaultValue(f) {
			return f.initial ?? (f.kind === "bool" ? false : f.kind === "select" ? f.options?.[0]?.value ?? "" : "");
		}
		/** Current value of every field: edited value when present, otherwise its default. */
		function resolveValues(fields, values) {
			const out = {};
			for (const f of fields) out[f.key] = values[f.key] ?? defaultValue(f);
			return out;
		}
		/** Convert form values to command params: empty strings are dropped, `f.` / `d.` prefixed keys nest under `fields` / `docFields`. */
		function formParams(values, fields) {
			const params = {};
			const nested = {};
			for (const f of fields) {
				const raw = values[f.key];
				let value;
				if (typeof raw === "boolean") value = raw;
				else {
					const text = (raw ?? "").trim();
					if (text === "") continue;
					value = f.kind === "number" ? Number(text) : f.kind === "datetime" ? new Date(text).toISOString() : text;
				}
				const nest = f.key.startsWith("f.") ? "fields" : f.key.startsWith("d.") ? "docFields" : void 0;
				if (nest === void 0) params[f.key] = value;
				else (nested[nest] ??= {})[f.key.slice(2)] = value;
			}
			for (const [k, v] of Object.entries(nested)) params[k] = v;
			return params;
		}
		/** Form fields for a list of custom field definitions (keys prefixed so formParams nests them). */
		function customFormFields(defs, prefix, current) {
			return defs.map((d) => {
				const base = {
					key: `${prefix}${d.key}`,
					label: d.unit === void 0 ? d.label : `${d.label} (${d.unit})`,
					required: d.required === true
				};
				const cur = current?.[d.key];
				if (d.type === "select") return {
					...base,
					kind: "select",
					options: [{
						value: "",
						label: "—"
					}, ...(d.options ?? []).map((o) => ({
						value: o,
						label: o
					}))],
					initial: typeof cur === "string" ? cur : ""
				};
				if (d.type === "bool") return {
					...base,
					kind: "bool",
					initial: cur === true
				};
				const kind = d.type === "number" ? "number" : d.type === "date" ? "date" : "text";
				return {
					...base,
					kind,
					initial: cur === void 0 || cur === null ? "" : String(cur)
				};
			});
		}
		function FormModal({ title, description, fields: fieldSource, submitLabel, onSubmit, onClose, children }) {
			const [edited, setValues] = (0, react.useState)({});
			const fields = typeof fieldSource === "function" ? fieldSource(edited) : fieldSource;
			const values = resolveValues(fields, edited);
			const [error, setError] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false);
			const missing = fields.some((f) => f.required === true && f.kind !== "bool" && String(values[f.key] ?? "").trim() === "");
			const set = (key, value) => {
				setValues((v) => ({
					...v,
					[key]: value
				}));
			};
			const submit = async () => {
				if (busy || missing) return;
				setBusy(true);
				setError(void 0);
				const message = await onSubmit(values, fields);
				setBusy(false);
				if (message === void 0) onClose();
				else setError(message);
			};
			const onEnter = (event) => {
				if (event.key === "Enter" && !event.nativeEvent.isComposing) {
					event.preventDefault();
					submit();
				}
			};
			const control = (f) => {
				const value = values[f.key];
				const kind = f.kind ?? "text";
				if (kind === "bool") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
					checked: value === true,
					label: f.label,
					onChange: (next) => {
						set(f.key, next);
					}
				});
				if (kind === "icons") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPalette, {
					value: String(value ?? ""),
					onChange: (next) => {
						set(f.key, next);
					}
				});
				if (kind === "select") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
					value: String(value ?? ""),
					options: f.options ?? [],
					label: f.label,
					onChange: (next) => {
						set(f.key, next);
					}
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
					type: kind === "number" ? "number" : kind === "date" ? "date" : kind === "datetime" ? "datetime-local" : "text",
					step: kind === "number" ? "any" : void 0,
					value: String(value ?? ""),
					placeholder: f.placeholder,
					"aria-label": f.label,
					onChange: (event) => {
						set(f.key, event.currentTarget.value);
					},
					onKeyDown: onEnter
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title,
				description,
				closeLabel: L("关闭", "Close"),
				onClose,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "ghost",
						onClick: onClose,
						children: L("取消", "Cancel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						disabled: busy || missing,
						onClick: () => {
							submit();
						},
						children: submitLabel
					})]
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.form,
					children: [
						children,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ui_module_css_default.formGrid,
							children: fields.map((f) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: cx(ui_module_css_default.field, (f.wide === true || f.kind === "bool") && ui_module_css_default.fieldWide),
								children: [
									f.kind !== "bool" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: ui_module_css_default.fieldLabel,
										children: [f.label, f.required === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ui_module_css_default.required,
											children: " *"
										})]
									}),
									control(f),
									f.hint !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ui_module_css_default.hint,
										children: f.hint
									})
								]
							}, f.key))
						}),
						error !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, { text: error })
					]
				})
			});
		}
		/** Confirmation dialog: a FormModal without fields. */
		function ConfirmModal({ title, text, submitLabel, onConfirm, onClose }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
				title,
				description: text,
				fields: [],
				submitLabel,
				onSubmit: onConfirm,
				onClose
			});
		}
		function LabelModal({ specs, onClose }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title: L("标签", "Labels"),
				closeLabel: L("关闭", "Close"),
				onClose,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ui_module_css_default.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "ghost",
						onClick: onClose,
						children: L("关闭", "Close")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						onClick: () => {
							printLabels(specs);
						},
						children: L("打印", "Print")
					})]
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: ui_module_css_default.modalBody,
					children: specs.map((spec) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ui_module_css_default.section,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [spec.title, spec.subtitle !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: ui_module_css_default.metaInline,
								children: [" · ", spec.subtitle]
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ui_module_css_default.labelPreview,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ui_module_css_default.qrBox,
									dangerouslySetInnerHTML: { __html: qrSvg(spec.code) }
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ui_module_css_default.barBox,
									dangerouslySetInnerHTML: { __html: barcodeSvg(spec.code) }
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ui_module_css_default.hint,
								children: spec.code
							})
						]
					}, spec.code))
				})
			});
		}
		// src/client/EquipmentView.tsx
		/** Equipment: ledger with live status, usage, reservations (conflict-free) and maintenance. */
		function EquipmentDetail({ id, lab, onClose }) {
			const query = useQuery(lab, "equipment.get", { id });
			const [dialog, setDialog] = (0, react.useState)(void 0);
			const close = () => {
				setDialog(void 0);
			};
			const eq = query.data?.equipment;
			const schema = lab.schema;
			const submit = async (command, params, success) => {
				const result = await lab.exec(command, params);
				if (!result.ok) return formatError(result.error);
				lab.toast(success);
			};
			const body = () => {
				if (query.error !== void 0 && eq === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(query.error),
					action: L("重试", "Retry"),
					onAction: query.reload
				});
				if (eq === void 0 || query.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				const { usage, maintenance, reservations } = query.data;
				const open = usage.find((u) => u.id === eq.currentUsageId);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: S.modalBody,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: S.actions,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
								status: eq.status,
								label: equipmentStatusLabel(eq.status)
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Kv, { rows: [
							[L("编号", "ID"), eq.id],
							[L("条码", "Barcode"), eq.barcode],
							[L("型号", "Model"), eq.model],
							[L("序列号", "Serial"), eq.serial],
							[L("分类", "Category"), eq.category],
							[L("位置", "Location"), eq.locationText],
							[L("负责人", "Owner"), eq.owner],
							[L("当前使用", "Current use"), open === void 0 ? "" : `${open.user}${open.projectId === void 0 ? "" : ` · ${open.projectId}`} · ${formatDateTime(open.startedAt)}`],
							[L("停用原因", "Retire reason"), eq.retireReason],
							[L("备注", "Note"), eq.note],
							...(schema?.customFields.equipment ?? []).map((d) => [d.label, eq.fields[d.key] === void 0 ? "" : String(eq.fields[d.key])])
						] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.actions,
							children: [
								eq.status === "available" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "primary",
									onClick: () => {
										setDialog("use");
									},
									children: L("开始使用", "Start use")
								}),
								eq.status === "in_use" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "primary",
									onClick: () => {
										setDialog("end-use");
									},
									children: L("结束使用", "End use")
								}),
								eq.status === "maintenance" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "primary",
									onClick: () => {
										setDialog("end-maintain");
									},
									children: L("结束维护", "End maintenance")
								}),
								eq.status !== "retired" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("reserve");
									},
									children: L("预约", "Reserve")
								}),
								(eq.status === "available" || eq.status === "in_use") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("maintain");
									},
									children: L("维护/校准", "Maintain")
								}),
								eq.status !== "retired" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("edit");
									},
									children: L("编辑", "Edit")
								}),
								eq.status !== "retired" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("retire");
									},
									children: L("停用", "Retire")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => {
										setDialog("label");
									},
									children: L("标签", "Label")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: L("预约", "Reservations"),
							children: [reservations.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("没有预约", "No reservations") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: S.list,
								children: reservations.map((r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${formatDateTime(r.start)} → ${formatDateTime(r.end)}`,
									meta: `${r.user}${r.projectId === void 0 ? "" : ` · ${r.projectId}`}`,
									end: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => {
											setDialog({ cancel: r });
										},
										children: L("取消预约", "Cancel")
									})
								}, r.id))
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: L("使用记录", "Usage"),
							children: [usage.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("暂无记录", "No records yet") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: S.list,
								children: usage.map((u) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${u.user}${u.projectId === void 0 ? "" : ` · ${u.projectId}`}`,
									meta: `${formatDateTime(u.startedAt)} → ${u.endedAt === void 0 ? L("使用中", "in use") : formatDateTime(u.endedAt)}${u.purpose === void 0 ? "" : ` · ${u.purpose}`}`
								}, u.id))
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: L("维护记录", "Maintenance"),
							children: [maintenance.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("暂无记录", "No records yet") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: S.list,
								children: maintenance.map((m) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: m.kind,
									meta: `${formatDateTime(m.startedAt)} → ${m.endedAt === void 0 ? L("进行中", "ongoing") : formatDateTime(m.endedAt)}${m.result === void 0 ? "" : ` · ${m.result}`}`
								}, m.id))
							})]
						})
					]
				});
			};
			const note = {
				key: "note",
				label: L("备注", "Note"),
				wide: true
			};
			const simple = (title, fields, command, submitLabel, extra = {}) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
				title,
				description: eq?.name,
				fields,
				submitLabel,
				onClose: close,
				onSubmit: (values) => submit(command, {
					id,
					...extra,
					...formParams(values, fields)
				}, submitLabel)
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailShell, {
					title: eq?.name ?? id,
					description: eq === void 0 ? void 0 : eq.id,
					onClose,
					children: body()
				}),
				eq !== void 0 && dialog === "label" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelModal, {
					specs: [{
						code: eq.barcode,
						title: eq.name,
						subtitle: eq.id
					}],
					onClose: close
				}),
				eq !== void 0 && dialog === "use" && simple(L("开始使用", "Start use"), [
					personField(schema, "user", L("使用人", "User"), { required: true }),
					projectField(schema),
					{
						key: "purpose",
						label: L("用途", "Purpose")
					},
					{
						key: "sampleIds",
						label: L("关联样品（编号，逗号分隔）", "Samples (ids, comma separated)"),
						wide: true
					},
					note
				], "equipment.use-start", L("开始使用", "Start use")),
				eq !== void 0 && dialog === "end-use" && simple(L("结束使用", "End use"), [note], "equipment.use-end", L("结束使用", "End use")),
				eq !== void 0 && dialog === "reserve" && (() => {
					const fields = [
						personField(schema, "user", L("预约人", "Reserved by"), { required: true }),
						projectField(schema),
						{
							key: "start",
							label: L("开始", "Start"),
							kind: "datetime",
							required: true
						},
						{
							key: "end",
							label: L("结束", "End"),
							kind: "datetime",
							required: true
						},
						note
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("预约设备", "Reserve equipment"),
						description: eq.name,
						fields,
						submitLabel: L("预约", "Reserve"),
						onClose: close,
						onSubmit: (values) => submit("reservations.create", {
							equipment: id,
							...formParams(values, fields)
						}, L("已预约", "Reserved"))
					});
				})(),
				eq !== void 0 && dialog === "maintain" && simple(L("维护/校准", "Maintenance"), [{
					key: "kind",
					label: L("类型", "Kind"),
					required: true,
					placeholder: L("保养 / 校准 / 维修", "service / calibration / repair")
				}, note], "equipment.maintain-start", L("开始维护", "Start")),
				eq !== void 0 && dialog === "end-maintain" && simple(L("结束维护", "End maintenance"), [
					{
						key: "result",
						label: L("结果", "Result")
					},
					{
						key: "cost",
						label: L("费用", "Cost"),
						kind: "number"
					},
					note
				], "equipment.maintain-end", L("结束维护", "End maintenance")),
				eq !== void 0 && dialog === "retire" && simple(L("停用设备", "Retire equipment"), [{
					key: "reason",
					label: L("停用原因", "Reason"),
					required: true,
					wide: true
				}], "equipment.retire", L("停用", "Retire")),
				eq !== void 0 && dialog === "edit" && (() => {
					const fields = [
						{
							key: "name",
							label: L("名称", "Name"),
							initial: eq.name,
							required: true
						},
						{
							key: "model",
							label: L("型号", "Model"),
							initial: eq.model ?? ""
						},
						{
							key: "serial",
							label: L("序列号", "Serial"),
							initial: eq.serial ?? ""
						},
						{
							key: "category",
							label: L("分类", "Category"),
							initial: eq.category ?? ""
						},
						{
							key: "location",
							label: L("位置", "Location"),
							initial: eq.locationText ?? ""
						},
						personField(schema, "owner", L("负责人", "Owner"), { initial: eq.owner ?? "" }),
						{
							...note,
							initial: eq.note ?? ""
						},
						...customFormFields(schema?.customFields.equipment ?? [], "f.", eq.fields)
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("编辑设备", "Edit equipment"),
						fields,
						submitLabel: L("保存", "Save"),
						onClose: close,
						onSubmit: (values) => submit("equipment.update", {
							id,
							...formParams(values, fields)
						}, L("已保存", "Saved"))
					});
				})(),
				typeof dialog === "object" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmModal, {
					title: L("取消预约", "Cancel reservation"),
					text: `${formatDateTime(dialog.cancel.start)} → ${formatDateTime(dialog.cancel.end)} · ${dialog.cancel.user}`,
					submitLabel: L("取消预约", "Cancel reservation"),
					onClose: close,
					onConfirm: () => submit("reservations.cancel", { id: dialog.cancel.id }, L("已取消", "Cancelled"))
				})
			] });
		}
		function EquipmentView({ lab }) {
			const [search, setSearch] = (0, react.useState)("");
			const [q, setQ] = (0, react.useState)("");
			const [status, setStatus] = (0, react.useState)("");
			const [detail, setDetail] = (0, react.useState)(void 0);
			const [creating, setCreating] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				const timer = setTimeout(() => {
					setQ(search.trim());
				}, 250);
				return () => {
					clearTimeout(timer);
				};
			}, [search]);
			const list = useQuery(lab, "equipment.list", {
				q: q === "" ? void 0 : q,
				status: status === "" ? void 0 : status,
				limit: 200
			});
			const items = list.data?.items ?? [];
			const schema = lab.schema;
			const scanOrFilter = async () => {
				if (search.trim() === "") return;
				const result = await lab.exec("scan", { code: search.trim() });
				if (result.ok && result.data.entity === "equipment") {
					setDetail(result.data.id);
					setSearch("");
				}
			};
			const createFields = [
				{
					key: "name",
					label: L("名称", "Name"),
					required: true
				},
				{
					key: "model",
					label: L("型号", "Model")
				},
				{
					key: "serial",
					label: L("序列号", "Serial")
				},
				{
					key: "category",
					label: L("分类", "Category")
				},
				{
					key: "location",
					label: L("位置", "Location")
				},
				personField(schema, "owner", L("负责人", "Owner")),
				{
					key: "barcode",
					label: L("条码（留空自动生成）", "Barcode (blank = automatic)")
				},
				{
					key: "note",
					label: L("备注", "Note"),
					wide: true
				},
				...customFormFields(schema?.customFields.equipment ?? [], "f.")
			];
			const listBody = () => {
				if (list.error !== void 0 && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(list.error),
					action: L("重试", "Retry"),
					onAction: list.reload
				});
				if (list.loading && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				if (items.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("没有设备：点击“登记设备”", "No equipment yet: register one") });
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: S.list,
					children: items.map((e) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
						glyph: icon(ICON.settings, 16),
						title: e.name,
						meta: [
							e.id,
							e.model,
							e.locationText,
							e.currentUser === void 0 ? void 0 : `${L("使用人", "User")} ${e.currentUser}`,
							e.nextReservation === void 0 ? void 0 : `${L("下次预约", "Next")} ${formatDateTime(e.nextReservation.start)}`
						].filter(Boolean).join(" · "),
						end: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
							status: e.status,
							label: equipmentStatusLabel(e.status)
						}),
						onClick: () => {
							setDetail(e.id);
						},
						label: e.name
					}, e.id))
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: S.view,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PrimaryAction, {
						label: L("登记设备", "Register"),
						onClick: () => {
							setCreating(true);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: S.filters,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FilterTabs, {
							label: L("设备状态", "Equipment status"),
							value: status,
							onChange: setStatus,
							options: [{
								value: "",
								label: L("全部", "All")
							}, ...EQUIPMENT_STATUSES.map((s) => ({
								value: s,
								label: equipmentStatusLabel(s)
							}))]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchField, {
						value: search,
						onChange: setSearch,
						placeholder: L("搜索设备，回车扫码", "Search equipment, Enter to scan"),
						label: L("搜索设备", "Search equipment"),
						onEnter: () => {
							scanOrFilter();
						}
					}),
					listBody(),
					detail !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EquipmentDetail, {
						id: detail,
						lab,
						onClose: () => {
							setDetail(void 0);
						}
					}),
					creating && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("登记设备", "Register equipment"),
						fields: createFields,
						submitLabel: L("登记", "Register"),
						onClose: () => {
							setCreating(false);
						},
						onSubmit: async (values) => {
							const result = await lab.exec("equipment.register", formParams(values, createFields));
							if (!result.ok) return formatError(result.error);
							lab.toast(L("已登记", "Registered"));
						}
					})
				]
			});
		}
		// src/client/MaterialsView.tsx
		/** Materials: stock list, alerts, approvals, scan, material detail with batch operations. */
		function unitOptions(m) {
			return [m.baseUnit, ...m.units.map((u) => u.name)].map((u) => ({
				value: u,
				label: u
			}));
		}
		function parseUnitsText(text) {
			return text.split(",").map((s) => s.trim()).filter(Boolean).map((part) => {
				const [name = "", factor = ""] = part.split("=");
				return {
					name: name.trim(),
					factor: Number(factor)
				};
			});
		}
		function unitsText(m) {
			return m.units.map((u) => `${u.name}=${String(u.factor)}`).join(", ");
		}
		function expiryTag(batch, days) {
			if (batch.expiry === void 0 || batch.status !== "active") return null;
			const day = batch.expiry.slice(0, 10);
			if (day < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
				tone: "danger",
				children: L("已过期", "Expired")
			});
			if (day <= new Date(Date.now() + days * 864e5).toISOString().slice(0, 10)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
				tone: "warning",
				children: L("临期", "Expiring")
			});
			return null;
		}
		function MaterialDetail({ id, lab, expiringDays, onClose }) {
			const query = useQuery(lab, "materials.get", { id });
			const [dialog, setDialog] = (0, react.useState)(void 0);
			const close = () => {
				setDialog(void 0);
			};
			const material = query.data?.material;
			const schema = lab.schema;
			const submit = async (command, params, success) => {
				const result = await lab.exec(command, params);
				if (!result.ok) return formatError(result.error);
				const data = result.data;
				lab.toast(data?.status === "pending_approval" ? L("已提交审批", "Submitted for approval") : success);
			};
			const batchFormFields = (m, batch, kind) => {
				const unit = {
					key: "unit",
					label: L("单位", "Unit"),
					kind: "select",
					options: unitOptions(m),
					initial: m.baseUnit
				};
				const note = {
					key: "note",
					label: L("备注", "Note"),
					wide: true
				};
				switch (kind) {
					case "issue": return [
						{
							key: "qty",
							label: L("数量", "Quantity"),
							kind: "number",
							required: true
						},
						unit,
						projectField(schema),
						note,
						...customFormFields(schema?.customFields.document ?? [], "d."),
						{
							key: "allowExpired",
							label: L("允许领用过期批次", "Allow an expired batch"),
							kind: "bool"
						}
					];
					case "return": return [
						{
							key: "qty",
							label: L("数量", "Quantity"),
							kind: "number",
							required: true
						},
						unit,
						projectField(schema),
						note
					];
					case "stocktake": return [
						{
							key: "counted",
							label: `${L("盘点数量", "Counted quantity")} (${L("当前", "now")} ${formatQty(batch.qty)} ${m.baseUnit})`,
							kind: "number",
							required: true
						},
						unit,
						note
					];
					case "scrap": return [
						{
							key: "qty",
							label: L("数量（留空为全部）", "Quantity (blank = all)"),
							kind: "number"
						},
						unit,
						{
							key: "reason",
							label: L("报废原因", "Reason"),
							required: true,
							wide: true
						}
					];
				}
			};
			const body = () => {
				if (query.error !== void 0 && material === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(query.error),
					action: L("重试", "Retry"),
					onAction: query.reload
				});
				if (material === void 0 || query.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				const { batches, transactions } = query.data;
				const stock = batches.filter((b) => b.status === "active").reduce((sum, b) => sum + b.qty, 0);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: S.modalBody,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.actions,
							children: [
								material.critical && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
									tone: "warning",
									children: L("关键物料", "Critical")
								}),
								material.status === "inactive" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
									tone: "neutral",
									children: L("停用", "Inactive")
								}),
								material.minStock > 0 && stock < material.minStock && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
									tone: "danger",
									children: L("低库存", "Low stock")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Kv, { rows: [
							[L("编码", "Code"), material.code],
							[L("库存", "Stock"), `${formatQty(stock)} ${material.baseUnit}`],
							[L("分类", "Category"), material.category],
							[L("换算单位", "Units"), unitsText(material)],
							[L("安全库存", "Min stock"), material.minStock > 0 ? `${formatQty(material.minStock)} ${material.baseUnit}` : ""],
							[L("保质期（天）", "Shelf life (days)"), material.shelfLifeDays === void 0 ? "" : String(material.shelfLifeDays)],
							[L("供应商", "Supplier"), material.supplier],
							[L("备注", "Note"), material.note],
							...(schema?.customFields.material ?? []).map((d) => [d.label, material.fields[d.key] === void 0 ? "" : String(material.fields[d.key])])
						] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.actions,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "primary",
								icon: icon(ICON.plus, 16),
								onClick: () => {
									setDialog({ kind: "receive" });
								},
								children: L("入库", "Receive")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									setDialog({ kind: "edit" });
								},
								children: L("编辑", "Edit")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: L("批次", "Batches"),
							children: [batches.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("还没有批次，先入库", "No batches yet; receive stock first") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: S.list,
								children: batches.map((b) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: S.row,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: S.rowMain,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: S.rowTitle,
												children: [
													b.lotNo,
													" · ",
													formatQty(b.qty),
													" ",
													material.baseUnit
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: S.rowMeta,
												children: [
													b.id,
													b.expiry === void 0 ? void 0 : `${L("效期", "Expiry")} ${formatDate(b.expiry)}`,
													b.locationText
												].filter(Boolean).join(" · ")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: S.actions,
												children: [b.status === "active" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
														size: "sm",
														variant: "outline",
														onClick: () => {
															setDialog({
																kind: "issue",
																batch: b
															});
														},
														children: txLabel("issue")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
														size: "sm",
														variant: "outline",
														onClick: () => {
															setDialog({
																kind: "return",
																batch: b
															});
														},
														children: txLabel("return")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
														size: "sm",
														variant: "outline",
														onClick: () => {
															setDialog({
																kind: "stocktake",
																batch: b
															});
														},
														children: txLabel("stocktake")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
														size: "sm",
														variant: "outline",
														onClick: () => {
															setDialog({
																kind: "scrap",
																batch: b
															});
														},
														children: txLabel("scrap")
													})
												] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => {
														setDialog({
															kind: "label",
															batch: b
														});
													},
													children: L("标签", "Label")
												})]
											})
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: S.rowEnd,
										children: [expiryTag(b, expiringDays), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
											status: b.status === "active" ? "active" : b.status,
											label: b.status === "active" ? L("在用", "Active") : b.status === "depleted" ? L("已用完", "Depleted") : L("已报废", "Scrapped")
										})]
									})]
								}, b.id))
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: L("出入库记录", "Transactions"),
							children: [transactions.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("暂无记录", "No records yet") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: S.list,
								children: transactions.map((t) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${txLabel(t.type)} ${t.qty > 0 ? "+" : ""}${formatQty(t.qty)} ${material.baseUnit}`,
									meta: `${formatDateTime(t.createdAt)} · ${t.createdBy}${t.projectId === void 0 ? "" : ` · ${t.projectId}`}${t.note === void 0 ? "" : ` · ${t.note}`}`,
									end: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: S.metaInline,
										children: [
											L("结存", "Balance"),
											" ",
											formatQty(t.balanceAfter)
										]
									})
								}, t.id))
							})]
						})
					]
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailShell, {
					title: material === void 0 ? id : `${material.name}`,
					description: material === void 0 ? void 0 : `${material.code} · ${material.id}`,
					onClose,
					children: body()
				}),
				material !== void 0 && dialog?.kind === "receive" && (() => {
					const fields = [
						{
							key: "lotNo",
							label: L("批号", "Lot no."),
							required: true
						},
						{
							key: "qty",
							label: L("数量", "Quantity"),
							kind: "number",
							required: true
						},
						{
							key: "unit",
							label: L("单位", "Unit"),
							kind: "select",
							options: unitOptions(material),
							initial: material.baseUnit
						},
						{
							key: "supplier",
							label: L("供应商", "Supplier"),
							initial: material.supplier ?? ""
						},
						{
							key: "mfgDate",
							label: L("生产日期", "Manufactured"),
							kind: "date"
						},
						{
							key: "expiry",
							label: L("有效期至", "Expiry"),
							kind: "date",
							hint: material.shelfLifeDays === void 0 ? void 0 : L("留空则按保质期推算", "Blank = computed from shelf life")
						},
						{
							key: "location",
							label: L("存放位置", "Location")
						},
						projectField(schema),
						{
							key: "ref",
							label: L("单据号", "Reference")
						},
						{
							key: "note",
							label: L("备注", "Note"),
							wide: true
						},
						...customFormFields(schema?.customFields.batch ?? [], "f."),
						...customFormFields(schema?.customFields.document ?? [], "d.")
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: `${L("入库", "Receive")} · ${material.name}`,
						fields,
						submitLabel: L("入库", "Receive"),
						onClose: close,
						onSubmit: (values) => submit("batches.receive", {
							material: material.id,
							...formParams(values, fields)
						}, L("已入库", "Received"))
					});
				})(),
				material !== void 0 && dialog?.kind === "edit" && (() => {
					const fields = [
						{
							key: "name",
							label: L("名称", "Name"),
							initial: material.name,
							required: true
						},
						{
							key: "category",
							label: L("分类", "Category"),
							initial: material.category ?? ""
						},
						{
							key: "units",
							label: L("换算单位（名称=基础单位数，逗号分隔）", "Units (name=base units, comma separated)"),
							initial: unitsText(material),
							wide: true
						},
						{
							key: "minStock",
							label: `${L("安全库存", "Min stock")} (${material.baseUnit})`,
							kind: "number",
							initial: String(material.minStock)
						},
						{
							key: "shelfLifeDays",
							label: L("保质期（天）", "Shelf life (days)"),
							kind: "number",
							initial: material.shelfLifeDays === void 0 ? "" : String(material.shelfLifeDays)
						},
						{
							key: "supplier",
							label: L("供应商", "Supplier"),
							initial: material.supplier ?? ""
						},
						{
							key: "critical",
							label: L("关键物料（领用需审批）", "Critical (issue needs approval)"),
							kind: "bool",
							initial: material.critical
						},
						{
							key: "status",
							label: L("状态", "Status"),
							kind: "select",
							options: [{
								value: "active",
								label: L("启用", "Active")
							}, {
								value: "inactive",
								label: L("停用", "Inactive")
							}],
							initial: material.status
						},
						{
							key: "note",
							label: L("备注", "Note"),
							initial: material.note ?? "",
							wide: true
						},
						...customFormFields(schema?.customFields.material ?? [], "f.", material.fields)
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("编辑物料", "Edit material"),
						fields,
						submitLabel: L("保存", "Save"),
						onClose: close,
						onSubmit: (values) => {
							const p = formParams(values, fields);
							if (typeof p.units === "string") p.units = parseUnitsText(p.units);
							return submit("materials.update", {
								id: material.id,
								...p
							}, L("已保存", "Saved"));
						}
					});
				})(),
				material !== void 0 && dialog !== void 0 && (dialog.kind === "issue" || dialog.kind === "return" || dialog.kind === "stocktake" || dialog.kind === "scrap") && (() => {
					const kind = dialog.kind;
					const batch = dialog.batch;
					const fields = batchFormFields(material, batch, kind);
					const command = kind === "issue" ? "stock.issue" : kind === "return" ? "stock.return" : kind === "stocktake" ? "stock.stocktake" : "stock.scrap";
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: `${txLabel(kind)} · ${batch.lotNo}`,
						description: `${L("在库", "On hand")} ${formatQty(batch.qty)} ${material.baseUnit}`,
						fields,
						submitLabel: txLabel(kind),
						onClose: close,
						onSubmit: (values) => submit(command, {
							batch: batch.id,
							...formParams(values, fields)
						}, txLabel(kind))
					});
				})(),
				material !== void 0 && dialog?.kind === "label" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelModal, {
					specs: [{
						code: dialog.batch.barcode,
						title: material.name,
						subtitle: `${L("批号", "Lot")} ${dialog.batch.lotNo}`
					}],
					onClose: close
				})
			] });
		}
		function MaterialsView({ lab }) {
			const [search, setSearch] = (0, react.useState)("");
			const [q, setQ] = (0, react.useState)("");
			const [mode, setMode] = (0, react.useState)("");
			const [detail, setDetail] = (0, react.useState)(void 0);
			const [creating, setCreating] = (0, react.useState)(false);
			const [rejecting, setRejecting] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				const timer = setTimeout(() => {
					setQ(search.trim());
				}, 250);
				return () => {
					clearTimeout(timer);
				};
			}, [search]);
			const list = useQuery(lab, "materials.list", {
				q: q === "" ? void 0 : q,
				low: mode === "low" ? true : void 0,
				critical: mode === "critical" ? true : void 0,
				limit: 200
			});
			const alerts = useQuery(lab, "alerts", {});
			const items = list.data?.items ?? [];
			const a = alerts.data;
			const submit = async (command, params, success) => {
				const result = await lab.exec(command, params);
				if (!result.ok) return formatError(result.error);
				lab.toast(success);
			};
			const scanOrFilter = async () => {
				if (search.trim() === "") return;
				const result = await lab.exec("scan", { code: search.trim() });
				if (!result.ok) return;
				if (result.data.entity === "material") setDetail(result.data.id);
				else if (result.data.entity === "batch") {
					const batch = await lab.exec("batches.get", { id: result.data.id });
					if (batch.ok) setDetail(batch.data.batch.materialId);
				} else return;
				setSearch("");
			};
			const createFields = [
				{
					key: "code",
					label: L("编码", "Code"),
					required: true
				},
				{
					key: "name",
					label: L("名称", "Name"),
					required: true
				},
				{
					key: "baseUnit",
					label: L("基础单位", "Base unit"),
					required: true,
					placeholder: "mL / g / pcs"
				},
				{
					key: "category",
					label: L("分类", "Category")
				},
				{
					key: "units",
					label: L("换算单位（名称=基础单位数，逗号分隔）", "Units (name=base units, comma separated)"),
					placeholder: L("例：盒=12, 箱=144", "e.g. box=12, case=144"),
					wide: true
				},
				{
					key: "minStock",
					label: L("安全库存（基础单位）", "Min stock (base unit)"),
					kind: "number"
				},
				{
					key: "shelfLifeDays",
					label: L("保质期（天）", "Shelf life (days)"),
					kind: "number"
				},
				{
					key: "supplier",
					label: L("供应商", "Supplier")
				},
				{
					key: "critical",
					label: L("关键物料（领用需审批）", "Critical (issue needs approval)"),
					kind: "bool"
				},
				{
					key: "note",
					label: L("备注", "Note"),
					wide: true
				},
				...customFormFields(lab.schema?.customFields.material ?? [], "f.")
			];
			const listBody = () => {
				if (list.error !== void 0 && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(list.error),
					action: L("重试", "Retry"),
					onAction: list.reload
				});
				if (list.loading && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				if (items.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("没有物料：点击“新建物料”建立主数据", "No materials yet: create the master data first") });
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: S.list,
					children: items.map((m) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
						glyph: icon(ICON.archive, 16),
						title: m.name,
						meta: [
							m.code,
							m.category,
							m.nextExpiry === void 0 ? void 0 : `${L("最近效期", "Next expiry")} ${formatDate(m.nextExpiry)}`
						].filter(Boolean).join(" · "),
						end: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							m.critical && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
								tone: "warning",
								children: L("关键", "Critical")
							}),
							m.low && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
								tone: "danger",
								children: L("低库存", "Low")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								formatQty(m.stock),
								" ",
								m.baseUnit
							] })
						] }),
						onClick: () => {
							setDetail(m.id);
						},
						label: m.name
					}, m.id))
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: S.view,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PrimaryAction, {
						label: L("新建物料", "New material"),
						onClick: () => {
							setCreating(true);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: S.filters,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FilterTabs, {
							label: L("物料筛选", "Material filter"),
							value: mode,
							onChange: setMode,
							options: [
								{
									value: "",
									label: L("全部", "All")
								},
								{
									value: "low",
									label: `${L("低库存", "Low stock")}${a !== void 0 && a.lowStock.length > 0 ? ` ${String(a.lowStock.length)}` : ""}`
								},
								{
									value: "critical",
									label: L("关键物料", "Critical")
								}
							]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchField, {
						value: search,
						onChange: setSearch,
						placeholder: L("搜索物料/批号，回车扫码", "Search material/lot, Enter to scan"),
						label: L("搜索物料", "Search materials"),
						onEnter: () => {
							scanOrFilter();
						}
					}),
					a !== void 0 && (a.expired.length > 0 || a.expiring.length > 0 || a.pendingApprovals.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
						title: L("预警与待办", "Alerts and to-dos"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.list,
							children: [
								a.pendingApprovals.map((ap) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${L("审批", "Approval")} ${ap.id}: ${formatQty(ap.inputQty)} ${ap.unit}`,
									meta: `${ap.materialId} · ${ap.batchId} · ${ap.createdBy}${ap.projectId === void 0 ? "" : ` · ${ap.projectId}`}`,
									end: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "primary",
										onClick: () => {
											submit("approvals.approve", { id: ap.id }, L("已批准", "Approved"));
										},
										children: L("批准", "Approve")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											setRejecting(ap);
										},
										children: L("驳回", "Reject")
									})] })
								}, ap.id)),
								a.expired.map((b) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${b.lotNo} · ${b.id}`,
									meta: `${L("已过期", "Expired")} ${formatDate(b.expiry)} · ${b.materialId}`,
									end: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
										status: "expired",
										label: L("已过期", "Expired")
									}),
									onClick: () => {
										setDetail(b.materialId);
									}
								}, b.id)),
								a.expiring.map((b) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
									title: `${b.lotNo} · ${b.id}`,
									meta: `${L("效期", "Expiry")} ${formatDate(b.expiry)} · ${b.materialId}`,
									end: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
										tone: "warning",
										children: L("临期", "Expiring")
									}),
									onClick: () => {
										setDetail(b.materialId);
									}
								}, b.id))
							]
						})
					}),
					listBody(),
					detail !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MaterialDetail, {
						id: detail,
						lab,
						expiringDays: a?.expiringDays ?? 30,
						onClose: () => {
							setDetail(void 0);
						}
					}),
					creating && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("新建物料", "New material"),
						fields: createFields,
						submitLabel: L("创建", "Create"),
						onClose: () => {
							setCreating(false);
						},
						onSubmit: (values) => {
							const p = formParams(values, createFields);
							if (typeof p.units === "string") p.units = parseUnitsText(p.units);
							return submit("materials.create", p, L("已创建", "Created"));
						}
					}),
					rejecting !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: `${L("驳回", "Reject")} ${rejecting.id}`,
						fields: [{
							key: "reason",
							label: L("驳回原因", "Reason"),
							required: true,
							wide: true
						}],
						submitLabel: L("驳回", "Reject"),
						onClose: () => {
							setRejecting(void 0);
						},
						onSubmit: (values) => submit("approvals.reject", {
							id: rejecting.id,
							reason: values.reason
						}, L("已驳回", "Rejected"))
					})
				]
			});
		}
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/panel.module.css.mjs
		const css$3 = ".lab_G4xY8G_root{box-sizing:border-box;overscroll-behavior:contain;background:var(--dsw-alias-bg-layer-1);width:100%;min-width:0;height:100%;min-height:0;color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);flex-direction:column;gap:16px;padding:12px;display:flex;overflow-y:auto;container:lab_G4xY8G_lab-panel/inline-size}.lab_G4xY8G_page{height:auto;font:inherit;background:0 0;padding:0;overflow:visible}.lab_G4xY8G_nav{border-bottom:.5px solid var(--dsw-alias-border-l3);scrollbar-width:none;flex:none;gap:28px;min-width:0;padding-bottom:1px;display:flex;overflow-x:auto}.lab_G4xY8G_nav::-webkit-scrollbar{display:none}.lab_G4xY8G_tab{color:var(--dsw-alias-label-tertiary);font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:none;flex:none;padding:0 0 11px;font-weight:500;line-height:20px;position:relative}.lab_G4xY8G_tab:after{content:\"\";background:0 0;border-radius:2px;height:2px;position:absolute;bottom:-1px;left:0;right:0}@media (hover:hover){.lab_G4xY8G_tab:hover{color:var(--dsw-alias-label-primary)}}.lab_G4xY8G_tabActive{color:var(--dsw-alias-state-business-primary)}.lab_G4xY8G_tabActive:after{background:var(--dsw-alias-state-business-primary)}.lab_G4xY8G_body{flex-direction:column;flex:auto;min-width:0;display:flex}.lab_G4xY8G_hidden{display:none}@container lab_G4xY8G_lab-panel (width<=380px){.lab_G4xY8G_root{gap:12px;padding:8px}.lab_G4xY8G_nav{gap:20px}}";
		const tagId$3 = "@transo/transo-lab-materials/panel.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$3) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId$3;
			tag.textContent = css$3;
			document.head.appendChild(tag);
		}
		var panel_module_css_default = {
			"body": "lab_G4xY8G_body",
			"hidden": "lab_G4xY8G_hidden",
			"lab-panel": "lab_G4xY8G_lab-panel",
			"nav": "lab_G4xY8G_nav",
			"page": "lab_G4xY8G_page",
			"root": "lab_G4xY8G_root",
			"tab": "lab_G4xY8G_tab",
			"tabActive": "lab_G4xY8G_tabActive"
		};
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/storage.module.css.mjs
		const css$2 = ".lab_iEacqW_tree{flex-direction:column;gap:16px;min-width:0;display:flex}.lab_iEacqW_crumbs{flex-wrap:wrap;align-items:center;gap:2px 4px;min-width:0;display:flex}.lab_iEacqW_crumbItem{align-items:center;gap:4px;min-width:0;display:inline-flex}.lab_iEacqW_crumbSep{color:var(--dsw-alias-label-tertiary)}.lab_iEacqW_crumb{border-radius:var(--dsw-radius-sm);max-width:100%;color:var(--dsw-alias-label-tertiary);font:inherit;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;background:0 0;border:none;padding:2px 6px;overflow:hidden}@media (hover:hover){.lab_iEacqW_crumb:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.lab_iEacqW_crumbCurrent{color:var(--dsw-alias-label-primary);font-weight:500}.lab_iEacqW_levelHead{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;min-width:0;display:flex}.lab_iEacqW_levelText{flex-direction:column;flex:200px;gap:2px;min-width:0;display:flex}.lab_iEacqW_levelTitle{overflow-wrap:anywhere;margin:0;font-size:15px;font-weight:500;line-height:22px}.lab_iEacqW_levelMeta{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.lab_iEacqW_levelActions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.lab_iEacqW_guide{border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);text-align:center;text-wrap:balance;padding:24px 12px}";
		const tagId$2 = "@transo/transo-lab-materials/storage.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var storage_module_css_default = {
			"crumb": "lab_iEacqW_crumb",
			"crumbCurrent": "lab_iEacqW_crumbCurrent",
			"crumbItem": "lab_iEacqW_crumbItem",
			"crumbSep": "lab_iEacqW_crumbSep",
			"crumbs": "lab_iEacqW_crumbs",
			"guide": "lab_iEacqW_guide",
			"levelActions": "lab_iEacqW_levelActions",
			"levelHead": "lab_iEacqW_levelHead",
			"levelMeta": "lab_iEacqW_levelMeta",
			"levelText": "lab_iEacqW_levelText",
			"levelTitle": "lab_iEacqW_levelTitle",
			"tree": "lab_iEacqW_tree"
		};
		// src/client/storage.tsx
		/** Four-level storage tree (fridge > cabinet > shelf > position) and the location picker built from it. */
		/** Positions with remaining capacity, in tree order. */
		function freeSlots(tree) {
			const out = [];
			const walk = (nodes) => {
				for (const n of nodes) if (n.kind === "position") {
					const free = (n.capacity ?? 1) - n.occupied;
					if (free > 0) out.push({
						id: n.id,
						path: n.path,
						free
					});
				} else walk(n.children);
			};
			walk(tree);
			return out;
		}
		function slotOptions(tree, allowNone = true) {
			const slots = freeSlots(tree).map((s) => ({
				value: s.id,
				label: s.free > 1 ? `${s.path} (${String(s.free)})` : s.path
			}));
			return allowNone ? [{
				value: "",
				label: "—"
			}, ...slots] : slots;
		}
		const CHILD_KIND = {
			fridge: "cabinet",
			cabinet: "shelf",
			shelf: "position"
		};
		/** The node at the end of an id trail, plus the trail trimmed to the nodes that still exist. */
		function resolveTrail(tree, trail) {
			const out = [];
			let level = tree;
			for (const id of trail) {
				const node = level.find((n) => n.id === id);
				if (node === void 0) break;
				out.push(node);
				level = node.children;
			}
			return out;
		}
		const occupancyOf = (n) => `${String(n.occupied)}/${String(n.capacityTotal)}`;
		/** Child-level hint shown in the empty state: what to add and why. */
		const emptyHint = (parent) => {
			if (parent === void 0) return L("还没有冰箱。先添加一台冰箱，再逐级添加柜、层架和位置。", "No fridge yet. Add a fridge first, then cabinets, shelves and positions.");
			if (parent.kind === "fridge") return L("这台冰箱里还没有柜。添加柜后，再往里加层架。", "No cabinet in this fridge yet. Add one, then shelves inside it.");
			if (parent.kind === "cabinet") return L("这个柜里还没有层架。添加层架后，再往里加位置。", "No shelf in this cabinet yet. Add one, then positions on it.");
			return L("这个层架上还没有位置。位置是样品实际存放的最小单位，可以批量添加。", "No position on this shelf yet. A position is where a sample actually sits; add several at once.");
		};
		function StorageTree({ tree, lab, onPick }) {
			const [dialog, setDialog] = (0, react.useState)(void 0);
			const [trail, setTrail] = (0, react.useState)([]);
			const close = () => {
				setDialog(void 0);
			};
			const nameField = {
				key: "name",
				label: L("名称", "Name"),
				required: true
			};
			const run = async (command, params, success) => {
				const result = await lab.exec(command, params);
				if (!result.ok) return `${result.error.message}`;
				lab.toast(success);
			};
			const chain = resolveTrail(tree, trail);
			const current = chain[chain.length - 1];
			const children = current === void 0 ? tree : current.children;
			const childKind = current === void 0 ? "fridge" : CHILD_KIND[current.kind] ?? "position";
			const childLabel = storageKindLabel(childKind);
			const goTo = (depth) => {
				setTrail(chain.slice(0, depth).map((n) => n.id));
			};
			const rowMenu = (node) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionMenu, {
				label: `${node.name} ${L("更多操作", "More actions")}`,
				items: [{
					id: "edit",
					label: node.kind === "position" ? L("编辑名称与容量", "Edit name and capacity") : L("重命名", "Rename")
				}, {
					id: "remove",
					label: node.children.length > 0 ? L("删除（需先清空下级）", "Delete (empty it first)") : node.occupied > 0 ? L("删除（位置上有样品）", "Delete (holds samples)") : L("删除", "Delete"),
					danger: true,
					disabled: node.children.length > 0 || node.occupied > 0
				}],
				onSelect: (id) => {
					setDialog({
						kind: id === "edit" ? "rename" : "remove",
						node
					});
				}
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: storage_module_css_default.tree,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
						className: storage_module_css_default.crumbs,
						"aria-label": L("存放位置层级", "Storage path"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: cx(storage_module_css_default.crumb, current === void 0 && storage_module_css_default.crumbCurrent),
							"aria-current": current === void 0 ? "location" : void 0,
							onClick: () => {
								goTo(0);
							},
							children: L("全部冰箱", "All fridges")
						}), chain.map((n, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: storage_module_css_default.crumbItem,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: storage_module_css_default.crumbSep,
								"aria-hidden": "true",
								children: "/"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: cx(storage_module_css_default.crumb, i === chain.length - 1 && storage_module_css_default.crumbCurrent),
								"aria-current": i === chain.length - 1 ? "location" : void 0,
								onClick: () => {
									goTo(i + 1);
								},
								children: n.name
							})]
						}, n.id))]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: storage_module_css_default.levelHead,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: storage_module_css_default.levelText,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: storage_module_css_default.levelTitle,
								children: current === void 0 ? L("冰箱", "Fridges") : current.name
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: storage_module_css_default.levelMeta,
								children: current === void 0 ? L(`共 ${String(tree.length)} 台 · 进入冰箱后可管理柜、层架与位置`, `${String(tree.length)} in total · open one to manage cabinets, shelves and positions`) : `${storageKindLabel(current.kind)} · ${L("已占用", "Occupied")} ${occupancyOf(current)}`
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: storage_module_css_default.levelActions,
							children: [
								current !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										onPick(current.id, current.path);
									},
									children: L("查看样品", "View samples")
								}),
								current?.kind === "shelf" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog({
											kind: "positions",
											parent: current
										});
									},
									children: L("批量添加位置", "Add positions in bulk")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: children.length === 0 ? "primary" : "outline",
									icon: icon(ICON.plus, 16),
									onClick: () => {
										setDialog({
											kind: "add",
											parent: current
										});
									},
									children: [L("添加", "Add"), childLabel]
								}),
								current !== void 0 && rowMenu(current)
							]
						})]
					}),
					children.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: storage_module_css_default.guide,
						children: emptyHint(current)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: S.list,
						children: children.map((n) => {
							const leaf = n.kind === "position";
							const below = CHILD_KIND[n.kind];
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
								glyph: icon(leaf ? ICON.archive : ICON.folder, 16),
								title: n.name,
								meta: leaf ? [n.note, n.capacityTotal > 1 ? L(`容量 ${String(n.capacityTotal)}`, `Capacity ${String(n.capacityTotal)}`) : void 0].filter(Boolean).join(" · ") : [below === void 0 ? void 0 : L(`${String(n.children.length)} 个${storageKindLabel(below)}`, `${String(n.children.length)} ${storageKindLabel(below).toLowerCase()}(s)`), n.note].filter(Boolean).join(" · "),
								onClick: () => {
									if (leaf) onPick(n.id, n.path);
									else setTrail([...chain.map((c) => c.id), n.id]);
								},
								label: leaf ? `${L("查看样品", "View samples")} ${n.name}` : `${L("进入", "Open")} ${n.name}`,
								end: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
									tone: n.occupied >= n.capacityTotal && n.capacityTotal > 0 ? "warning" : "neutral",
									children: `${L("已占用", "Occupied")} ${occupancyOf(n)}`
								}), rowMenu(n)] })
							}, n.id);
						})
					}),
					dialog?.kind === "add" && (() => {
						const kind = dialog.parent === void 0 ? "fridge" : CHILD_KIND[dialog.parent.kind] ?? "position";
						const fields = [
							nameField,
							...kind === "position" ? [{
								key: "capacity",
								label: L("容量（个）", "Capacity (items)"),
								kind: "number",
								initial: "1"
							}] : [],
							{
								key: "note",
								label: L("备注", "Note")
							}
						];
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: `${L("添加", "Add")} ${storageKindLabel(kind)}`,
							description: dialog.parent?.path,
							fields,
							submitLabel: L("添加", "Add"),
							onClose: close,
							onSubmit: (values) => run("storage.add", {
								...formParams(values, fields),
								...dialog.parent === void 0 ? {} : { parent: dialog.parent.id }
							}, L("已添加", "Added"))
						});
					})(),
					dialog?.kind === "positions" && (() => {
						const fields = [
							{
								key: "prefix",
								label: L("名称前缀", "Name prefix"),
								required: true,
								initial: "A"
							},
							{
								key: "count",
								label: L("数量", "Count"),
								kind: "number",
								required: true,
								initial: "10"
							},
							{
								key: "capacity",
								label: L("每位容量", "Capacity each"),
								kind: "number",
								initial: "1"
							}
						];
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: L("批量添加位置", "Add positions in bulk"),
							description: dialog.parent.path,
							fields,
							submitLabel: L("添加", "Add"),
							onClose: close,
							onSubmit: (values) => {
								const count = Math.min(Math.max(Math.trunc(Number(values.count)), 1), 200);
								const names = Array.from({ length: count }, (_, i) => `${String(values.prefix)}${String(i + 1)}`);
								return run("storage.add-positions", {
									parent: dialog.parent.id,
									names,
									capacity: values.capacity === "" ? void 0 : Number(values.capacity)
								}, L("已添加", "Added"));
							}
						});
					})(),
					dialog?.kind === "rename" && (() => {
						const fields = [
							{
								...nameField,
								initial: dialog.node.name
							},
							...dialog.node.kind === "position" ? [{
								key: "capacity",
								label: L("容量（个）", "Capacity (items)"),
								kind: "number",
								initial: String(dialog.node.capacity ?? 1)
							}] : [],
							{
								key: "note",
								label: L("备注", "Note"),
								initial: dialog.node.note ?? ""
							}
						];
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: L("编辑", "Edit"),
							description: dialog.node.path,
							fields,
							submitLabel: L("保存", "Save"),
							onClose: close,
							onSubmit: (values) => run("storage.update", {
								id: dialog.node.id,
								...formParams(values, fields)
							}, L("已保存", "Saved"))
						});
					})(),
					dialog?.kind === "remove" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmModal, {
						title: L("删除节点", "Delete node"),
						text: dialog.node.path,
						submitLabel: L("删除", "Delete"),
						onClose: close,
						onConfirm: () => run("storage.remove", { id: dialog.node.id }, L("已删除", "Deleted"))
					})
				]
			});
		}
		// src/client/SamplesView.tsx
		/** Samples: filterable list, bulk actions, detail with lifecycle actions, storage tree. */
		const ALLOWED = {
			store: [
				"registered",
				"in_stock",
				"returned",
				"in_transit"
			],
			dispense: [
				"registered",
				"in_stock",
				"returned"
			],
			transfer: [
				"in_stock",
				"dispensed",
				"in_transit",
				"registered",
				"returned"
			],
			return: ["dispensed", "in_transit"],
			discard: [
				"registered",
				"in_stock",
				"dispensed",
				"in_transit",
				"returned"
			]
		};
		const ACTIONS = [
			"store",
			"dispense",
			"transfer",
			"return",
			"discard"
		];
		function actionFields(action, lab, tree, bulk) {
			const locationLabel = bulk ? L("起始位置（按顺序自动排位）", "Start position (filled in order)") : L("位置", "Position");
			const note = {
				key: "note",
				label: L("备注", "Note"),
				wide: true
			};
			switch (action) {
				case "store": return [{
					key: "location",
					label: locationLabel,
					kind: "select",
					options: slotOptions(tree, false),
					required: true
				}, note];
				case "dispense": return [
					personField(lab.schema, "to", L("领用人", "Recipient"), { required: true }),
					{
						key: "purpose",
						label: L("用途", "Purpose")
					},
					projectField(lab.schema),
					note
				];
				case "transfer": return [
					personField(lab.schema, "to", L("转给（人员）", "To (person)")),
					{
						key: "location",
						label: L("或转入位置", "Or into position"),
						kind: "select",
						options: slotOptions(tree),
						initial: ""
					},
					note
				];
				case "return": return [{
					key: "location",
					label: L("归还入位置（可选）", "Return into position (optional)"),
					kind: "select",
					options: slotOptions(tree),
					initial: ""
				}, note];
				case "discard": return [{
					key: "reason",
					label: L("废弃原因", "Reason"),
					required: true,
					wide: true
				}];
			}
		}
		function SampleDetail({ id, lab, tree, onClose, onOpen }) {
			const query = useQuery(lab, "samples.get", { id });
			const [dialog, setDialog] = (0, react.useState)(void 0);
			const sample = query.data?.sample;
			const types = lab.schema?.customFields.sampleTypes ?? {};
			const close = () => {
				setDialog(void 0);
			};
			const submit = async (command, params, success) => {
				const result = await lab.exec(command, params);
				if (!result.ok) return formatError(result.error);
				lab.toast(success);
			};
			const body = () => {
				if (query.error !== void 0 && sample === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(query.error),
					action: L("重试", "Retry"),
					onAction: query.reload
				});
				if (sample === void 0 || query.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				const { lineage, events } = query.data;
				const customRows = sampleFieldDefs(lab.schema, sample.type).map((d) => [d.label, sample.fields[d.key] === void 0 ? "" : String(sample.fields[d.key])]);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: S.modalBody,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.actions,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
								status: sample.status,
								label: sampleStatusLabel(sample.status)
							}), sample.tags.map((t) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
								tone: "outline",
								children: t
							}, t))]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Kv, { rows: [
							[L("编号", "ID"), sample.id],
							[L("条码", "Barcode"), sample.barcode],
							[L("类型", "Type"), types[sample.type]?.label ?? sample.type],
							[L("位置", "Position"), sample.locationPath],
							[L("持有人", "Holder"), sample.holder],
							[L("项目", "Project"), sample.projectId],
							[L("数量", "Quantity"), sample.quantity === void 0 ? "" : `${String(sample.quantity)} ${sample.unit ?? ""}`],
							[L("备注", "Note"), sample.note],
							[L("废弃原因", "Discard reason"), sample.discardReason],
							...customRows
						] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.actions,
							children: [
								ACTIONS.filter((a) => ALLOWED[a].includes(sample.status)).map((a) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog(a);
									},
									children: actionLabel(a)
								}, a)),
								sample.status !== "discarded" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("derive");
									},
									children: actionLabel("derive")
								}),
								sample.status !== "discarded" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("edit");
									},
									children: L("编辑", "Edit")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setDialog("label");
									},
									children: L("标签", "Label")
								})
							]
						}),
						(lineage.ancestors.length > 0 || lineage.descendants.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
							title: L("衍生关系", "Lineage"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: S.list,
								children: [
									lineage.ancestors.map((a) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
										title: a.name,
										meta: `${a.id} · ${L("上游", "parent")}`,
										onClick: () => {
											onOpen(a.id);
										}
									}, a.id)),
									lineage.descendants.slice(0, 20).map((d) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
										title: d.name,
										meta: `${d.id} · ${L("衍生", "derived")}`,
										onClick: () => {
											onOpen(d.id);
										}
									}, d.id)),
									lineage.descendants.length > 20 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, { title: L(`另有 ${String(lineage.descendants.length - 20)} 个衍生样品`, `${String(lineage.descendants.length - 20)} more derived samples`) })
								]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
							title: L("流转记录", "Circulation log"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Timeline, { events })
						})
					]
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailShell, {
					title: sample?.name ?? id,
					description: sample === void 0 ? void 0 : sample.id,
					onClose,
					children: body()
				}),
				sample !== void 0 && dialog === "label" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelModal, {
					specs: [{
						code: sample.barcode,
						title: sample.name,
						subtitle: sample.id
					}],
					onClose: close
				}),
				sample !== void 0 && dialog !== void 0 && ACTIONS.includes(dialog) && (() => {
					const action = dialog;
					const fields = actionFields(action, lab, tree, false);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: `${actionLabel(action)} · ${sample.name}`,
						fields,
						submitLabel: actionLabel(action),
						onClose: close,
						onSubmit: (values) => submit(`samples.${action}`, {
							id: sample.id,
							...formParams(values, fields)
						}, actionLabel(action))
					});
				})(),
				sample !== void 0 && dialog === "derive" && (() => {
					const fields = [
						{
							key: "count",
							label: L("数量", "Count"),
							kind: "number",
							initial: "1",
							required: true
						},
						{
							key: "name",
							label: L("名称（留空则自动编号）", "Name (blank = numbered)"),
							hint: sample.name
						},
						{
							key: "location",
							label: L("位置（仅数量为 1 时）", "Position (only when count is 1)"),
							kind: "select",
							options: slotOptions(tree),
							initial: ""
						},
						{
							key: "note",
							label: L("备注", "Note"),
							wide: true
						}
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: `${actionLabel("derive")} · ${sample.name}`,
						fields,
						submitLabel: actionLabel("derive"),
						onClose: close,
						onSubmit: (values) => submit("samples.derive", {
							id: sample.id,
							...formParams(values, fields)
						}, actionLabel("derive"))
					});
				})(),
				sample !== void 0 && dialog === "edit" && (() => {
					const fields = [
						{
							key: "name",
							label: L("名称", "Name"),
							initial: sample.name,
							required: true
						},
						{
							key: "quantity",
							label: L("数量", "Quantity"),
							kind: "number",
							initial: sample.quantity === void 0 ? "" : String(sample.quantity)
						},
						{
							key: "unit",
							label: L("单位", "Unit"),
							initial: sample.unit ?? ""
						},
						projectField(lab.schema, { initial: sample.projectId ?? "" }),
						{
							key: "tags",
							label: L("标签（逗号分隔）", "Tags (comma separated)"),
							initial: tagsOf(sample.tags)
						},
						{
							key: "note",
							label: L("备注", "Note"),
							initial: sample.note ?? "",
							wide: true
						},
						...customFormFields(sampleFieldDefs(lab.schema, sample.type), "f.", sample.fields)
					];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("编辑样品", "Edit sample"),
						fields,
						submitLabel: L("保存", "Save"),
						onClose: close,
						onSubmit: (values) => submit("samples.update", {
							id: sample.id,
							...formParams(values, fields)
						}, L("已保存", "Saved"))
					});
				})()
			] });
		}
		function SamplesView({ lab }) {
			const [panel, setPanel] = (0, react.useState)("list");
			const [search, setSearch] = (0, react.useState)("");
			const [q, setQ] = (0, react.useState)("");
			const [status, setStatus] = (0, react.useState)("");
			const [type, setType] = (0, react.useState)("");
			const [place, setPlace] = (0, react.useState)(void 0);
			const [viewName, setViewName] = (0, react.useState)("");
			const [selected, setSelected] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [detail, setDetail] = (0, react.useState)(void 0);
			const [dialog, setDialog] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				const timer = setTimeout(() => {
					setQ(search.trim());
				}, 250);
				return () => {
					clearTimeout(timer);
				};
			}, [search]);
			const list = useQuery(lab, "samples.list", {
				q: q === "" ? void 0 : q,
				status: status === "" ? void 0 : status,
				type: type === "" ? void 0 : type,
				location: place?.id,
				limit: 200
			});
			const treeQuery = useQuery(lab, "storage.tree", {});
			const views = useQuery(lab, "samples.views", {});
			const tree = treeQuery.data?.tree ?? [];
			const types = Object.entries(lab.schema?.customFields.sampleTypes ?? {});
			const items = list.data?.items ?? [];
			const close = () => {
				setDialog(void 0);
			};
			const toggle = (id, on) => {
				setSelected((prev) => {
					const next = new Set(prev);
					if (on) next.add(id);
					else next.delete(id);
					return next;
				});
			};
			const scanOrFilter = async () => {
				if (search.trim() === "") return;
				const result = await lab.exec("scan", { code: search.trim() });
				if (result.ok && result.data.entity === "sample") {
					setDetail(result.data.id);
					setSearch("");
				}
			};
			const submit = async (command, p, success) => {
				const result = await lab.exec(command, p);
				if (!result.ok) return formatError(result.error);
				lab.toast(success);
			};
			const applyView = (name) => {
				setViewName(name);
				const f = (views.data?.views.find((v) => v.name === name))?.filter ?? {};
				setStatus(f.status ?? "");
				setType(f.type ?? "");
				setSearch(f.q ?? "");
				setPlace(void 0);
			};
			const selectedIds = [...selected].filter((id) => items.some((s) => s.id === id));
			const selectedSamples = items.filter((s) => selected.has(s.id));
			const createFields = (v) => {
				const chosen = typeof v.type === "string" && v.type !== "" ? v.type : types[0]?.[0];
				return [
					{
						key: "name",
						label: L("名称", "Name"),
						required: true,
						wide: true
					},
					...types.length > 1 ? [{
						key: "type",
						label: L("类型", "Type"),
						kind: "select",
						options: types.map(([k, d]) => ({
							value: k,
							label: d.label
						})),
						initial: types[0]?.[0] ?? ""
					}] : [],
					{
						key: "count",
						label: L("数量（批量登记）", "Count (bulk register)"),
						kind: "number",
						initial: "1"
					},
					{
						key: "barcode",
						label: L("条码（留空自动生成）", "Barcode (blank = automatic)")
					},
					{
						key: "location",
						label: L("存放位置（数量为 1 时）", "Position (when count is 1)"),
						kind: "select",
						options: slotOptions(tree),
						initial: ""
					},
					projectField(lab.schema),
					{
						key: "quantity",
						label: L("数量/体积", "Quantity"),
						kind: "number"
					},
					{
						key: "unit",
						label: L("单位", "Unit")
					},
					{
						key: "tags",
						label: L("标签（逗号分隔）", "Tags (comma separated)")
					},
					{
						key: "note",
						label: L("备注", "Note"),
						wide: true
					},
					...customFormFields(sampleFieldDefs(lab.schema, chosen), "f.")
				];
			};
			const bulkSubmit = async (action, values, fields) => {
				const p = formParams(values, fields);
				const params2 = {
					ids: selectedIds,
					action,
					...p
				};
				if (action === "store") {
					const slots = freeSlots(tree);
					const start = Math.max(0, slots.findIndex((s) => s.id === values.location));
					const picked = [];
					for (const s of slots.slice(start)) for (let i = 0; i < s.free && picked.length < selectedIds.length; i += 1) picked.push(s.id);
					if (picked.length < selectedIds.length) return L("可用位置不足", "Not enough free positions");
					delete params2.location;
					params2.locations = picked;
				}
				const result = await lab.exec("samples.bulk", params2);
				if (!result.ok) return formatError(result.error);
				const failed = result.data.results.filter((r) => !r.ok);
				if (failed.length > 0) {
					setSelected(new Set(failed.map((f) => f.id)));
					return `${L("部分失败", "Some failed")} (${String(failed.length)}/${String(result.data.results.length)}): ${failed.map((f) => `${f.id}: ${f.error ?? ""}`).join("; ")}`;
				}
				setSelected(/* @__PURE__ */ new Set());
				lab.toast(`${actionLabel(action)} × ${String(result.data.results.length)}`);
			};
			const statusOptions = [{
				value: "",
				label: L("全部", "All")
			}, ...SAMPLE_STATUSES.map((s) => ({
				value: s,
				label: sampleStatusLabel(s)
			}))];
			const listBody = () => {
				if (list.error !== void 0 && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
					text: formatError(list.error),
					action: L("重试", "Retry"),
					onAction: list.reload
				});
				if (list.loading && list.data === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {});
				if (items.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Empty, { text: L("没有符合条件的样品", "No samples match") });
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: S.list,
					children: [items.map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
						lead: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
							className: S.checkOnly,
							checked: selected.has(s.id),
							label: `${L("选择", "Select")} ${s.name}`,
							onChange: (on) => {
								toggle(s.id, on);
							}
						}),
						glyph: sampleTypeIcon(types.find(([k]) => k === s.type)?.[1].icon, s.type),
						title: s.name,
						meta: [
							s.barcode,
							s.locationPath ?? s.holder,
							types.find(([k]) => k === s.type)?.[1].label
						].filter(Boolean).join(" · "),
						end: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTag, {
							status: s.status,
							label: sampleStatusLabel(s.status)
						}),
						onClick: () => {
							setDetail(s.id);
						},
						label: s.name
					}, s.id)), (list.data?.total ?? 0) > items.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: S.hint,
						children: L(`仅显示前 ${String(items.length)} 条，共 ${String(list.data?.total ?? 0)} 条`, `Showing ${String(items.length)} of ${String(list.data?.total ?? 0)}`)
					})]
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: S.view,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PrimaryAction, {
						label: L("登记", "Register"),
						onClick: () => {
							setDialog("create");
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: S.filters,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FilterTabs, {
							label: L("样品视图", "Samples view"),
							value: panel,
							onChange: setPanel,
							options: [{
								value: "list",
								label: L("样品", "Samples")
							}, {
								value: "storage",
								label: L("存储", "Storage")
							}]
						}), panel === "list" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: S.filterDivider,
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FilterTabs, {
							label: L("状态", "Status"),
							value: status,
							onChange: setStatus,
							options: statusOptions
						})] })]
					}),
					panel === "storage" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StorageTree, {
						tree,
						lab,
						onPick: (id, path) => {
							setPlace({
								id,
								path
							});
							setPanel("list");
						}
					}),
					panel === "list" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchField, {
							value: search,
							onChange: setSearch,
							placeholder: L("搜索名称/条码，回车扫码", "Search name/barcode, Enter to scan"),
							label: L("搜索样品", "Search samples"),
							onEnter: () => {
								scanOrFilter();
							},
							more: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MoreMenu, {
								label: L("更多", "More"),
								items: [
									{
										id: "refresh",
										label: L("刷新", "Refresh")
									},
									{
										id: "save",
										label: L("保存当前筛选为视图", "Save filter as view")
									},
									...viewName !== "" ? [{
										id: "delete",
										label: L("删除当前视图", "Delete current view"),
										danger: true
									}] : []
								],
								onSelect: (id) => {
									if (id === "refresh") list.reload();
									else if (id === "save") setDialog("saveView");
									else submit("samples.view-delete", { name: viewName }, L("已删除视图", "View deleted")).then(() => {
										setViewName("");
									});
								}
							})
						}),
						(types.length > 1 || (views.data?.views.length ?? 0) > 0 || place !== void 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.toolbar,
							children: [
								types.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
									value: type,
									label: L("类型", "Type"),
									placeholder: L("全部类型", "All types"),
									onChange: setType,
									options: [{
										value: "",
										label: L("全部类型", "All types")
									}, ...types.map(([k, d]) => ({
										value: k,
										label: d.label
									}))]
								}),
								(views.data?.views.length ?? 0) > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
									value: viewName,
									label: L("筛选视图", "Saved views"),
									placeholder: L("筛选视图", "Saved views"),
									onChange: applyView,
									options: [{
										value: "",
										label: L("无", "None")
									}, ...(views.data?.views ?? []).map((v) => ({
										value: v.name,
										label: v.name
									}))]
								}),
								place !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
									active: true,
									onClick: () => {
										setPlace(void 0);
									},
									"aria-label": L("清除位置筛选", "Clear position filter"),
									children: [place.path, " ×"]
								})
							]
						}),
						selectedIds.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: S.notice,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: S.noticeText,
								children: L(`已选 ${String(selectedIds.length)} 个`, `${String(selectedIds.length)} selected`)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: S.actions,
								children: [
									ACTIONS.map((a) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										disabled: !selectedSamples.every((s) => ALLOWED[a].includes(s.status)),
										onClick: () => {
											setDialog({ bulk: a });
										},
										children: actionLabel(a)
									}, a)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											setDialog("labels");
										},
										children: L("标签", "Labels")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => {
											setSelected(/* @__PURE__ */ new Set());
										},
										children: L("清除", "Clear")
									})
								]
							})]
						}),
						listBody()
					] }),
					detail !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SampleDetail, {
						id: detail,
						lab,
						tree,
						onClose: () => {
							setDetail(void 0);
						},
						onOpen: setDetail
					}),
					dialog === "create" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("登记样品", "Register samples"),
						fields: createFields,
						submitLabel: L("登记", "Register"),
						onClose: close,
						onSubmit: (values, fields) => submit("samples.create", formParams(values, fields), L("已登记", "Registered"))
					}),
					dialog === "saveView" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("保存筛选视图", "Save filter view"),
						fields: [{
							key: "name",
							label: L("视图名称", "View name"),
							required: true
						}],
						submitLabel: L("保存", "Save"),
						onClose: close,
						onSubmit: (values) => submit("samples.view-save", {
							name: values.name,
							filter: {
								status: status || void 0,
								type: type || void 0,
								q: q || void 0
							}
						}, L("已保存视图", "View saved")).then((err) => {
							if (err === void 0) setViewName(String(values.name));
							return err;
						})
					}),
					dialog === "labels" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelModal, {
						specs: selectedSamples.map((s) => ({
							code: s.barcode,
							title: s.name,
							subtitle: s.id
						})),
						onClose: close
					}),
					typeof dialog === "object" && (() => {
						const action = dialog.bulk;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: `${actionLabel(action)} × ${String(selectedIds.length)}`,
							fields: actionFields(action, lab, tree, true),
							submitLabel: actionLabel(action),
							onClose: close,
							onSubmit: (values, fields) => bulkSubmit(action, values, fields)
						});
					})()
				]
			});
		}
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/settings.module.css.mjs
		const css$1 = ".lab_AfUkYq_settings{min-width:0;container:lab_AfUkYq_lab-settings/inline-size}.lab_AfUkYq_layout{flex-direction:column;gap:16px;min-width:0;display:flex}.lab_AfUkYq_nav{scrollbar-width:none;flex:none;gap:4px;min-width:0;display:flex;overflow-x:auto}.lab_AfUkYq_nav::-webkit-scrollbar{display:none}.lab_AfUkYq_navCell{border-radius:var(--dsw-radius-md);height:32px;color:var(--dsw-alias-label-secondary);font:inherit;white-space:nowrap;text-align:start;cursor:pointer;background:0 0;border:none;flex:none;align-items:center;padding:0 12px;display:flex}@media (hover:hover){.lab_AfUkYq_navCell:hover{background:var(--dsw-alias-interactive-bg-hover)}}.lab_AfUkYq_navCellActive{background:var(--dsw-specific-sidebar-nav-item-active);color:var(--dsw-alias-label-primary);font-weight:500}.lab_AfUkYq_content{flex-direction:column;flex:auto;gap:28px;min-width:0;display:flex}.lab_AfUkYq_group{flex-direction:column;gap:2px;min-width:0;display:flex}.lab_AfUkYq_groupHead{justify-content:space-between;align-items:center;gap:12px;min-width:0;display:flex}.lab_AfUkYq_groupText{flex-direction:column;flex:auto;gap:2px;min-width:0;display:flex}.lab_AfUkYq_groupTitle{overflow-wrap:anywhere;font-size:15px;font-weight:500;line-height:22px}.lab_AfUkYq_groupDescription{color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;font-size:12px;line-height:18px}.lab_AfUkYq_groupActions{flex-wrap:wrap;flex:none;justify-content:flex-end;align-items:center;gap:8px;display:flex}.lab_AfUkYq_groupBody{flex-direction:column;min-width:0;display:flex}.lab_AfUkYq_setting{border-bottom:.5px solid var(--dsw-alias-border-l2);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 24px;min-width:0;padding:12px 0;display:flex}.lab_AfUkYq_groupBody>:last-child{border-bottom:none}.lab_AfUkYq_settingText{flex-direction:column;flex:200px;gap:2px;min-width:0;display:flex}.lab_AfUkYq_settingTitle{font-size:14px;line-height:20px}.lab_AfUkYq_settingDescription{color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;font-size:12px;line-height:18px}.lab_AfUkYq_settingControl{flex:none;align-items:center;gap:8px;max-width:100%;display:flex}.lab_AfUkYq_settingInput{width:220px;max-width:100%}.lab_AfUkYq_settingBelow{min-width:0;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;flex:100%}.lab_AfUkYq_addRow{align-items:center;gap:8px;min-width:0;display:flex}.lab_AfUkYq_addInput{width:180px;min-width:0}.lab_AfUkYq_tableWrap{min-width:0;margin-top:4px;overflow-x:auto}.lab_AfUkYq_table{border-collapse:collapse;width:100%;min-width:420px;font-size:13px;line-height:20px}.lab_AfUkYq_table th{border-bottom:.5px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-tertiary);text-align:start;white-space:nowrap;padding:8px 12px 8px 0;font-size:12px;font-weight:400;line-height:18px}.lab_AfUkYq_table td{border-bottom:.5px solid var(--dsw-alias-border-l2);overflow-wrap:anywhere;vertical-align:middle;padding:8px 12px 8px 0}.lab_AfUkYq_table tbody tr:last-child td{border-bottom:none}.lab_AfUkYq_cellNarrow{white-space:nowrap;width:1%}.lab_AfUkYq_cellEnd{text-align:end;padding-right:0}.lab_AfUkYq_tableEmpty{color:var(--dsw-alias-label-tertiary);text-align:center;padding:16px 0}.lab_AfUkYq_mono{color:var(--dsw-alias-label-secondary);font-size:12px}.lab_AfUkYq_empty{color:var(--dsw-alias-label-tertiary);padding:12px 0}@container lab_AfUkYq_lab-settings (width>=600px){.lab_AfUkYq_layout{flex-direction:row;align-items:flex-start;gap:32px}.lab_AfUkYq_nav{flex-direction:column;width:152px;position:sticky;top:0;overflow:visible}.lab_AfUkYq_navCell{height:36px}}.lab_AfUkYq_typeIcon{color:var(--dsw-alias-label-secondary);align-items:center;display:inline-flex}";
		const tagId$1 = "@transo/transo-lab-materials/settings.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var settings_module_css_default = {
			"addInput": "lab_AfUkYq_addInput",
			"addRow": "lab_AfUkYq_addRow",
			"cellEnd": "lab_AfUkYq_cellEnd",
			"cellNarrow": "lab_AfUkYq_cellNarrow",
			"content": "lab_AfUkYq_content",
			"empty": "lab_AfUkYq_empty",
			"group": "lab_AfUkYq_group",
			"groupActions": "lab_AfUkYq_groupActions",
			"groupBody": "lab_AfUkYq_groupBody",
			"groupDescription": "lab_AfUkYq_groupDescription",
			"groupHead": "lab_AfUkYq_groupHead",
			"groupText": "lab_AfUkYq_groupText",
			"groupTitle": "lab_AfUkYq_groupTitle",
			"lab-settings": "lab_AfUkYq_lab-settings",
			"layout": "lab_AfUkYq_layout",
			"mono": "lab_AfUkYq_mono",
			"nav": "lab_AfUkYq_nav",
			"navCell": "lab_AfUkYq_navCell",
			"navCellActive": "lab_AfUkYq_navCellActive",
			"setting": "lab_AfUkYq_setting",
			"settingBelow": "lab_AfUkYq_settingBelow",
			"settingControl": "lab_AfUkYq_settingControl",
			"settingDescription": "lab_AfUkYq_settingDescription",
			"settingInput": "lab_AfUkYq_settingInput",
			"settingText": "lab_AfUkYq_settingText",
			"settingTitle": "lab_AfUkYq_settingTitle",
			"settings": "lab_AfUkYq_settings",
			"table": "lab_AfUkYq_table",
			"tableEmpty": "lab_AfUkYq_tableEmpty",
			"tableWrap": "lab_AfUkYq_tableWrap",
			"typeIcon": "lab_AfUkYq_typeIcon"
		};
		// src/client/SettingsView.tsx
		/** Settings: four categories (General, Reference data, Custom fields, Data tools), in Transo Reasona's Settings-panel vocabulary. */
		const SCOPES = [
			"material",
			"batch",
			"document",
			"equipment"
		];
		const scopeLabel = (s) => ({
			material: L("物料", "Material"),
			batch: L("批次", "Batch"),
			document: L("单据", "Document"),
			equipment: L("设备", "Equipment")
		})[s];
		const categories = () => [
			{
				id: "general",
				label: L("通用", "General")
			},
			{
				id: "reference",
				label: L("基础数据", "Reference data")
			},
			{
				id: "fields",
				label: L("自定义字段", "Custom fields")
			},
			{
				id: "data",
				label: L("数据维护", "Data tools")
			}
		];
		/** A titled group of settings with an optional description and header actions. */
		function Group({ title, description, actions, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: settings_module_css_default.group,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_module_css_default.groupHead,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_module_css_default.groupText,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							className: settings_module_css_default.groupTitle,
							children: title
						}), description !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_module_css_default.groupDescription,
							children: description
						})]
					}), actions !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: settings_module_css_default.groupActions,
						children: actions
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: settings_module_css_default.groupBody,
					children
				})]
			});
		}
		/** One setting: title + description on the left, the control on the right, optional full-width content below. */
		function Setting({ title, description, control, below }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_module_css_default.setting,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_module_css_default.settingText,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_module_css_default.settingTitle,
							children: title
						}), description !== void 0 && description !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_module_css_default.settingDescription,
							children: description
						})]
					}),
					control !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: settings_module_css_default.settingControl,
						children: control
					}),
					below !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: settings_module_css_default.settingBelow,
						children: below
					})
				]
			});
		}
		/** A plain table of rows: muted header, one rule per row, an optional "empty" line. */
		function DataTable({ columns, rows, rowKey, empty, label }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: settings_module_css_default.tableWrap,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
					className: settings_module_css_default.table,
					"aria-label": label,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: columns.map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
						scope: "col",
						className: cx(c.narrow && settings_module_css_default.cellNarrow, c.end && settings_module_css_default.cellEnd),
						children: c.header
					}, c.key)) }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tbody", { children: [rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: columns.map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: cx(c.narrow && settings_module_css_default.cellNarrow, c.end && settings_module_css_default.cellEnd),
						children: c.render(row)
					}, c.key)) }, rowKey(row))), rows.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						colSpan: columns.length,
						className: settings_module_css_default.tableEmpty,
						children: empty
					}) })] })]
				})
			});
		}
		const removeButton = (label, onClick) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
			size: "sm",
			variant: "ghost",
			"aria-label": label,
			icon: icon(ICON.trash, 16),
			onClick
		});
		/** A one-column reference list (people, projects) as a table with an inline add row. */
		function ListTable({ title, description, column, items, placeholder, onSave }) {
			const [draft, setDraft] = (0, react.useState)("");
			const add = async () => {
				const value = draft.trim();
				if (value === "" || items.includes(value)) return;
				await onSave([...items, value]);
				setDraft("");
			};
			const rows = items.map((name, index) => ({
				name,
				index
			}));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
				title,
				description,
				actions: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_module_css_default.addRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
						className: settings_module_css_default.addInput,
						value: draft,
						placeholder,
						"aria-label": title,
						onChange: (event) => {
							setDraft(event.currentTarget.value);
						},
						onKeyDown: (event) => {
							if (event.key === "Enter" && !event.nativeEvent.isComposing) add();
						}
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						size: "sm",
						variant: "outline",
						icon: icon(ICON.plus, 16),
						disabled: draft.trim() === "",
						onClick: () => {
							add();
						},
						children: L("添加", "Add")
					})]
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DataTable, {
					label: title,
					rows,
					rowKey: (r) => r.name,
					empty: L("尚未配置", "Not configured"),
					columns: [
						{
							key: "index",
							header: "#",
							narrow: true,
							render: (r) => String(r.index + 1)
						},
						{
							key: "name",
							header: column,
							render: (r) => r.name
						},
						{
							key: "actions",
							header: "",
							narrow: true,
							end: true,
							render: (r) => removeButton(`${L("移除", "Remove")} ${r.name}`, () => {
								onSave(items.filter((i) => i !== r.name));
							})
						}
					]
				})
			});
		}
		const fieldTypeLabel = (t) => ({
			text: L("文本", "Text"),
			number: L("数字", "Number"),
			date: L("日期", "Date"),
			select: L("选项", "Choice"),
			bool: L("是/否", "Yes/No")
		})[t];
		function SettingsView({ lab, info, operator, onOperator }) {
			const schema = lab.schema;
			const alerts = useQuery(lab, "alerts", {});
			const [category, setCategory] = (0, react.useState)("general");
			const [dialog, setDialog] = (0, react.useState)(void 0);
			const [editType, setEditType] = (0, react.useState)(void 0);
			const [report, setReport] = (0, react.useState)(void 0);
			const close = () => {
				setDialog(void 0);
			};
			const saveConfig = async (name, value, success = L("已保存", "Saved")) => {
				const result = await lab.exec("config.set", {
					name,
					value
				});
				if (!result.ok) return formatError(result.error);
				lab.toast(success);
			};
			const applyPresets = async () => {
				const result = await lab.exec("fields.apply-presets");
				if (result.ok) lab.toast(L("已补全预设类型与字段（不覆盖已有）", "Preset types and fields added (nothing overwritten)"));
				else lab.toast(formatError(result.error));
			};
			const iconField = (typeKey, stored) => ({
				key: "icon",
				label: L("图标", "Icon"),
				kind: "icons",
				wide: true,
				initial: isSampleTypeIcon(stored) ? stored : defaultTypeIcon(typeKey)
			});
			const runDoctor = async (fix) => {
				const result = await lab.exec("doctor", { fix });
				if (result.ok) setReport(result.data);
				else lab.toast(formatError(result.error));
			};
			const exportData = async () => {
				const result = await lab.exec("export");
				if (!result.ok) {
					lab.toast(formatError(result.error));
					return;
				}
				const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = `lab-materials-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
				anchor.click();
				setTimeout(() => {
					URL.revokeObjectURL(url);
				}, 1e4);
			};
			const cf = schema?.customFields;
			const saveFields = (next) => saveConfig("custom-fields", next);
			const expiringDays = alerts.data?.expiringDays ?? 30;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_module_css_default.settings,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_module_css_default.layout,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("nav", {
							className: settings_module_css_default.nav,
							"aria-label": L("设置分类", "Settings categories"),
							children: categories().map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: cx(settings_module_css_default.navCell, category === c.id && settings_module_css_default.navCellActive),
								"aria-current": category === c.id ? "page" : void 0,
								onClick: () => {
									setCategory(c.id);
								},
								children: c.label
							}, c.id))
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_module_css_default.content,
							children: [
								category === "general" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
										title: L("操作人", "Operator"),
										description: L("写入审计记录，用来区分谁做了什么。", "Written to the audit trail to tell who did what."),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("操作人姓名", "Operator name"),
											description: L("不做权限控制；只保存在本机浏览器。", "No permission checks; stored in this browser only."),
											control: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
												className: settings_module_css_default.settingInput,
												value: operator,
												placeholder: info?.operator ?? "",
												"aria-label": L("操作人", "Operator"),
												onChange: (event) => {
													onOperator(event.currentTarget.value);
												}
											})
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
										title: L("数据位置", "Data location"),
										description: L("所有数据以 JSON 文件保存在本机，可直接备份或用命令行读写。", "Everything is stored as local JSON files; back it up or use the CLI to read and write it."),
										children: info === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, { text: L("无法读取插件信息", "Plugin info is unavailable") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
												title: L("数据目录", "Data directory"),
												description: L("在插件配置中设置 dataDir，或设置环境变量 LAB_MATERIALS_DATA_DIR 可更换位置。", "Change it with the dataDir plugin option or the LAB_MATERIALS_DATA_DIR environment variable."),
												below: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.PathLabel, { path: info.dataDir })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
												title: L("存放位置索引", "Storage index"),
												description: L("冰箱 / 柜 / 层架 / 位置 四级树，在「样品 → 存放位置」中维护。", "The fridge / cabinet / shelf / position tree is maintained under Samples → Storage."),
												below: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "config/storage-tree.json" })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
												title: L("命令行", "Command line"),
												description: L("供脚本与 Agent 调用，输出统一的 JSON。", "For scripts and agents; prints a uniform JSON envelope."),
												below: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: `node ${info.cli}` })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
												title: L("技能", "Skills"),
												description: info.skills.join(", ")
											})
										] })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
										title: L("效期预警", "Expiry alert"),
										description: L("批次临近到期时在物料页提醒。", "Batches close to expiry are flagged on the Materials tab."),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("提前预警天数", "Warning lead time"),
											description: L(`批次到期前 ${String(expiringDays)} 天开始预警`, `Warn ${String(expiringDays)} days before a batch expires`),
											control: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												size: "sm",
												variant: "outline",
												onClick: () => {
													setDialog("alerts");
												},
												children: L("编辑", "Edit")
											})
										})
									})
								] }),
								category === "reference" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListTable, {
									title: L("人员", "People"),
									description: L("用于样品持有人、设备使用人等下拉选择。", "Options for sample holders, equipment users and similar pickers."),
									column: L("姓名", "Name"),
									items: schema?.people ?? [],
									placeholder: L("姓名", "Name"),
									onSave: async (next) => {
										await saveConfig("people", { people: next });
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListTable, {
									title: L("项目", "Projects"),
									description: L("项目代码用于标记样品、领用与设备使用的归属。", "Project codes tag the owner of samples, stock issues and equipment use."),
									column: L("项目代码", "Project code"),
									items: schema?.projects ?? [],
									placeholder: L("项目代码", "Project code"),
									onSave: async (next) => {
										await saveConfig("projects", { projects: next });
									}
								})] }),
								category === "fields" && cf !== void 0 && (() => {
									const fieldRows = [...Object.entries(cf.sampleTypes).flatMap(([key, def]) => def.fields.map((f) => ({
										id: `type:${key}:${f.key}`,
										scope: `${L("样品", "Sample")} · ${def.label}`,
										def: f,
										remove: () => {
											saveFields({
												...cf,
												sampleTypes: {
													...cf.sampleTypes,
													[key]: {
														...def,
														fields: def.fields.filter((x) => x.key !== f.key)
													}
												}
											});
										}
									}))), ...SCOPES.flatMap((scope) => cf[scope].map((f) => ({
										id: `${scope}:${f.key}`,
										scope: scopeLabel(scope),
										def: f,
										remove: () => {
											saveFields({
												...cf,
												[scope]: cf[scope].filter((x) => x.key !== f.key)
											});
										}
									})))];
									const typeRows = Object.entries(cf.sampleTypes).map(([key, def]) => ({
										key,
										label: def.label,
										icon: def.icon,
										count: def.fields.length
									}));
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
										title: L("样品类型", "Sample types"),
										description: L("每种样品类型可以有自己的字段。点一行的编辑可以更换图标。", "Each sample type can carry its own fields. Edit a row to change its icon."),
										actions: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											size: "sm",
											variant: "outline",
											icon: icon(ICON.plus, 16),
											onClick: () => {
												setDialog("typeAdd");
											},
											children: L("新增样品类型", "Add sample type")
										}),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DataTable, {
											label: L("样品类型", "Sample types"),
											rows: typeRows,
											rowKey: (r) => r.key,
											empty: L("尚无样品类型", "No sample types"),
											columns: [
												{
													key: "icon",
													header: L("图标", "Icon"),
													narrow: true,
													render: (r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: settings_module_css_default.typeIcon,
														children: sampleTypeIcon(r.icon, r.key, 18)
													})
												},
												{
													key: "label",
													header: L("名称", "Name"),
													render: (r) => r.label
												},
												{
													key: "key",
													header: L("标识", "Key"),
													render: (r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: settings_module_css_default.mono,
														children: r.key
													})
												},
												{
													key: "count",
													header: L("字段数", "Fields"),
													narrow: true,
													render: (r) => String(r.count)
												},
												{
													key: "actions",
													header: "",
													narrow: true,
													end: true,
													render: (r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
														size: "sm",
														variant: "ghost",
														"aria-label": `${L("编辑", "Edit")} ${r.label}`,
														icon: icon(ICON.edit, 16),
														onClick: () => {
															setEditType(r.key);
														}
													})
												}
											]
										})
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Group, {
										title: L("自定义字段", "Custom fields"),
										description: L("适用于样品类型、物料、批次、单据和设备；删除字段不会迁移已有数据。", "Apply to sample types, materials, batches, documents and equipment; deleting a field does not migrate existing data."),
										actions: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											size: "sm",
											variant: "outline",
											onClick: () => {
												applyPresets();
											},
											children: L("补全预设字段", "Add preset fields")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											size: "sm",
											variant: "outline",
											icon: icon(ICON.plus, 16),
											onClick: () => {
												setDialog("fieldAdd");
											},
											children: L("新增字段", "Add field")
										})] }),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DataTable, {
											label: L("自定义字段", "Custom fields"),
											rows: fieldRows,
											rowKey: (r) => r.id,
											empty: L("还没有自定义字段", "No custom fields yet"),
											columns: [
												{
													key: "scope",
													header: L("适用对象", "Applies to"),
													render: (r) => r.scope
												},
												{
													key: "label",
													header: L("名称", "Label"),
													render: (r) => r.def.label
												},
												{
													key: "key",
													header: L("标识", "Key"),
													render: (r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: settings_module_css_default.mono,
														children: r.def.key
													})
												},
												{
													key: "type",
													header: L("类型", "Type"),
													render: (r) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
														tone: "neutral",
														children: fieldTypeLabel(r.def.type)
													})
												},
												{
													key: "detail",
													header: L("单位 / 选项", "Unit / choices"),
													render: (r) => [r.def.unit, r.def.options?.join(" / ")].filter(Boolean).join(" ") || "—"
												},
												{
													key: "required",
													header: L("必填", "Required"),
													narrow: true,
													render: (r) => r.def.required === true ? L("是", "Yes") : "—"
												},
												{
													key: "actions",
													header: "",
													narrow: true,
													end: true,
													render: (r) => removeButton(`${L("删除", "Delete")} ${r.def.label}`, r.remove)
												}
											]
										})
									})] });
								})(),
								category === "data" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Group, {
									title: L("数据维护", "Data tools"),
									description: L("检查文件完整性、修复索引，或导出全部数据。", "Check file integrity, repair indexes or export everything."),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("检查完整性", "Check integrity"),
											description: L("只读检查，列出引用丢失、重复编号等问题。", "Read-only: lists broken references, duplicate numbers and similar problems."),
											control: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												size: "sm",
												variant: "outline",
												onClick: () => {
													runDoctor(false);
												},
												children: L("检查", "Check")
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("检查并修复", "Check and fix"),
											description: L("自动修复能安全修复的问题。", "Fixes whatever can be repaired safely."),
											control: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												size: "sm",
												variant: "outline",
												onClick: () => {
													runDoctor(true);
												},
												children: L("检查并修复", "Check and fix")
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("导出数据", "Export data"),
											description: L("下载包含全部记录的 JSON 文件。", "Download one JSON file with every record."),
											control: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												size: "sm",
												variant: "outline",
												icon: icon(ICON.download, 16),
												onClick: () => {
													exportData();
												},
												children: L("导出 JSON", "Export JSON")
											})
										}),
										report !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Setting, {
											title: L("检查结果", "Result"),
											below: report.issues.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, { text: L("数据完整，没有发现问题", "No problems found") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, { text: `${L("发现问题", "Problems")} (${String(report.issues.length)}): ${report.issues.slice(0, 10).map((i) => `${i.check} ${i.id}: ${i.message}${i.fixed === true ? ` (${L("已修复", "fixed")})` : ""}`).join("; ")}` })
										})
									]
								})
							]
						})]
					}),
					dialog === "alerts" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("效期预警", "Expiry alert"),
						fields: [{
							key: "days",
							label: L("提前天数", "Days ahead"),
							kind: "number",
							initial: String(alerts.data?.expiringDays ?? 30),
							required: true
						}],
						submitLabel: L("保存", "Save"),
						onClose: close,
						onSubmit: (values) => saveConfig("alerts", { expiringDays: Number(values.days) })
					}),
					dialog === "typeAdd" && cf !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
						title: L("新增样品类型", "Add sample type"),
						fields: [
							{
								key: "key",
								label: L("标识（字母数字下划线）", "Key (letters, digits, underscore)"),
								required: true
							},
							{
								key: "label",
								label: L("名称", "Label"),
								required: true
							},
							iconField("general", "vial")
						],
						submitLabel: L("添加", "Add"),
						onClose: close,
						onSubmit: (values) => saveFields({
							...cf,
							sampleTypes: {
								...cf.sampleTypes,
								[String(values.key).trim()]: {
									label: String(values.label).trim(),
									icon: SAMPLE_TYPE_ICONS.find((k) => k === values.icon) ?? "vial",
									fields: []
								}
							}
						})
					}),
					editType !== void 0 && cf?.sampleTypes[editType] !== void 0 && (() => {
						const def = cf.sampleTypes[editType];
						if (def === void 0) return null;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: L("编辑样品类型", "Edit sample type"),
							description: editType,
							fields: [{
								key: "label",
								label: L("名称", "Label"),
								required: true,
								initial: def.label
							}, iconField(editType, def.icon)],
							submitLabel: L("保存", "Save"),
							onClose: () => {
								setEditType(void 0);
							},
							onSubmit: (values) => saveFields({
								...cf,
								sampleTypes: {
									...cf.sampleTypes,
									[editType]: {
										...def,
										label: String(values.label).trim(),
										icon: SAMPLE_TYPE_ICONS.find((k) => k === values.icon) ?? "vial"
									}
								}
							})
						});
					})(),
					dialog === "fieldAdd" && cf !== void 0 && (() => {
						const scopes = [...Object.entries(cf.sampleTypes).map(([k, d]) => ({
							value: `type:${k}`,
							label: `${L("样品", "Sample")} · ${d.label}`
						})), ...SCOPES.map((sc) => ({
							value: sc,
							label: scopeLabel(sc)
						}))];
						const fields = (v) => [
							{
								key: "scope",
								label: L("适用对象", "Applies to"),
								kind: "select",
								options: scopes,
								initial: scopes[0]?.value ?? ""
							},
							{
								key: "key",
								label: L("标识（字母数字下划线）", "Key (letters, digits, underscore)"),
								required: true
							},
							{
								key: "label",
								label: L("显示名称", "Label"),
								required: true
							},
							{
								key: "type",
								label: L("类型", "Type"),
								kind: "select",
								options: [
									"text",
									"number",
									"date",
									"select",
									"bool"
								].map((t) => ({
									value: t,
									label: t
								})),
								initial: "text"
							},
							...v.type === "select" ? [{
								key: "options",
								label: L("选项（逗号分隔）", "Options (comma separated)"),
								required: true,
								wide: true
							}] : [],
							...v.type === "number" ? [{
								key: "unit",
								label: L("单位", "Unit")
							}] : [],
							{
								key: "required",
								label: L("必填", "Required"),
								kind: "bool"
							}
						];
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormModal, {
							title: L("新增字段", "Add field"),
							fields,
							submitLabel: L("添加", "Add"),
							onClose: close,
							onSubmit: (values) => {
								const def = {
									key: String(values.key).trim(),
									label: String(values.label).trim(),
									type: values.type,
									...values.required === true ? { required: true } : {},
									...values.type === "select" ? { options: String(values.options ?? "").split(",").map((o) => o.trim()).filter(Boolean) } : {},
									...values.type === "number" && String(values.unit ?? "").trim() !== "" ? { unit: String(values.unit).trim() } : {}
								};
								const scope = String(values.scope);
								if (scope.startsWith("type:")) {
									const typeKey = scope.slice(5);
									const current = cf.sampleTypes[typeKey];
									if (current === void 0) return Promise.resolve(L("样品类型不存在", "Unknown sample type"));
									return saveFields({
										...cf,
										sampleTypes: {
											...cf.sampleTypes,
											[typeKey]: {
												...current,
												fields: [...current.fields, def]
											}
										}
									});
								}
								const key = scope;
								return saveFields({
									...cf,
									[key]: [...cf[key], def]
								});
							}
						});
					})()
				]
			});
		}
		// src/client/LabPanel.tsx
		/** Right-sidebar panel: tab navigation, shared LabApi, SSE-driven refresh and the toast host. */
		const OPERATOR_KEY = "transo-lab-materials.operator";
		const READ_ONLY = /^(search|scan|alerts|info|export|schema|doctor)$|\.(list|get|history|tree|views|usage|maintenance|tx)$/;
		function loadOperator() {
			try {
				return window.localStorage.getItem(OPERATOR_KEY) ?? "";
			} catch {
				return "";
			}
		}
		function LabPanel(_props) {
			/** In the main-column page the page owns scrolling, padding and the surface; in the sidebar pane the panel does. */
			const { page } = (0, react.useContext)(LayoutContext);
			const [tab, setTab] = (0, react.useState)("samples");
			const [visited, setVisited] = (0, react.useState)(/* @__PURE__ */ new Set(["samples"]));
			const [info, setInfo] = (0, react.useState)(void 0);
			const [infoFailed, setInfoFailed] = (0, react.useState)(false);
			const [operator, setOperatorState] = (0, react.useState)(loadOperator);
			const [schema, setSchema] = (0, react.useState)(void 0);
			const [schemaError, setSchemaError] = (0, react.useState)(void 0);
			const [rev, setRev] = (0, react.useState)(0);
			const [toast, setToast] = (0, react.useState)(void 0);
			const operatorRef = (0, react.useRef)(operator);
			operatorRef.current = operator;
			const bump = (0, react.useCallback)(() => {
				setRev((n) => n + 1);
			}, []);
			const notify = (0, react.useCallback)((text) => {
				setToast((prev) => ({
					id: (prev?.id ?? 0) + 1,
					text
				}));
			}, []);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				fetchInfo(controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					if (result === void 0) setInfoFailed(true);
					else setInfo(result);
				});
				return () => {
					controller.abort();
				};
			}, []);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				callCommand("schema", {}, operatorRef.current, controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					if (result.ok) {
						setSchema(result.data);
						setSchemaError(void 0);
					} else setSchemaError(formatError(result.error));
				});
				return () => {
					controller.abort();
				};
			}, [rev]);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				let timer;
				let pending;
				const connect = (delay) => {
					consumeEvents(controller.signal, (event) => {
						if (event.type !== "changed") return;
						if (pending !== void 0) clearTimeout(pending);
						pending = setTimeout(bump, 150);
					}).then(() => {
						if (!controller.signal.aborted) timer = setTimeout(() => {
							connect(Math.min(delay * 2, 15e3));
						}, delay);
					}, () => {
						if (!controller.signal.aborted) timer = setTimeout(() => {
							connect(Math.min(delay * 2, 15e3));
						}, delay);
					});
				};
				connect(1e3);
				return () => {
					controller.abort();
					if (timer !== void 0) clearTimeout(timer);
					if (pending !== void 0) clearTimeout(pending);
				};
			}, [bump]);
			const setOperator = (0, react.useCallback)((value) => {
				setOperatorState(value);
				try {
					window.localStorage.setItem(OPERATOR_KEY, value);
				} catch {}
			}, []);
			const effectiveOperator = operator.trim() !== "" ? operator.trim() : info?.operator ?? "";
			const lab = (0, react.useMemo)(() => {
				const exec = async (command, params = {}) => {
					const result = await callCommand(command, params, operatorRef.current);
					if (result.ok && !READ_ONLY.test(command)) bump();
					return result;
				};
				return {
					rev,
					operator: effectiveOperator,
					schema,
					exec,
					act: async (command, params = {}, success) => {
						const result = await exec(command, params);
						if (!result.ok) {
							notify(formatError(result.error));
							return;
						}
						if (success !== void 0) notify(success);
						return result.data;
					},
					toast: notify
				};
			}, [
				rev,
				effectiveOperator,
				schema,
				bump,
				notify
			]);
			const select = (next) => {
				setTab(next);
				setVisited((prev) => prev.has(next) ? prev : new Set(prev).add(next));
			};
			const tabs = [
				{
					id: "samples",
					label: L("样品", "Samples")
				},
				{
					id: "materials",
					label: L("物料", "Materials")
				},
				{
					id: "equipment",
					label: L("设备", "Equipment")
				},
				{
					id: "settings",
					label: L("设置", "Settings")
				}
			];
			const views = {
				samples: () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SamplesView, { lab }),
				materials: () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MaterialsView, { lab }),
				equipment: () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EquipmentView, { lab }),
				settings: () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsView, {
					lab,
					info,
					operator,
					onOperator: setOperator
				})
			};
			const ready = schema !== void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: page ? `${panel_module_css_default.root} ${panel_module_css_default.page}` : panel_module_css_default.root,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: panel_module_css_default.nav,
						role: "tablist",
						"aria-label": L("实验室物料管理", "Lab materials"),
						children: tabs.map((t) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: tab === t.id ? `${panel_module_css_default.tab} ${panel_module_css_default.tabActive}` : panel_module_css_default.tab,
							role: "tab",
							"aria-selected": tab === t.id,
							onClick: () => {
								select(t.id);
							},
							children: t.label
						}, t.id))
					}),
					infoFailed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, { text: L("无法连接插件服务（host 未加载？）", "Cannot reach the plugin host (is it loaded?)") }),
					schemaError !== void 0 && !ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Notice, {
						text: schemaError,
						action: L("重试", "Retry"),
						onAction: bump
					}),
					!ready && schemaError === void 0 && !infoFailed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {}),
					ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: panel_module_css_default.body,
						role: "tabpanel",
						children: tabs.filter((t) => visited.has(t.id)).map((t) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: tab === t.id ? panel_module_css_default.body : panel_module_css_default.hidden,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActiveContext.Provider, {
								value: tab === t.id,
								children: views[t.id]()
							})
						}, t.id))
					}),
					toast !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						onDone: () => {
							setToast(void 0);
						}
					}, toast.id)
				]
			});
		}
		// \0lab-css:/Users/huliang/Desktop/deepseek-harness/transo-ex-lab-materials/src/client/page.module.css.mjs
		const css = ".lab_E5qetq_page{width:100%;min-width:0;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px;line-height:1.6;display:flex;overflow:hidden;container:lab_E5qetq_lab-page/inline-size}.lab_E5qetq_listPane{flex-direction:column;flex:1;min-width:0;min-height:0;display:flex}.lab_E5qetq_scroll{scrollbar-gutter:stable;flex:1;min-height:0;overflow:auto}.lab_E5qetq_content{box-sizing:border-box;max-width:960px;margin:0 auto;padding:0 clamp(24px,4vw,48px) 48px}.lab_E5qetq_heading{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px;padding-top:28px;display:flex}[data-platform=darwin] .lab_E5qetq_heading{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}.lab_E5qetq_heading h1{flex:0 auto;min-width:0;max-width:100%;margin:0;font-size:20px;font-weight:500;line-height:28px}.lab_E5qetq_headingActions{white-space:nowrap;flex:none;align-items:center;gap:16px;display:flex}.lab_E5qetq_detailHost{border-left:.5px solid var(--dsw-alias-border-l4);background:var(--dsw-alias-bg-base);flex-direction:column;flex:0 0 47%;min-width:0;min-height:0;display:flex}.lab_E5qetq_detailHost[hidden]{display:none}@container lab_E5qetq_lab-page (width<=760px){.lab_E5qetq_hasDetail .lab_E5qetq_listPane{display:none}.lab_E5qetq_detailHost{border-left:0;flex-basis:100%}.lab_E5qetq_content{padding-inline:20px}}";
		const tagId = "@transo/transo-lab-materials/page.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@transo/transo-lab-materials";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var page_module_css_default = {
			"content": "lab_E5qetq_content",
			"detailHost": "lab_E5qetq_detailHost",
			"hasDetail": "lab_E5qetq_hasDetail",
			"heading": "lab_E5qetq_heading",
			"headingActions": "lab_E5qetq_headingActions",
			"lab-page": "lab_E5qetq_lab-page",
			"listPane": "lab_E5qetq_listPane",
			"page": "lab_E5qetq_page",
			"scroll": "lab_E5qetq_scroll"
		};
		// src/client/LabPage.tsx
		/** Main-column page opened from the left sidebar's panel list: the Tasks page's layout around the lab panel. */
		function LabPage() {
			const [actionHost, setActionHost] = (0, react.useState)(null);
			const [detailHost, setDetailHost] = (0, react.useState)(null);
			const [detailOpen, setDetailOpen] = (0, react.useState)(false);
			const setOpen = (0, react.useCallback)((open) => {
				setDetailOpen(open);
			}, []);
			const layout = (0, react.useMemo)(() => ({
				page: true,
				actionHost,
				detailHost,
				setDetailOpen: setOpen
			}), [
				actionHost,
				detailHost,
				setOpen
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: detailOpen ? `${page_module_css_default.page} ${page_module_css_default.hasDetail}` : page_module_css_default.page,
				"aria-label": L("实验室物料", "Lab materials"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: page_module_css_default.listPane,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: page_module_css_default.scroll,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: page_module_css_default.content,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: page_module_css_default.heading,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", { children: L("实验室物料", "Lab materials") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: page_module_css_default.headingActions,
									ref: setActionHost
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LayoutContext.Provider, {
								value: layout,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabPanel, {})
							})]
						})
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: page_module_css_default.detailHost,
					ref: setDetailHost,
					hidden: !detailOpen
				})]
			});
		}
		// src/client/index.ts
		/** Client Cordis plugin entry: registers the right-sidebar "Lab" tab and its body. */
		const TAB_KIND = "transo-lab-materials";
		/** Id shared by the left-sidebar entry and the main-column page it opens. */
		const PANEL_ID = "transo-lab-materials";
		/** Directly below Plugins (order 0); other first-party entries start at 20. */
		const PANEL_ORDER = 10;
		const name = "transo-lab-materials-client";
		const inject = ["slots", "sidebarRightTabs"];
		function PanelIcon({ size }) {
			return icon(ICON.archive, typeof size === "number" ? size : 18);
		}
		function GuideIcon() {
			return (0, react.createElement)("span", null, icon(ICON.data, 18));
		}
		/**
		* Mount the Lab tab in the right sidebar of Transo Reasona Web and Desktop clients.
		* @param ctx - browser Cordis context with `slots` and `sidebarRightTabs`.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.sidebarRightTabs.register({
				id: PACKAGE_ID,
				kind: TAB_KIND,
				priority: "extension",
				title: () => L("实验室", "Lab"),
				keepMounted: true,
				guide: [{
					id: "open",
					order: 70,
					title: () => L("实验室物料", "Lab materials"),
					description: () => L("样品、物料与设备的本地管理", "Local management of samples, materials and equipment"),
					icon: GuideIcon
				}]
			}), "transo-lab-materials: sidebar tab");
			ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
				name: "sidebar.right.pane.tab",
				key: PACKAGE_ID,
				inject: (sessionId) => ({ sessionId })
			}, LabPanel)), "transo-lab-materials: sidebar body");
			ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({
				name: "main",
				key: PANEL_ID
			}, LabPage)), "transo-lab-materials: main page");
			ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: PANEL_ORDER,
				label: () => L("实验室", "Lab")
			}, PanelIcon)), "transo-lab-materials: sidebar entry");
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
