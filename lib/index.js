import { z } from "zod";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, readdirSync, watch } from "node:fs";
import { appendFile, mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
// src/core/errors.ts
var LabError = class extends Error {
	code;
	constructor(code, message) {
		super(message);
		this.name = "LabError";
		this.code = code;
	}
};
function invalid(message) {
	throw new LabError("invalid", message);
}
function notFound(entity, id) {
	throw new LabError("not_found", `${entity} not found: ${id}`);
}
function badState(message) {
	throw new LabError("state", message);
}
function conflict(message) {
	throw new LabError("conflict", message);
}
var Params = class {
	raw;
	constructor(raw = {}) {
		this.raw = raw;
	}
	has(key) {
		const v = this.raw[key];
		return v !== void 0 && v !== null && v !== "";
	}
	str(key) {
		const v = this.raw[key];
		if (v === void 0 || v === null || v === "") return void 0;
		if (typeof v === "string") return v.trim();
		if (typeof v === "number" || typeof v === "boolean") return String(v);
		return invalid(`parameter "${key}" must be a string`);
	}
	req(key) {
		const v = this.str(key);
		if (v === void 0) return invalid(`missing required parameter "${key}"`);
		return v;
	}
	num(key) {
		const v = this.raw[key];
		if (v === void 0 || v === null || v === "") return void 0;
		const n = typeof v === "number" ? v : Number(v);
		if (!Number.isFinite(n)) return invalid(`parameter "${key}" must be a number`);
		return n;
	}
	reqNum(key) {
		const v = this.num(key);
		if (v === void 0) return invalid(`missing required parameter "${key}"`);
		return v;
	}
	bool(key) {
		const v = this.raw[key];
		if (typeof v === "boolean") return v;
		if (typeof v === "string") return [
			"true",
			"1",
			"yes",
			"y"
		].includes(v.toLowerCase());
		return false;
	}
	list(key) {
		const v = this.raw[key];
		if (v === void 0 || v === null || v === "") return [];
		if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
		return String(v).split(",").map((x) => x.trim()).filter(Boolean);
	}
	obj(key) {
		const v = this.raw[key];
		if (v === void 0 || v === null || v === "") return {};
		if (typeof v === "string") {
			try {
				const parsed = JSON.parse(v);
				if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) return parsed;
			} catch {
				return invalid(`parameter "${key}" must be a JSON object`);
			}
			return invalid(`parameter "${key}" must be a JSON object`);
		}
		if (typeof v === "object" && !Array.isArray(v)) return v;
		return invalid(`parameter "${key}" must be an object`);
	}
	oneOf(key, allowed) {
		const v = this.str(key);
		if (v === void 0) return void 0;
		if (!allowed.includes(v)) return invalid(`parameter "${key}" must be one of: ${allowed.join(", ")}`);
		return v;
	}
	reqDate(key) {
		const v = this.isoDate(key);
		if (v === void 0) return invalid(`missing required parameter "${key}"`);
		return v;
	}
	isoDate(key) {
		const v = this.str(key);
		if (v === void 0) return void 0;
		const t = Date.parse(v);
		if (Number.isNaN(t)) return invalid(`parameter "${key}" must be an ISO date or datetime`);
		return v;
	}
};
const COLLECTIONS = [
	"samples",
	"materials",
	"batches",
	"stock-tx",
	"approvals",
	"equipment",
	"maintenance",
	"usage",
	"reservations"
];
const LOCK_STALE_MS = 3e4;
const LOCK_WAIT_MS = 1e4;
const ENV_DATA_DIR = "LAB_MATERIALS_DATA_DIR";
function defaultDataDir() {
	return join(homedir(), ".transo", "lab-materials");
}
function resolveDataDir(explicit, configured) {
	const picked = [
		explicit,
		process.env[ENV_DATA_DIR],
		configured
	].find((v) => typeof v === "string" && v.trim() !== "");
	return resolve(picked?.trim() ?? defaultDataDir());
}
function nowIso() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function sleep(ms) {
	return new Promise((res) => setTimeout(res, ms));
}
function isMissing(error) {
	return typeof error === "object" && error !== null && error.code === "ENOENT";
}
function safeId(id) {
	if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)) throw new LabError("invalid", `illegal id: ${id}`);
	return id;
}
var LabStore = class {
	dir;
	lockDir;
	held = new AsyncLocalStorage();
	queue = Promise.resolve();
	initialized = false;
	constructor(dir) {
		this.dir = resolve(dir);
		this.lockDir = join(this.dir, ".lock");
	}
	path(...parts) {
		return join(this.dir, ...parts);
	}
	async init() {
		if (this.initialized) return;
		await mkdir(this.dir, { recursive: true });
		await Promise.all([
			...COLLECTIONS.map((c) => mkdir(this.path(c), { recursive: true })),
			mkdir(this.path("config"), { recursive: true }),
			mkdir(this.path("events"), { recursive: true })
		]);
		await this.tx(async () => {
			const meta = await this.readJson(this.path("meta.json"));
			if (meta === void 0) await this.writeJson(this.path("meta.json"), {
				schema: 1,
				createdAt: nowIso(),
				counters: {}
			});
			else if (meta.schema > 1) throw new LabError("state", `data directory schema ${String(meta.schema)} is newer than supported ${String(1)}`);
		});
		this.initialized = true;
	}
	async tx(fn) {
		if (this.held.getStore() === true) return fn();
		const run = async () => {
			await this.acquire();
			try {
				return await this.held.run(true, fn);
			} finally {
				await rm(this.lockDir, {
					recursive: true,
					force: true
				});
			}
		};
		const next = this.queue.then(run, run);
		this.queue = next.catch(() => void 0);
		return next;
	}
	async acquire() {
		const deadline = Date.now() + LOCK_WAIT_MS;
		for (;;) try {
			await mkdir(this.lockDir);
			return;
		} catch (error) {
			if (error.code !== "EEXIST") throw error;
			try {
				const info = await stat(this.lockDir);
				if (Date.now() - info.mtimeMs > LOCK_STALE_MS) {
					await rm(this.lockDir, {
						recursive: true,
						force: true
					});
					continue;
				}
			} catch (statError) {
				if (isMissing(statError)) continue;
				throw statError;
			}
			if (Date.now() > deadline) throw new LabError("locked", "data directory is locked by another process");
			await sleep(20 + Math.floor(Math.random() * 30));
		}
	}
	async readJson(file) {
		let text;
		try {
			text = await readFile(file, "utf8");
		} catch (error) {
			if (isMissing(error)) return void 0;
			throw error;
		}
		try {
			return JSON.parse(text);
		} catch {
			throw new LabError("io", `invalid JSON in ${file}`);
		}
	}
	async writeJson(file, value) {
		await this.writeText(file, `${JSON.stringify(value, null, 2)}\n`);
	}
	async writeText(file, text) {
		const tmp = `${file}.${String(process.pid)}.${randomBytes(4).toString("hex")}.tmp`;
		await writeFile(tmp, text, "utf8");
		await rename(tmp, file);
	}
	async get(coll, id) {
		return this.readJson(this.path(coll, `${safeId(id)}.json`));
	}
	async list(coll) {
		let names;
		try {
			names = await readdir(this.path(coll));
		} catch (error) {
			if (isMissing(error)) return [];
			throw error;
		}
		const rows = await Promise.all(names.filter((n) => n.endsWith(".json")).map((n) => this.readJson(this.path(coll, n))));
		const present = [];
		for (const r of rows) if (r !== void 0) present.push(r);
		return present.sort((a, b) => a.id.localeCompare(b.id));
	}
	async put(coll, rec) {
		await this.writeJson(this.path(coll, `${safeId(rec.id)}.json`), rec);
		return rec;
	}
	async remove(coll, id) {
		await rm(this.path(coll, `${safeId(id)}.json`), { force: true });
	}
	async nextSeq(key) {
		const file = this.path("meta.json");
		const meta = await this.readJson(file) ?? {
			schema: 1,
			createdAt: nowIso(),
			counters: {}
		};
		const next = (meta.counters[key] ?? 0) + 1;
		meta.counters[key] = next;
		await this.writeJson(file, meta);
		return next;
	}
	async counters() {
		return (await this.readJson(this.path("meta.json")))?.counters ?? {};
	}
	async newId(prefix, width) {
		const seq = await this.nextSeq(prefix);
		return `${prefix}-${String(seq).padStart(width, "0")}`;
	}
	async getConfig(name, fallback) {
		return await this.readJson(this.path("config", `${safeId(name)}.json`)) ?? fallback;
	}
	async setConfig(name, value) {
		await this.writeJson(this.path("config", `${safeId(name)}.json`), value);
	}
	async readText(rel) {
		try {
			return await readFile(this.path(rel), "utf8");
		} catch (error) {
			if (isMissing(error)) return void 0;
			throw error;
		}
	}
	async putText(rel, text) {
		await this.writeText(this.path(rel), text);
	}
	async removeText(rel) {
		await rm(this.path(rel), { force: true });
	}
	async appendEvent(input) {
		const ts = input.ts ?? nowIso();
		const event = {
			...input,
			id: `EV-${ts.replace(/\D/g, "").slice(0, 17)}-${randomBytes(2).toString("hex")}`,
			ts
		};
		await appendFile(this.path("events", `${ts.slice(0, 7)}.jsonl`), `${JSON.stringify(event)}\n`, "utf8");
		return event;
	}
	async queryEvents(q = {}) {
		let names;
		try {
			names = (await readdir(this.path("events"))).filter((n) => n.endsWith(".jsonl")).sort();
		} catch (error) {
			if (isMissing(error)) return [];
			throw error;
		}
		const sinceMonth = q.since?.slice(0, 7);
		const untilMonth = q.until?.slice(0, 7);
		const out = [];
		for (const name of names) {
			const month = name.slice(0, 7);
			if (sinceMonth !== void 0 && month < sinceMonth || untilMonth !== void 0 && month > untilMonth) continue;
			const text = await readFile(this.path("events", name), "utf8");
			for (const line of text.split("\n")) {
				if (line.trim() === "") continue;
				let ev;
				try {
					ev = JSON.parse(line);
				} catch {
					continue;
				}
				if (q.entity !== void 0 && ev.entity !== q.entity) continue;
				if (q.entityId !== void 0 && ev.entityId !== q.entityId) continue;
				if (q.action !== void 0 && ev.action !== q.action) continue;
				if (q.operator !== void 0 && ev.operator !== q.operator) continue;
				if (q.since !== void 0 && ev.ts < q.since) continue;
				if (q.until !== void 0 && ev.ts > q.until) continue;
				out.push(ev);
			}
		}
		out.sort((a, b) => a.ts === b.ts ? b.id.localeCompare(a.id) : b.ts.localeCompare(a.ts));
		return out.slice(0, q.limit ?? 200);
	}
	watch(onChange, delayMs = 150) {
		let timer;
		let watcher;
		try {
			watcher = watch(this.dir, { recursive: true }, (_event, name) => {
				const file = typeof name === "string" ? name : "";
				if (file.startsWith(".lock") || file.endsWith(".tmp")) return;
				if (timer !== void 0) clearTimeout(timer);
				timer = setTimeout(onChange, delayMs);
				timer.unref();
			});
			watcher.on("error", () => void 0);
		} catch {
			watcher = void 0;
		}
		return () => {
			if (timer !== void 0) clearTimeout(timer);
			watcher?.close();
		};
	}
};
function stamp(operator, extra) {
	const ts = nowIso();
	return {
		...extra,
		createdAt: ts,
		updatedAt: ts,
		createdBy: operator
	};
}
function touch(rec) {
	rec.updatedAt = nowIso();
	return rec;
}
// src/core/context.ts
function page(rows, limit, offset) {
	const start = offset ?? 0;
	return {
		items: rows.slice(start, start + (limit ?? 500)),
		total: rows.length
	};
}
function matchText(q, ...values) {
	if (q === void 0 || q === "") return true;
	const needle = q.toLowerCase();
	return values.some((v) => {
		if (v === void 0 || v === null) return false;
		return (typeof v === "object" ? JSON.stringify(v) : String(v)).toLowerCase().includes(needle);
	});
}
function sortByUpdated(rows) {
	return rows.sort((a, b) => a.updatedAt === b.updatedAt ? b.id.localeCompare(a.id) : b.updatedAt.localeCompare(a.updatedAt));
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
// src/core/fields.ts
const text = (key, label) => ({
	key,
	label,
	type: "text"
});
const date = (key, label) => ({
	key,
	label,
	type: "date"
});
const num = (key, label, unit) => ({
	key,
	label,
	type: "number",
	...unit === void 0 ? {} : { unit }
});
const pick = (key, label, options) => ({
	key,
	label,
	type: "select",
	options
});
/** Ready-made sample types and fields; every field is optional so registering stays quick. */
const PRESET_CUSTOM_FIELDS = {
	sampleTypes: {
		general: {
			label: "通用",
			icon: "vial",
			fields: []
		},
		serum: {
			label: "血清",
			icon: "droplet",
			fields: [
				num("volume", "体积", "mL"),
				pick("hemolysis", "溶血情况", [
					"无",
					"轻度",
					"中度",
					"重度"
				]),
				date("collectedAt", "采集日期")
			]
		},
		plasma: {
			label: "血浆",
			icon: "droplets",
			fields: [
				num("volume", "体积", "mL"),
				pick("anticoagulant", "抗凝剂", [
					"EDTA",
					"肝素",
					"枸橼酸钠"
				]),
				date("collectedAt", "采集日期")
			]
		},
		tissue: {
			label: "组织",
			icon: "microscope",
			fields: [
				text("species", "物种"),
				text("organ", "器官"),
				pick("preservation", "保存方式", [
					"液氮",
					"-80℃",
					"福尔马林",
					"RNAlater"
				]),
				date("collectedAt", "采集日期")
			]
		},
		cell: {
			label: "细胞",
			icon: "cell",
			fields: [
				text("cellLine", "细胞系"),
				num("passage", "代次"),
				num("cellCount", "细胞数", "万"),
				text("medium", "培养基")
			]
		},
		dna: {
			label: "DNA",
			icon: "dna",
			fields: [
				num("concentration", "浓度", "ng/µL"),
				num("volume", "体积", "µL"),
				num("purity", "纯度 A260/280")
			]
		},
		rna: {
			label: "RNA",
			icon: "pipette",
			fields: [
				num("concentration", "浓度", "ng/µL"),
				num("volume", "体积", "µL"),
				num("rin", "RIN")
			]
		},
		protein: {
			label: "蛋白",
			icon: "molecule",
			fields: [
				num("concentration", "浓度", "mg/mL"),
				num("volume", "体积", "µL"),
				text("buffer", "缓冲液")
			]
		}
	},
	material: [
		text("casNo", "CAS 号"),
		pick("hazardClass", "危险类别", [
			"无",
			"易燃",
			"腐蚀",
			"有毒",
			"氧化",
			"易制毒"
		]),
		pick("storageCondition", "储存条件", [
			"常温",
			"2-8℃",
			"-20℃",
			"-80℃",
			"避光"
		])
	],
	batch: [num("purity", "纯度", "%"), text("coaNo", "质检单号")],
	document: [text("usage", "用途")],
	equipment: [
		text("assetNo", "资产编号"),
		date("calibrationDue", "校准到期"),
		num("calibrationCycle", "校准周期", "月")
	]
};
const DEFAULT_CUSTOM_FIELDS = PRESET_CUSTOM_FIELDS;
/** Add the preset types and fields missing from `current`. Existing fields and a valid icon are kept.
*  An icon that is not in the current set is replaced, so names from an older icon set do not all collapse into one glyph. */
function mergePresets(current) {
	const missing = (have, want) => [...have, ...want.filter((w) => !have.some((h) => h.key === w.key))];
	const sampleTypes = { ...current.sampleTypes };
	for (const [key, preset] of Object.entries(PRESET_CUSTOM_FIELDS.sampleTypes)) {
		const have = sampleTypes[key];
		const icon = isSampleTypeIcon(have?.icon) ? have.icon : preset.icon ?? defaultTypeIcon(key);
		sampleTypes[key] = have === void 0 ? preset : {
			...have,
			icon,
			fields: missing(have.fields, preset.fields)
		};
	}
	return {
		sampleTypes,
		material: missing(current.material, PRESET_CUSTOM_FIELDS.material),
		batch: missing(current.batch, PRESET_CUSTOM_FIELDS.batch),
		document: missing(current.document, PRESET_CUSTOM_FIELDS.document),
		equipment: missing(current.equipment, PRESET_CUSTOM_FIELDS.equipment)
	};
}
const FIELD_TYPES = [
	"text",
	"number",
	"date",
	"select",
	"bool"
];
const KEY_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
function validateFieldDefs(defs, where) {
	if (!Array.isArray(defs)) return invalid(`${where}: fields must be an array`);
	const seen = /* @__PURE__ */ new Set();
	return defs.map((raw, i) => {
		if (typeof raw !== "object" || raw === null) return invalid(`${where}[${String(i)}]: field must be an object`);
		const d = raw;
		const key = typeof d.key === "string" ? d.key : "";
		if (!KEY_RE.test(key)) return invalid(`${where}[${String(i)}]: invalid field key "${key}"`);
		if (seen.has(key)) return invalid(`${where}: duplicate field key "${key}"`);
		seen.add(key);
		const type = d.type;
		if (!FIELD_TYPES.includes(type)) return invalid(`${where}.${key}: type must be one of ${FIELD_TYPES.join(", ")}`);
		const options = Array.isArray(d.options) ? d.options.map(String) : void 0;
		if (type === "select" && (options === void 0 || options.length === 0)) return invalid(`${where}.${key}: select needs options`);
		return {
			key,
			label: typeof d.label === "string" && d.label !== "" ? d.label : key,
			type,
			...d.required === true ? { required: true } : {},
			...options !== void 0 ? { options } : {},
			...typeof d.unit === "string" && d.unit !== "" ? { unit: d.unit } : {}
		};
	});
}
function validateCustomFieldsConfig(raw) {
	if (typeof raw !== "object" || raw === null) return invalid("custom-fields config must be an object");
	const c = raw;
	const typesRaw = c.sampleTypes ?? DEFAULT_CUSTOM_FIELDS.sampleTypes;
	if (typeof typesRaw !== "object" || typesRaw === null || Array.isArray(typesRaw)) return invalid("sampleTypes must be an object");
	const sampleTypes = {};
	for (const [key, value] of Object.entries(typesRaw)) {
		if (!KEY_RE.test(key)) return invalid(`invalid sample type key "${key}"`);
		const v = value ?? {};
		const icon = isSampleTypeIcon(v.icon) ? v.icon : defaultTypeIcon(key);
		sampleTypes[key] = {
			label: typeof v.label === "string" && v.label !== "" ? v.label : key,
			icon,
			fields: validateFieldDefs(v.fields ?? [], `sampleTypes.${key}`)
		};
	}
	if (Object.keys(sampleTypes).length === 0) sampleTypes.general = {
		label: "通用",
		icon: "vial",
		fields: []
	};
	return {
		sampleTypes,
		material: validateFieldDefs(c.material ?? [], "material"),
		batch: validateFieldDefs(c.batch ?? [], "batch"),
		document: validateFieldDefs(c.document ?? [], "document"),
		equipment: validateFieldDefs(c.equipment ?? [], "equipment")
	};
}
async function loadCustomFields(store) {
	return validateCustomFieldsConfig(await store.getConfig("custom-fields", DEFAULT_CUSTOM_FIELDS));
}
function coerceFields(defs, input, existing = {}) {
	const out = { ...existing };
	const known = new Set(defs.map((d) => d.key));
	for (const key of Object.keys(input)) if (!known.has(key)) return invalid(`unknown custom field "${key}"`);
	for (const d of defs) {
		if (!(d.key in input)) continue;
		const v = input[d.key];
		if (v === null || v === "" || v === void 0) {
			delete out[d.key];
			continue;
		}
		switch (d.type) {
			case "text":
				out[d.key] = String(v);
				break;
			case "number": {
				const n = typeof v === "number" ? v : Number(v);
				if (!Number.isFinite(n)) return invalid(`field "${d.key}" must be a number`);
				out[d.key] = n;
				break;
			}
			case "date": {
				const s = String(v);
				if (Number.isNaN(Date.parse(s))) return invalid(`field "${d.key}" must be a date`);
				out[d.key] = s;
				break;
			}
			case "select": {
				const s = String(v);
				if (!(d.options ?? []).includes(s)) return invalid(`field "${d.key}" must be one of: ${(d.options ?? []).join(", ")}`);
				out[d.key] = s;
				break;
			}
			case "bool": out[d.key] = v === true || v === "true" || v === "1" || v === 1;
		}
	}
	for (const d of defs) if (d.required === true && out[d.key] === void 0) return invalid(`field "${d.key}" is required`);
	return out;
}
// src/core/materials.ts
const EPS$1 = 1e-9;
function round(n) {
	return Math.round(n * 1e9) / 1e9;
}
function toBase(m, qty, unit) {
	if (!(qty > 0) && qty !== 0) return invalid("quantity must be a number");
	if (unit === void 0 || unit === m.baseUnit) return qty;
	const u = m.units.find((x) => x.name === unit);
	if (u === void 0) return invalid(`unit "${unit}" is not defined for ${m.code}; known: ${[m.baseUnit, ...m.units.map((x) => x.name)].join(", ")}`);
	return round(qty * u.factor);
}
async function getMaterial(ctx, idOrCode) {
	const direct = await ctx.store.get("materials", idOrCode);
	if (direct !== void 0) return direct;
	const hit = (await ctx.store.list("materials")).find((m) => m.code === idOrCode);
	if (hit === void 0) return notFound("material", idOrCode);
	return hit;
}
async function getBatch(ctx, idOrBarcode) {
	const direct = await ctx.store.get("batches", idOrBarcode);
	if (direct !== void 0) return direct;
	const hit = (await ctx.store.list("batches")).find((b) => b.barcode === idOrBarcode);
	if (hit === void 0) return notFound("batch", idOrBarcode);
	return hit;
}
function parseUnits(raw, baseUnit) {
	if (raw === void 0) return [];
	if (!Array.isArray(raw)) return invalid("units must be an array of {name, factor}");
	const names = /* @__PURE__ */ new Set([baseUnit]);
	return raw.map((item) => {
		const u = item;
		const name = typeof u.name === "string" ? u.name.trim() : "";
		const factor = Number(u.factor);
		if (name === "" || !(factor > 0)) return invalid("each unit needs a name and a positive factor (base units per 1 unit)");
		if (names.has(name)) return invalid(`duplicate unit "${name}"`);
		names.add(name);
		return {
			name,
			factor
		};
	});
}
async function createMaterial(ctx, input) {
	return ctx.store.tx(async () => {
		if (input.code.trim() === "" || input.name.trim() === "" || input.baseUnit.trim() === "") return invalid("code, name and baseUnit are required");
		if ((await ctx.store.list("materials")).some((m) => m.code === input.code.trim())) return conflict(`material code already exists: ${input.code}`);
		const cfg = await loadCustomFields(ctx.store);
		const id = await ctx.store.newId("MAT", 4);
		const m = stamp(ctx.operator, {
			id,
			code: input.code.trim(),
			name: input.name.trim(),
			baseUnit: input.baseUnit.trim(),
			units: parseUnits(input.units, input.baseUnit.trim()),
			critical: input.critical === true,
			minStock: input.minStock ?? 0,
			status: "active",
			fields: coerceFields(cfg.material, input.fields ?? {}),
			...input.category !== void 0 ? { category: input.category } : {},
			...input.shelfLifeDays !== void 0 ? { shelfLifeDays: input.shelfLifeDays } : {},
			...input.supplier !== void 0 ? { supplier: input.supplier } : {},
			...input.note !== void 0 ? { note: input.note } : {}
		});
		await ctx.store.put("materials", m);
		await ctx.store.appendEvent({
			entity: "material",
			entityId: id,
			action: "create",
			operator: ctx.operator,
			data: { code: m.code }
		});
		return m;
	});
}
async function updateMaterial(ctx, idOrCode, patch) {
	return ctx.store.tx(async () => {
		const m = await getMaterial(ctx, idOrCode);
		if (patch.name !== void 0) m.name = patch.name;
		if (patch.category !== void 0) m.category = patch.category;
		if (patch.units !== void 0) m.units = parseUnits(patch.units, m.baseUnit);
		if (patch.critical !== void 0) m.critical = patch.critical;
		if (patch.minStock !== void 0) m.minStock = patch.minStock;
		if (patch.shelfLifeDays !== void 0) m.shelfLifeDays = patch.shelfLifeDays;
		if (patch.supplier !== void 0) m.supplier = patch.supplier;
		if (patch.note !== void 0) m.note = patch.note;
		if (patch.status !== void 0) m.status = patch.status;
		if (patch.fields !== void 0) m.fields = coerceFields((await loadCustomFields(ctx.store)).material, patch.fields, m.fields);
		await ctx.store.put("materials", touch(m));
		await ctx.store.appendEvent({
			entity: "material",
			entityId: m.id,
			action: "update",
			operator: ctx.operator
		});
		return m;
	});
}
async function listMaterials(ctx, f) {
	const [mats, batches] = await Promise.all([ctx.store.list("materials"), ctx.store.list("batches")]);
	return page(sortByUpdated(mats.map((m) => {
		const live = batches.filter((b) => b.materialId === m.id && b.status === "active");
		const stock = round(live.reduce((s, b) => s + b.qty, 0));
		const exp = live.map((b) => b.expiry).filter((x) => x !== void 0).sort()[0];
		return {
			...m,
			stock,
			batchCount: live.length,
			...exp !== void 0 ? { nextExpiry: exp } : {},
			low: m.minStock > 0 && stock < m.minStock
		};
	}).filter((r) => (f.category === void 0 || r.category === f.category) && (f.critical === void 0 || r.critical === f.critical) && (f.status === void 0 || r.status === f.status) && (f.lowOnly !== true || r.low) && matchText(f.q, r.id, r.code, r.name, r.category, r.supplier, r.fields))), f.limit, f.offset);
}
async function listBatches(ctx, f) {
	const matId = f.material === void 0 ? void 0 : (await getMaterial(ctx, f.material)).id;
	const horizon = f.expiringDays === void 0 ? void 0 : new Date(Date.now() + f.expiringDays * 864e5).toISOString().slice(0, 10);
	return page(sortByUpdated((await ctx.store.list("batches")).filter((b) => (matId === void 0 || b.materialId === matId) && (f.status === void 0 || b.status === f.status) && (horizon === void 0 || b.expiry !== void 0 && b.expiry.slice(0, 10) <= horizon) && matchText(f.q, b.id, b.barcode, b.lotNo, b.supplier, b.locationText, b.fields))), f.limit, f.offset);
}
async function writeTx(ctx, batch, m, type, qtyBase, unit, inputQty, extra) {
	const cfg = await loadCustomFields(ctx.store);
	batch.qty = round(batch.qty + qtyBase);
	if (batch.qty < -1e-9) return badState(`insufficient stock in ${batch.id}`);
	if (batch.qty <= EPS$1) {
		batch.qty = 0;
		batch.status = type === "scrap" ? "scrapped" : "depleted";
	} else if (batch.status !== "active") batch.status = "active";
	const id = await ctx.store.newId("TX", 6);
	const tx = stamp(ctx.operator, {
		id,
		batchId: batch.id,
		materialId: m.id,
		type,
		qty: qtyBase,
		unit,
		inputQty,
		balanceAfter: batch.qty,
		fields: coerceFields(cfg.document, extra.fields ?? {}),
		...extra.projectId !== void 0 ? { projectId: extra.projectId } : {},
		...extra.ref !== void 0 ? { ref: extra.ref } : {},
		...extra.note !== void 0 ? { note: extra.note } : {},
		...extra.approvalId !== void 0 ? { approvalId: extra.approvalId } : {}
	});
	await ctx.store.put("stock-tx", tx);
	await ctx.store.put("batches", touch(batch));
	await ctx.store.appendEvent({
		entity: "batch",
		entityId: batch.id,
		action: type,
		operator: ctx.operator,
		note: extra.note,
		data: {
			txId: id,
			qty: qtyBase,
			unit: m.baseUnit,
			balanceAfter: batch.qty,
			projectId: extra.projectId
		}
	});
	return tx;
}
async function receive(ctx, input) {
	return ctx.store.tx(async () => {
		const m = await getMaterial(ctx, input.material);
		if (m.status !== "active") return badState(`material ${m.code} is inactive`);
		if (!(input.qty > 0)) return invalid("qty must be greater than 0");
		if (input.lotNo.trim() === "") return invalid("lotNo is required");
		const base = toBase(m, input.qty, input.unit);
		const batches = await ctx.store.list("batches");
		let batch = batches.find((b) => b.materialId === m.id && b.lotNo === input.lotNo.trim());
		const created = batch === void 0;
		if (batch === void 0) {
			const cfg = await loadCustomFields(ctx.store);
			const id = await ctx.store.newId("BAT", 6);
			const barcode = input.barcode ?? id;
			if (batches.some((b) => b.barcode === barcode || b.id === barcode)) return conflict(`barcode already in use: ${barcode}`);
			let expiry = input.expiry;
			if (expiry === void 0 && input.mfgDate !== void 0 && m.shelfLifeDays !== void 0) expiry = new Date(Date.parse(input.mfgDate) + m.shelfLifeDays * 864e5).toISOString().slice(0, 10);
			batch = stamp(ctx.operator, {
				id,
				barcode,
				materialId: m.id,
				lotNo: input.lotNo.trim(),
				qty: 0,
				initialQty: 0,
				status: "active",
				fields: coerceFields(cfg.batch, input.fields ?? {}),
				...input.supplier !== void 0 ? { supplier: input.supplier } : m.supplier !== void 0 ? { supplier: m.supplier } : {},
				...input.mfgDate !== void 0 ? { mfgDate: input.mfgDate } : {},
				...expiry !== void 0 ? { expiry } : {},
				...input.location !== void 0 ? { locationText: input.location } : {}
			});
		} else {
			if (input.fields !== void 0) batch.fields = coerceFields((await loadCustomFields(ctx.store)).batch, input.fields, batch.fields);
			if (input.expiry !== void 0) batch.expiry = input.expiry;
			if (input.location !== void 0) batch.locationText = input.location;
		}
		batch.initialQty = round(batch.initialQty + base);
		const tx = await writeTx(ctx, batch, m, "receive", base, input.unit ?? m.baseUnit, input.qty, {
			projectId: input.project,
			ref: input.ref,
			note: input.note,
			fields: input.docFields
		});
		return {
			batch,
			tx,
			created
		};
	});
}
async function updateBatch(ctx, idOrBarcode, patch) {
	return ctx.store.tx(async () => {
		const b = await getBatch(ctx, idOrBarcode);
		if (patch.expiry !== void 0) b.expiry = patch.expiry;
		if (patch.location !== void 0) b.locationText = patch.location;
		if (patch.supplier !== void 0) b.supplier = patch.supplier;
		if (patch.fields !== void 0) b.fields = coerceFields((await loadCustomFields(ctx.store)).batch, patch.fields, b.fields);
		await ctx.store.put("batches", touch(b));
		await ctx.store.appendEvent({
			entity: "batch",
			entityId: b.id,
			action: "update",
			operator: ctx.operator
		});
		return b;
	});
}
function isExpired(b) {
	return b.expiry !== void 0 && b.expiry.slice(0, 10) < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
async function pickBatch(ctx, input, m, baseQty) {
	if (input.batch !== void 0) return getBatch(ctx, input.batch);
	const pick = (await ctx.store.list("batches")).filter((b) => b.materialId === m.id && b.status === "active" && b.qty + EPS$1 >= baseQty && (input.allowExpired === true || !isExpired(b))).sort((a, b) => (a.expiry ?? "9999").localeCompare(b.expiry ?? "9999") || a.id.localeCompare(b.id))[0];
	if (pick === void 0) return badState(`no single batch of ${m.code} has ${String(baseQty)} ${m.baseUnit} available; specify a batch or reduce the quantity`);
	return pick;
}
function assertIssuable(batch, m, baseQty, allowExpired) {
	if (batch.status !== "active") badState(`batch ${batch.id} is ${batch.status}`);
	if (!allowExpired && isExpired(batch)) badState(`batch ${batch.id} expired on ${batch.expiry ?? ""}`);
	if (batch.qty + EPS$1 < baseQty) badState(`insufficient stock in ${batch.id}: ${String(batch.qty)} ${m.baseUnit} available`);
}
async function issue(ctx, input) {
	return ctx.store.tx(async () => {
		if (input.batch === void 0 && input.material === void 0) return invalid("batch or material is required");
		if (!(input.qty > 0)) return invalid("qty must be greater than 0");
		const m = input.batch !== void 0 ? await ctx.store.get("materials", (await getBatch(ctx, input.batch)).materialId) : await getMaterial(ctx, input.material);
		if (m === void 0) return notFound("material", input.material ?? "");
		const base = toBase(m, input.qty, input.unit);
		const batch = await pickBatch(ctx, input, m, base);
		if (batch.materialId !== m.id) return invalid("batch does not belong to the material");
		assertIssuable(batch, m, base, input.allowExpired === true);
		if (m.critical) {
			const id = await ctx.store.newId("APR", 4);
			const approval = stamp(ctx.operator, {
				id,
				kind: "issue",
				status: "pending",
				materialId: m.id,
				batchId: batch.id,
				qty: base,
				unit: input.unit ?? m.baseUnit,
				inputQty: input.qty,
				fields: coerceFields((await loadCustomFields(ctx.store)).document, input.docFields ?? {}),
				...input.project !== void 0 ? { projectId: input.project } : {},
				...input.note !== void 0 ? { note: input.note } : {}
			});
			await ctx.store.put("approvals", approval);
			await ctx.store.appendEvent({
				entity: "approval",
				entityId: id,
				action: "request",
				operator: ctx.operator,
				toStatus: "pending",
				data: {
					batchId: batch.id,
					materialId: m.id,
					qty: base
				}
			});
			return {
				status: "pending_approval",
				approval
			};
		}
		return {
			status: "issued",
			batch,
			tx: await writeTx(ctx, batch, m, "issue", -base, input.unit ?? m.baseUnit, input.qty, {
				projectId: input.project,
				note: input.note,
				fields: input.docFields
			})
		};
	});
}
async function listApprovals(ctx, f) {
	return page(sortByUpdated((await ctx.store.list("approvals")).filter((a) => (f.status === void 0 || a.status === f.status) && (f.material === void 0 || a.materialId === f.material))), f.limit, void 0);
}
async function decideApproval(ctx, id, decision, reason) {
	return ctx.store.tx(async () => {
		const a = await ctx.store.get("approvals", id);
		if (a === void 0) return notFound("approval", id);
		if (a.status !== "pending") return badState(`approval ${id} is already ${a.status}`);
		if (decision === "rejected" && reason === void 0) return invalid("reason is required to reject");
		a.status = decision;
		a.decidedBy = ctx.operator;
		a.decidedAt = (/* @__PURE__ */ new Date()).toISOString();
		if (reason !== void 0) a.reason = reason;
		let tx;
		let batch;
		if (decision === "approved") {
			const m = await ctx.store.get("materials", a.materialId);
			batch = await ctx.store.get("batches", a.batchId);
			if (m === void 0 || batch === void 0) return notFound("batch", a.batchId);
			assertIssuable(batch, m, a.qty, false);
			tx = await writeTx(ctx, batch, m, "issue", -a.qty, a.unit, a.inputQty, {
				projectId: a.projectId,
				note: a.note,
				approvalId: a.id,
				fields: a.fields
			});
			a.txId = tx.id;
		}
		await ctx.store.put("approvals", touch(a));
		await ctx.store.appendEvent({
			entity: "approval",
			entityId: id,
			action: decision === "approved" ? "approve" : "reject",
			operator: ctx.operator,
			fromStatus: "pending",
			toStatus: decision,
			note: reason
		});
		return {
			approval: a,
			...tx !== void 0 ? { tx } : {},
			...batch !== void 0 ? { batch } : {}
		};
	});
}
async function returnStock(ctx, input) {
	return ctx.store.tx(async () => {
		const batch = await getBatch(ctx, input.batch);
		const m = await ctx.store.get("materials", batch.materialId);
		if (m === void 0) return notFound("material", batch.materialId);
		if (batch.status === "scrapped") return badState(`batch ${batch.id} is scrapped`);
		if (!(input.qty > 0)) return invalid("qty must be greater than 0");
		const base = toBase(m, input.qty, input.unit);
		const txs = (await ctx.store.list("stock-tx")).filter((t) => t.batchId === batch.id);
		const issued = txs.filter((t) => t.type === "issue").reduce((s, t) => s - t.qty, 0);
		const returned = txs.filter((t) => t.type === "return").reduce((s, t) => s + t.qty, 0);
		if (base > issued - returned + EPS$1) return badState(`cannot return more than was issued: ${String(round(issued - returned))} ${m.baseUnit} outstanding`);
		return {
			batch,
			tx: await writeTx(ctx, batch, m, "return", base, input.unit ?? m.baseUnit, input.qty, {
				projectId: input.project,
				note: input.note,
				fields: input.docFields
			})
		};
	});
}
async function stocktake(ctx, input) {
	return ctx.store.tx(async () => {
		const batch = await getBatch(ctx, input.batch);
		const m = await ctx.store.get("materials", batch.materialId);
		if (m === void 0) return notFound("material", batch.materialId);
		if (batch.status === "scrapped") return badState(`batch ${batch.id} is scrapped`);
		if (!(input.counted >= 0)) return invalid("counted must be 0 or greater");
		const diff = round(toBase(m, input.counted, input.unit) - batch.qty);
		return {
			batch,
			tx: await writeTx(ctx, batch, m, "stocktake", diff, input.unit ?? m.baseUnit, input.counted, { note: input.note }),
			diff
		};
	});
}
async function scrap(ctx, input) {
	return ctx.store.tx(async () => {
		if (input.reason.trim() === "") return invalid("reason is required");
		const batch = await getBatch(ctx, input.batch);
		const m = await ctx.store.get("materials", batch.materialId);
		if (m === void 0) return notFound("material", batch.materialId);
		if (batch.status === "scrapped") return badState(`batch ${batch.id} is already scrapped`);
		const base = input.qty === void 0 ? batch.qty : toBase(m, input.qty, input.unit);
		if (!(base > 0)) return badState("nothing to scrap");
		if (base > batch.qty + EPS$1) return badState(`cannot scrap more than on hand: ${String(batch.qty)} ${m.baseUnit}`);
		const tx = await writeTx(ctx, batch, m, "scrap", -base, m.baseUnit, base, { note: input.reason });
		if (batch.qty === 0) batch.status = "scrapped";
		await ctx.store.put("batches", batch);
		return {
			batch,
			tx
		};
	});
}
async function listTx(ctx, f) {
	const matId = f.material === void 0 ? void 0 : (await getMaterial(ctx, f.material)).id;
	const batchId = f.batch === void 0 ? void 0 : (await getBatch(ctx, f.batch)).id;
	return page(sortByUpdated((await ctx.store.list("stock-tx")).filter((t) => (matId === void 0 || t.materialId === matId) && (batchId === void 0 || t.batchId === batchId) && (f.type === void 0 || t.type === f.type) && (f.project === void 0 || t.projectId === f.project))), f.limit, void 0);
}
async function computeAlerts(ctx, expiringDays) {
	const cfg = await ctx.store.getConfig("alerts", { expiringDays: 30 });
	const days = expiringDays ?? cfg.expiringDays;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const horizon = new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
	const [mats, batches, approvals] = await Promise.all([
		ctx.store.list("materials"),
		ctx.store.list("batches"),
		ctx.store.list("approvals")
	]);
	const live = batches.filter((b) => b.status === "active");
	return {
		expiringDays: days,
		expired: live.filter((b) => b.expiry !== void 0 && b.expiry.slice(0, 10) < today),
		expiring: live.filter((b) => b.expiry !== void 0 && b.expiry.slice(0, 10) >= today && b.expiry.slice(0, 10) <= horizon),
		lowStock: mats.filter((m) => m.status === "active" && m.minStock > 0).map((m) => ({
			material: m,
			stock: round(live.filter((b) => b.materialId === m.id).reduce((s, b) => s + b.qty, 0))
		})).filter((x) => x.stock < x.material.minStock),
		pendingApprovals: approvals.filter((a) => a.status === "pending")
	};
}
// src/core/storage-tree.ts
const STORAGE_KINDS = [
	"fridge",
	"cabinet",
	"shelf",
	"position"
];
async function loadNodes(store) {
	return (await store.getConfig("storage-tree", { nodes: [] })).nodes;
}
async function saveNodes(store, nodes) {
	await store.setConfig("storage-tree", {
		nodes,
		updatedAt: nowIso()
	});
}
function nodeById(nodes, id) {
	const n = nodes.find((x) => x.id === id);
	if (n === void 0) return notFound("storage node", id);
	return n;
}
function pathOf(nodes, id) {
	const names = [];
	let cur = nodes.find((x) => x.id === id);
	const guard = /* @__PURE__ */ new Set();
	while (cur !== void 0 && !guard.has(cur.id)) {
		guard.add(cur.id);
		names.unshift(cur.name);
		const pid = cur.parentId;
		cur = pid === null ? void 0 : nodes.find((x) => x.id === pid);
	}
	return names.join(" / ");
}
function subtreeIds(nodes, id) {
	const out = /* @__PURE__ */ new Set([id]);
	let grew = true;
	while (grew) {
		grew = false;
		for (const n of nodes) if (n.parentId !== null && out.has(n.parentId) && !out.has(n.id)) {
			out.add(n.id);
			grew = true;
		}
	}
	return out;
}
function capacityOf(node) {
	return node.capacity ?? 1;
}
function assertPositionFree(nodes, locationId, occupiedByOthers) {
	const node = nodeById(nodes, locationId);
	if (node.kind !== "position") return badState(`location must be a position (4th level), got ${node.kind}: ${pathOf(nodes, locationId)}`);
	if (occupiedByOthers >= capacityOf(node)) return conflict(`position is full: ${pathOf(nodes, locationId)}`);
	return node;
}
async function addNode(ctx, input) {
	return ctx.store.tx(async () => {
		const nodes = await loadNodes(ctx.store);
		const name = input.name.trim();
		if (name === "") return invalid("name is required");
		let kind = "fridge";
		if (input.parentId !== void 0) {
			const parent = nodeById(nodes, input.parentId);
			const idx = STORAGE_KINDS.indexOf(parent.kind);
			if (idx >= STORAGE_KINDS.length - 1) return badState("a position cannot have children");
			kind = STORAGE_KINDS[idx + 1];
		}
		const parentId = input.parentId ?? null;
		if (nodes.some((n) => n.parentId === parentId && n.name === name)) return conflict(`duplicate name under the same parent: ${name}`);
		if (input.capacity !== void 0 && (!Number.isInteger(input.capacity) || input.capacity < 1)) return invalid("capacity must be a positive integer");
		if (input.capacity !== void 0 && kind !== "position") return invalid("capacity applies to positions only");
		const id = await ctx.store.newId("ST", 4);
		const node = {
			id,
			parentId,
			kind,
			name,
			...input.capacity !== void 0 ? { capacity: input.capacity } : {},
			...input.note !== void 0 ? { note: input.note } : {}
		};
		await saveNodes(ctx.store, [...nodes, node]);
		await ctx.store.appendEvent({
			entity: "storage",
			entityId: id,
			action: "add",
			operator: ctx.operator,
			toLocation: pathOf([...nodes, node], id)
		});
		return node;
	});
}
async function addPositions(ctx, parentId, names, capacity) {
	const out = [];
	for (const name of names) out.push(await addNode(ctx, {
		parentId,
		name,
		capacity
	}));
	return out;
}
async function updateNode(ctx, id, patch, occupiedOf) {
	return ctx.store.tx(async () => {
		const nodes = await loadNodes(ctx.store);
		const node = nodeById(nodes, id);
		if (patch.name !== void 0) {
			const name = patch.name.trim();
			if (name === "") return invalid("name is required");
			if (nodes.some((n) => n.id !== id && n.parentId === node.parentId && n.name === name)) return conflict(`duplicate name under the same parent: ${name}`);
			node.name = name;
		}
		if (patch.capacity !== void 0) {
			if (node.kind !== "position") return invalid("capacity applies to positions only");
			if (!Number.isInteger(patch.capacity) || patch.capacity < 1) return invalid("capacity must be a positive integer");
			if (occupiedOf(id) > patch.capacity) return conflict("capacity is below current occupancy");
			node.capacity = patch.capacity;
		}
		if (patch.note !== void 0) node.note = patch.note;
		await saveNodes(ctx.store, nodes);
		await ctx.store.appendEvent({
			entity: "storage",
			entityId: id,
			action: "update",
			operator: ctx.operator,
			toLocation: pathOf(nodes, id)
		});
		return node;
	});
}
async function removeNode(ctx, id, occupiedOf) {
	await ctx.store.tx(async () => {
		const nodes = await loadNodes(ctx.store);
		const node = nodeById(nodes, id);
		if (nodes.some((n) => n.parentId === id)) return conflict("node still has children");
		if (occupiedOf(id) > 0) return conflict("node still holds samples");
		await saveNodes(ctx.store, nodes.filter((n) => n.id !== id));
		await ctx.store.appendEvent({
			entity: "storage",
			entityId: id,
			action: "remove",
			operator: ctx.operator,
			fromLocation: pathOf(nodes, node.id)
		});
	});
}
function buildTree(nodes, counts) {
	const build = (parentId) => nodes.filter((n) => n.parentId === parentId).map((n) => {
		const children = build(n.id);
		const own = counts.get(n.id) ?? 0;
		return {
			...n,
			path: pathOf(nodes, n.id),
			children,
			occupied: own + children.reduce((s, c) => s + c.occupied, 0),
			capacityTotal: n.kind === "position" ? capacityOf(n) : children.reduce((s, c) => s + c.capacityTotal, 0)
		};
	});
	return build(null);
}
// src/core/samples.ts
const ID_PREFIX = "SMP";
function filterFromParams(p) {
	return {
		status: p.oneOf("status", SAMPLE_STATUSES),
		type: p.str("type"),
		q: p.str("q"),
		location: p.str("location"),
		holder: p.str("holder"),
		project: p.str("project"),
		tag: p.str("tag"),
		parent: p.str("parent"),
		limit: p.num("limit"),
		offset: p.num("offset")
	};
}
async function getSample(ctx, idOrBarcode) {
	const direct = await ctx.store.get("samples", idOrBarcode);
	if (direct !== void 0) return direct;
	const hit = (await ctx.store.list("samples")).find((s) => s.barcode === idOrBarcode);
	if (hit === void 0) return notFound("sample", idOrBarcode);
	return hit;
}
async function listSamples(ctx, f) {
	const [all, nodes] = await Promise.all([ctx.store.list("samples"), loadNodes(ctx.store)]);
	const sub = f.location === void 0 ? void 0 : subtreeIds(nodes, f.location);
	return page(sortByUpdated(all.filter((s) => (f.status === void 0 || s.status === f.status) && (f.type === void 0 || s.type === f.type) && (f.holder === void 0 || s.holder === f.holder) && (f.project === void 0 || s.projectId === f.project) && (f.tag === void 0 || s.tags.includes(f.tag)) && (f.parent === void 0 || s.parentId === f.parent) && (sub === void 0 || s.locationId !== void 0 && sub.has(s.locationId)) && matchText(f.q, s.id, s.barcode, s.name, s.tags, s.fields, s.locationPath, s.holder, s.projectId, s.note))), f.limit, f.offset);
}
function occupancyMap(samples) {
	const m = /* @__PURE__ */ new Map();
	for (const s of samples) if (s.locationId !== void 0 && s.status !== "discarded") m.set(s.locationId, (m.get(s.locationId) ?? 0) + 1);
	return m;
}
async function typeDef(ctx, type) {
	const cfg = await loadCustomFields(ctx.store);
	const def = cfg.sampleTypes[type];
	if (def === void 0) return invalid(`unknown sample type "${type}"; known: ${Object.keys(cfg.sampleTypes).join(", ")}`);
	return def;
}
function placeIn(nodes, all, locationId, exceptId) {
	const others = all.filter((s) => s.id !== exceptId && s.status !== "discarded" && s.locationId === locationId).length;
	assertPositionFree(nodes, locationId, others);
	return {
		locationId,
		locationPath: pathOf(nodes, locationId)
	};
}
async function registerOne(ctx, input, all, nodes, defaultType) {
	const type = input.type ?? defaultType;
	const def = await typeDef(ctx, type);
	if (input.name.trim() === "") return invalid("name is required");
	const id = await ctx.store.newId(ID_PREFIX, 6);
	const barcode = input.barcode ?? id;
	if (all.some((s) => s.barcode === barcode || s.id === barcode)) return conflict(`barcode already in use: ${barcode}`);
	const place = input.location === void 0 ? void 0 : placeIn(nodes, all, input.location, void 0);
	const sample = stamp(ctx.operator, {
		id,
		barcode,
		name: input.name.trim(),
		type,
		status: place === void 0 ? "registered" : "in_stock",
		fields: coerceFields(def.fields, input.fields ?? {}),
		tags: input.tags ?? [],
		...place ?? {},
		...input.project !== void 0 ? { projectId: input.project } : {},
		...input.quantity !== void 0 ? { quantity: input.quantity } : {},
		...input.unit !== void 0 ? { unit: input.unit } : {},
		...input.note !== void 0 ? { note: input.note } : {},
		...input.parentId !== void 0 ? { parentId: input.parentId } : {},
		...input.holder !== void 0 ? { holder: input.holder } : {}
	});
	await ctx.store.put("samples", sample);
	all.push(sample);
	await ctx.store.appendEvent({
		entity: "sample",
		entityId: id,
		action: input.parentId === void 0 ? "register" : "derive",
		operator: ctx.operator,
		toStatus: sample.status,
		toLocation: sample.locationPath,
		data: {
			barcode,
			type,
			...input.parentId !== void 0 ? { parentId: input.parentId } : {}
		}
	});
	return sample;
}
async function registerSamples(ctx, input, count = 1) {
	if (!Number.isInteger(count) || count < 1 || count > 500) return invalid("count must be an integer between 1 and 500");
	if (count > 1 && input.barcode !== void 0) return invalid("barcode cannot be combined with count > 1");
	if (count > 1 && input.location !== void 0) return invalid("location cannot be combined with count > 1; store samples individually");
	return ctx.store.tx(async () => {
		const [all, nodes, cfg] = await Promise.all([
			ctx.store.list("samples"),
			loadNodes(ctx.store),
			loadCustomFields(ctx.store)
		]);
		const defaultType = Object.keys(cfg.sampleTypes)[0];
		const out = [];
		for (let i = 0; i < count; i += 1) out.push(await registerOne(ctx, input, all, nodes, defaultType));
		return out;
	});
}
async function updateSample(ctx, idOrBarcode, patch) {
	return ctx.store.tx(async () => {
		const s = await getSample(ctx, idOrBarcode);
		if (s.status === "discarded") return badState("a discarded sample cannot be edited");
		if (patch.name !== void 0) {
			if (patch.name.trim() === "") return invalid("name is required");
			s.name = patch.name.trim();
		}
		if (patch.fields !== void 0) s.fields = coerceFields((await typeDef(ctx, s.type)).fields, patch.fields, s.fields);
		if (patch.tags !== void 0) s.tags = patch.tags;
		if (patch.note !== void 0) s.note = patch.note;
		if (patch.project !== void 0) s.projectId = patch.project;
		if (patch.quantity !== void 0) s.quantity = patch.quantity;
		if (patch.unit !== void 0) s.unit = patch.unit;
		await ctx.store.put("samples", touch(s));
		await ctx.store.appendEvent({
			entity: "sample",
			entityId: s.id,
			action: "update",
			operator: ctx.operator,
			toStatus: s.status,
			toLocation: s.locationPath
		});
		return s;
	});
}
const FROM = {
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
async function applyOne(ctx, idOrBarcode, action, input, all, nodes) {
	const s = await getSample(ctx, idOrBarcode);
	const prev = {
		status: s.status,
		location: s.locationPath
	};
	if (!FROM[action].includes(s.status)) return badState(`cannot ${action} a sample in status "${s.status}" (${s.id})`);
	const free = () => {
		delete s.locationId;
		delete s.locationPath;
	};
	switch (action) {
		case "store":
			if (input.location === void 0) return invalid("location is required");
			Object.assign(s, placeIn(nodes, all, input.location, s.id));
			s.status = "in_stock";
			delete s.holder;
			break;
		case "dispense":
			if (input.to === void 0) return invalid("\"to\" (recipient) is required");
			free();
			s.status = "dispensed";
			s.holder = input.to;
			break;
		case "transfer":
			if (input.to === void 0 && input.location === void 0) return invalid("\"to\" or \"location\" is required");
			if (input.location !== void 0) {
				Object.assign(s, placeIn(nodes, all, input.location, s.id));
				s.status = "in_stock";
				delete s.holder;
				if (input.to !== void 0) {
					free();
					s.status = "in_transit";
					s.holder = input.to;
				}
			} else {
				free();
				s.status = "in_transit";
				s.holder = input.to;
			}
			break;
		case "return":
			delete s.holder;
			if (input.location !== void 0) {
				Object.assign(s, placeIn(nodes, all, input.location, s.id));
				s.status = "in_stock";
			} else s.status = "returned";
			break;
		case "discard":
			if (input.reason === void 0) return invalid("reason is required");
			free();
			delete s.holder;
			s.status = "discarded";
			s.discardReason = input.reason;
	}
	if (input.project !== void 0) s.projectId = input.project;
	await ctx.store.put("samples", touch(s));
	const idx = all.findIndex((x) => x.id === s.id);
	if (idx >= 0) all[idx] = s;
	await ctx.store.appendEvent({
		entity: "sample",
		entityId: s.id,
		action,
		operator: ctx.operator,
		fromStatus: prev.status,
		toStatus: s.status,
		fromLocation: prev.location,
		toLocation: s.locationPath,
		note: input.note ?? input.purpose ?? input.reason,
		data: {
			...s.holder !== void 0 ? { holder: s.holder } : {},
			...input.purpose !== void 0 ? { purpose: input.purpose } : {}
		}
	});
	return s;
}
async function sampleAction(ctx, idOrBarcode, action, input) {
	return ctx.store.tx(async () => {
		const [all, nodes] = await Promise.all([ctx.store.list("samples"), loadNodes(ctx.store)]);
		return applyOne(ctx, idOrBarcode, action, input, all, nodes);
	});
}
async function bulkSampleAction(ctx, ids, action, inputs) {
	if (ids.length === 0) return invalid("ids is required");
	if (Array.isArray(inputs) && inputs.length !== ids.length) return invalid("per-sample inputs must match ids length");
	return ctx.store.tx(async () => {
		const [all, nodes] = await Promise.all([ctx.store.list("samples"), loadNodes(ctx.store)]);
		const out = [];
		for (const [i, id] of ids.entries()) {
			const input = Array.isArray(inputs) ? inputs[i] : inputs;
			try {
				out.push({
					id,
					ok: true,
					sample: await applyOne(ctx, id, action, input, all, nodes)
				});
			} catch (error) {
				out.push({
					id,
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				});
			}
		}
		return out;
	});
}
async function deriveSamples(ctx, parentIdOrBarcode, count, overrides) {
	if (!Number.isInteger(count) || count < 1 || count > 200) return invalid("count must be an integer between 1 and 200");
	if (count > 1 && overrides.location !== void 0) return invalid("location cannot be combined with count > 1; store samples individually");
	return ctx.store.tx(async () => {
		const [all, nodes] = await Promise.all([ctx.store.list("samples"), loadNodes(ctx.store)]);
		const parent = await getSample(ctx, parentIdOrBarcode);
		if (parent.status === "discarded") return badState("cannot derive from a discarded sample");
		const out = [];
		for (let i = 1; i <= count; i += 1) {
			const child = await registerOne(ctx, {
				...overrides,
				name: overrides.name === "" ? `${parent.name}-${String(i)}` : overrides.name,
				type: overrides.type ?? parent.type,
				parentId: parent.id,
				...overrides.project === void 0 && parent.projectId !== void 0 ? { project: parent.projectId } : {},
				fields: overrides.fields ?? parent.fields
			}, all, nodes, parent.type);
			out.push(child);
		}
		await ctx.store.appendEvent({
			entity: "sample",
			entityId: parent.id,
			action: "derive-parent",
			operator: ctx.operator,
			toStatus: parent.status,
			data: { children: out.map((c) => c.id) }
		});
		return out;
	});
}
async function lineage(ctx, idOrBarcode) {
	const all = await ctx.store.list("samples");
	const byId = new Map(all.map((s) => [s.id, s]));
	const self = await getSample(ctx, idOrBarcode);
	const ancestors = [];
	let cur = self.parentId === void 0 ? void 0 : byId.get(self.parentId);
	while (cur !== void 0 && ancestors.length < 50) {
		ancestors.unshift(cur);
		cur = cur.parentId === void 0 ? void 0 : byId.get(cur.parentId);
	}
	const descendants = [];
	const queue = [self.id];
	while (queue.length > 0 && descendants.length < 1e3) {
		const pid = queue.shift();
		for (const s of all) if (s.parentId === pid) {
			descendants.push(s);
			queue.push(s.id);
		}
	}
	return {
		ancestors,
		descendants
	};
}
async function listViews(ctx) {
	return (await ctx.store.getConfig("views", { samples: [] })).samples;
}
async function saveView(ctx, view) {
	if (view.name.trim() === "") return invalid("name is required");
	return ctx.store.tx(async () => {
		const views = (await listViews(ctx)).filter((v) => v.name !== view.name);
		views.push(view);
		await ctx.store.setConfig("views", { samples: views });
		return views;
	});
}
async function deleteView(ctx, name) {
	return ctx.store.tx(async () => {
		const views = (await listViews(ctx)).filter((v) => v.name !== name);
		await ctx.store.setConfig("views", { samples: views });
		return views;
	});
}
// src/core/doctor.ts
const EPS = 1e-6;
async function doctor(ctx, fix) {
	const issues = [];
	const add = (severity, check, entity, id, message, fixed = false) => {
		issues.push({
			severity,
			check,
			entity,
			id,
			message,
			...fixed ? { fixed } : {}
		});
	};
	const run = async () => {
		const [samples, batches, txs, approvals, equipment, reservations, nodes, materials] = await Promise.all([
			ctx.store.list("samples"),
			ctx.store.list("batches"),
			ctx.store.list("stock-tx"),
			ctx.store.list("approvals"),
			ctx.store.list("equipment"),
			ctx.store.list("reservations"),
			loadNodes(ctx.store),
			ctx.store.list("materials")
		]);
		const sampleById = new Map(samples.map((s) => [s.id, s]));
		const nodeById = new Map(nodes.map((n) => [n.id, n]));
		const materialIds = new Set(materials.map((m) => m.id));
		for (const b of batches) {
			if (!materialIds.has(b.materialId)) add("error", "batch-material", "batch", b.id, `material ${b.materialId} missing`);
			const sum = txs.filter((t) => t.batchId === b.id).reduce((s, t) => s + t.qty, 0);
			if (Math.abs(sum - b.qty) > EPS) {
				if (fix) {
					b.qty = Math.round(sum * 1e9) / 1e9;
					await ctx.store.put("batches", touch(b));
				}
				add("error", "batch-balance", "batch", b.id, `cached qty ${String(b.qty)} differs from transactions ${String(sum)}`, fix);
			}
			if (b.qty > EPS && b.status !== "active") add("warn", "batch-status", "batch", b.id, `has stock but status is ${b.status}`);
		}
		for (const t of txs) if (!batches.some((b) => b.id === t.batchId)) add("error", "tx-batch", "stock-tx", t.id, `batch ${t.batchId} missing`);
		for (const a of approvals) if (a.status === "pending" && !batches.some((b) => b.id === a.batchId)) add("error", "approval-batch", "approval", a.id, `batch ${a.batchId} missing`);
		const occ = occupancyMap(samples);
		for (const [loc, n] of occ) {
			const node = nodeById.get(loc);
			if (node === void 0) add("error", "sample-location", "storage", loc, "location referenced by samples does not exist");
			else if (n > capacityOf(node)) add("error", "position-overflow", "storage", loc, `${String(n)} samples exceed capacity ${String(capacityOf(node))}`);
		}
		for (const s of samples) {
			if (s.parentId !== void 0 && !sampleById.has(s.parentId)) add("error", "sample-parent", "sample", s.id, `parent ${s.parentId} missing`);
			if (s.status === "discarded" && s.locationId !== void 0) add("warn", "sample-status", "sample", s.id, "discarded sample still holds a location");
		}
		for (const eq of equipment) {
			if (eq.status === "in_use" && eq.currentUsageId === void 0) add("error", "equipment-usage", "equipment", eq.id, "in_use without currentUsageId");
			if (eq.status === "maintenance" && eq.currentMaintenanceId === void 0) add("error", "equipment-maintenance", "equipment", eq.id, "maintenance without currentMaintenanceId");
			const booked = reservations.filter((r) => r.equipmentId === eq.id && r.status === "booked").sort((a, b) => a.start.localeCompare(b.start));
			for (let i = 1; i < booked.length; i += 1) {
				const prev = booked[i - 1];
				const cur = booked[i];
				if (cur.start < prev.end) add("error", "reservation-overlap", "equipment", eq.id, `${prev.id} and ${cur.id} overlap`);
			}
		}
		const counts = {
			samples: samples.length,
			materials: materials.length,
			batches: batches.length,
			"stock-tx": txs.length,
			approvals: approvals.length,
			equipment: equipment.length,
			reservations: reservations.length,
			"storage-nodes": nodes.length
		};
		return {
			ok: issues.every((i) => i.severity !== "error" || i.fixed === true),
			issues,
			counts
		};
	};
	return fix ? ctx.store.tx(run) : run();
}
// src/core/equipment.ts
async function getEquipment(ctx, idOrBarcode) {
	const direct = await ctx.store.get("equipment", idOrBarcode);
	if (direct !== void 0) return direct;
	const hit = (await ctx.store.list("equipment")).find((e) => e.barcode === idOrBarcode || e.serial === idOrBarcode);
	if (hit === void 0) return notFound("equipment", idOrBarcode);
	return hit;
}
async function registerEquipment(ctx, input) {
	return ctx.store.tx(async () => {
		if (input.name.trim() === "") return invalid("name is required");
		const all = await ctx.store.list("equipment");
		const id = await ctx.store.newId("EQP", 4);
		const barcode = input.barcode ?? id;
		if (all.some((e) => e.barcode === barcode || e.id === barcode)) return conflict(`barcode already in use: ${barcode}`);
		if (input.serial !== void 0 && all.some((e) => e.serial === input.serial)) return conflict(`serial already registered: ${input.serial}`);
		const eq = stamp(ctx.operator, {
			id,
			barcode,
			name: input.name.trim(),
			status: "available",
			fields: coerceFields((await loadCustomFields(ctx.store)).equipment, input.fields ?? {}),
			...input.model !== void 0 ? { model: input.model } : {},
			...input.serial !== void 0 ? { serial: input.serial } : {},
			...input.category !== void 0 ? { category: input.category } : {},
			...input.location !== void 0 ? { locationText: input.location } : {},
			...input.owner !== void 0 ? { owner: input.owner } : {},
			...input.note !== void 0 ? { note: input.note } : {}
		});
		await ctx.store.put("equipment", eq);
		await ctx.store.appendEvent({
			entity: "equipment",
			entityId: id,
			action: "register",
			operator: ctx.operator,
			toStatus: "available"
		});
		return eq;
	});
}
async function updateEquipment(ctx, idOrBarcode, patch) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (eq.status === "retired") return badState("retired equipment cannot be edited");
		if (patch.name !== void 0) eq.name = patch.name;
		if (patch.model !== void 0) eq.model = patch.model;
		if (patch.serial !== void 0) eq.serial = patch.serial;
		if (patch.category !== void 0) eq.category = patch.category;
		if (patch.location !== void 0) eq.locationText = patch.location;
		if (patch.owner !== void 0) eq.owner = patch.owner;
		if (patch.note !== void 0) eq.note = patch.note;
		if (patch.fields !== void 0) eq.fields = coerceFields((await loadCustomFields(ctx.store)).equipment, patch.fields, eq.fields);
		await ctx.store.put("equipment", touch(eq));
		await ctx.store.appendEvent({
			entity: "equipment",
			entityId: eq.id,
			action: "update",
			operator: ctx.operator,
			toStatus: eq.status
		});
		return eq;
	});
}
async function setStatus(ctx, eq, to, action, note, data) {
	const from = eq.status;
	eq.status = to;
	await ctx.store.put("equipment", touch(eq));
	await ctx.store.appendEvent({
		entity: "equipment",
		entityId: eq.id,
		action,
		operator: ctx.operator,
		fromStatus: from,
		toStatus: to,
		note,
		data
	});
}
async function startMaintenance(ctx, idOrBarcode, input) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (eq.status !== "available") return badState(`equipment ${eq.id} is ${eq.status}; maintenance needs "available"`);
		const id = await ctx.store.newId("MNT", 5);
		const m = stamp(ctx.operator, {
			id,
			equipmentId: eq.id,
			kind: input.kind,
			startedAt: nowIso(),
			...input.note !== void 0 ? { note: input.note } : {}
		});
		await ctx.store.put("maintenance", m);
		eq.currentMaintenanceId = id;
		await setStatus(ctx, eq, "maintenance", "maintain-start", input.note, {
			maintenanceId: id,
			kind: input.kind
		});
		return {
			equipment: eq,
			maintenance: m
		};
	});
}
async function endMaintenance(ctx, idOrBarcode, input) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (eq.status !== "maintenance" || eq.currentMaintenanceId === void 0) return badState(`equipment ${eq.id} is not under maintenance`);
		const m = await ctx.store.get("maintenance", eq.currentMaintenanceId);
		if (m === void 0) return notFound("maintenance", eq.currentMaintenanceId);
		m.endedAt = nowIso();
		if (input.result !== void 0) m.result = input.result;
		if (input.cost !== void 0) m.cost = input.cost;
		if (input.note !== void 0) m.note = [m.note, input.note].filter(Boolean).join("; ");
		await ctx.store.put("maintenance", touch(m));
		delete eq.currentMaintenanceId;
		await setStatus(ctx, eq, "available", "maintain-end", input.note, {
			maintenanceId: m.id,
			result: input.result
		});
		return {
			equipment: eq,
			maintenance: m
		};
	});
}
async function retireEquipment(ctx, idOrBarcode, reason) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (reason.trim() === "") return invalid("reason is required");
		if (eq.status === "retired") return badState(`equipment ${eq.id} is already retired`);
		if (eq.status === "in_use") return badState("end the current usage before retiring");
		if (eq.status === "maintenance") return badState("finish the current maintenance before retiring");
		const booked = (await ctx.store.list("reservations")).filter((r) => r.equipmentId === eq.id && r.status === "booked" && r.end > nowIso());
		for (const r of booked) {
			r.status = "cancelled";
			await ctx.store.put("reservations", touch(r));
		}
		eq.retiredAt = nowIso();
		eq.retireReason = reason;
		await setStatus(ctx, eq, "retired", "retire", reason, { cancelledReservations: booked.map((r) => r.id) });
		return eq;
	});
}
function overlaps(aStart, aEnd, bStart, bEnd) {
	return aStart < bEnd && bStart < aEnd;
}
async function startUse(ctx, idOrBarcode, input) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (eq.status !== "available") return badState(`equipment ${eq.id} is ${eq.status}`);
		const now = nowIso();
		const booked = (await ctx.store.list("reservations")).filter((r) => r.equipmentId === eq.id && r.status === "booked");
		let reservation;
		if (input.reservation !== void 0) {
			reservation = booked.find((r) => r.id === input.reservation);
			if (reservation === void 0) return notFound("reservation", input.reservation);
			if (reservation.user !== input.user && input.force !== true) return conflict(`reservation belongs to ${reservation.user}`);
		} else {
			const clash = booked.find((r) => r.user !== input.user && r.start <= now && now < r.end);
			if (clash !== void 0 && input.force !== true) return conflict(`reserved by ${clash.user} until ${clash.end} (${clash.id}); use force to override`);
			reservation = booked.find((r) => r.user === input.user && r.start <= now && now < r.end);
		}
		const id = await ctx.store.newId("USE", 6);
		const usage = stamp(ctx.operator, {
			id,
			equipmentId: eq.id,
			user: input.user,
			startedAt: now,
			sampleIds: input.sampleIds ?? [],
			...input.project !== void 0 ? { projectId: input.project } : {},
			...input.purpose !== void 0 ? { purpose: input.purpose } : {},
			...reservation !== void 0 ? { reservationId: reservation.id } : {},
			...input.note !== void 0 ? { note: input.note } : {}
		});
		await ctx.store.put("usage", usage);
		eq.currentUsageId = id;
		await setStatus(ctx, eq, "in_use", "use-start", input.purpose, {
			usageId: id,
			user: input.user,
			projectId: input.project
		});
		return {
			equipment: eq,
			usage
		};
	});
}
async function endUse(ctx, idOrBarcode, note) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		if (eq.status !== "in_use" || eq.currentUsageId === void 0) return badState(`equipment ${eq.id} is not in use`);
		const usage = await ctx.store.get("usage", eq.currentUsageId);
		if (usage === void 0) return notFound("usage", eq.currentUsageId);
		usage.endedAt = nowIso();
		if (note !== void 0) usage.note = [usage.note, note].filter(Boolean).join("; ");
		await ctx.store.put("usage", touch(usage));
		if (usage.reservationId !== void 0) {
			const r = await ctx.store.get("reservations", usage.reservationId);
			if (r !== void 0 && r.status === "booked") {
				r.status = "done";
				await ctx.store.put("reservations", touch(r));
			}
		}
		delete eq.currentUsageId;
		await setStatus(ctx, eq, "available", "use-end", note, {
			usageId: usage.id,
			user: usage.user
		});
		return {
			equipment: eq,
			usage
		};
	});
}
async function reserve(ctx, idOrBarcode, input) {
	return ctx.store.tx(async () => {
		const eq = await getEquipment(ctx, idOrBarcode);
		const start = new Date(input.start).toISOString();
		const end = new Date(input.end).toISOString();
		if (!(start < end)) return invalid("end must be after start");
		if (eq.status === "retired") return badState(`equipment ${eq.id} is retired`);
		if (eq.status === "maintenance" && start < nowIso()) return conflict("equipment is under maintenance now");
		const clashes = (await ctx.store.list("reservations")).filter((r) => r.equipmentId === eq.id && r.status === "booked" && overlaps(start, end, r.start, r.end));
		if (clashes.length > 0 && input.force !== true) return conflict(`time conflict with ${clashes.map((r) => `${r.id} (${r.user} ${r.start} - ${r.end})`).join(", ")}`);
		for (const c of clashes) {
			c.status = "cancelled";
			await ctx.store.put("reservations", touch(c));
			await ctx.store.appendEvent({
				entity: "reservation",
				entityId: c.id,
				action: "override-cancel",
				operator: ctx.operator,
				fromStatus: "booked",
				toStatus: "cancelled"
			});
		}
		const id = await ctx.store.newId("RSV", 6);
		const reservation = stamp(ctx.operator, {
			id,
			equipmentId: eq.id,
			user: input.user,
			start,
			end,
			status: "booked",
			...input.project !== void 0 ? { projectId: input.project } : {},
			...input.note !== void 0 ? { note: input.note } : {}
		});
		await ctx.store.put("reservations", reservation);
		await ctx.store.appendEvent({
			entity: "reservation",
			entityId: id,
			action: "reserve",
			operator: ctx.operator,
			toStatus: "booked",
			data: {
				equipmentId: eq.id,
				user: input.user,
				start,
				end
			}
		});
		return {
			reservation,
			overridden: clashes.map((c) => c.id)
		};
	});
}
async function cancelReservation(ctx, id) {
	return ctx.store.tx(async () => {
		const r = await ctx.store.get("reservations", id);
		if (r === void 0) return notFound("reservation", id);
		if (r.status !== "booked") return badState(`reservation ${id} is ${r.status}`);
		r.status = "cancelled";
		await ctx.store.put("reservations", touch(r));
		await ctx.store.appendEvent({
			entity: "reservation",
			entityId: id,
			action: "cancel",
			operator: ctx.operator,
			fromStatus: "booked",
			toStatus: "cancelled"
		});
		return r;
	});
}
async function listEquipment(ctx, f) {
	const [all, usage, resv] = await Promise.all([
		ctx.store.list("equipment"),
		ctx.store.list("usage"),
		ctx.store.list("reservations")
	]);
	const now = nowIso();
	return page(sortByUpdated(all.filter((e) => (f.status === void 0 || e.status === f.status) && (f.category === void 0 || e.category === f.category) && matchText(f.q, e.id, e.barcode, e.name, e.model, e.serial, e.category, e.owner, e.locationText, e.fields)).map((e) => {
		const u = e.currentUsageId === void 0 ? void 0 : usage.find((x) => x.id === e.currentUsageId);
		const next = resv.filter((r) => r.equipmentId === e.id && r.status === "booked" && r.end > now).sort((a, b) => a.start.localeCompare(b.start))[0];
		return {
			...e,
			...u !== void 0 ? {
				currentUser: u.user,
				...u.projectId !== void 0 ? { currentProject: u.projectId } : {}
			} : {},
			...next !== void 0 ? { nextReservation: next } : {}
		};
	})), f.limit, f.offset);
}
async function listUsage(ctx, f) {
	const eqId = f.equipment === void 0 ? void 0 : (await getEquipment(ctx, f.equipment)).id;
	return page((await ctx.store.list("usage")).filter((u) => (eqId === void 0 || u.equipmentId === eqId) && (f.user === void 0 || u.user === f.user) && (f.project === void 0 || u.projectId === f.project) && (f.openOnly !== true || u.endedAt === void 0)).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), f.limit, void 0);
}
async function listReservations(ctx, f) {
	const eqId = f.equipment === void 0 ? void 0 : (await getEquipment(ctx, f.equipment)).id;
	return page((await ctx.store.list("reservations")).filter((r) => (eqId === void 0 || r.equipmentId === eqId) && (f.user === void 0 || r.user === f.user) && (f.status === void 0 || r.status === f.status) && (f.from === void 0 || r.end >= new Date(f.from).toISOString()) && (f.to === void 0 || r.start <= new Date(f.to).toISOString())).sort((a, b) => a.start.localeCompare(b.start)), f.limit, void 0);
}
async function listMaintenance(ctx, equipment) {
	const eqId = equipment === void 0 ? void 0 : (await getEquipment(ctx, equipment)).id;
	return (await ctx.store.list("maintenance")).filter((m) => eqId === void 0 || m.equipmentId === eqId).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
// src/core/search.ts
async function candidates(ctx, kinds) {
	const want = (k) => kinds === void 0 || kinds.includes(k);
	const out = [];
	if (want("sample")) for (const s of await ctx.store.list("samples")) out.push({
		entity: "sample",
		id: s.id,
		exact: [s.id, s.barcode],
		fuzzy: [
			s.name,
			s.tags,
			s.fields,
			s.locationPath,
			s.holder,
			s.projectId
		],
		title: s.name,
		subtitle: `${s.status} ${s.locationPath ?? s.holder ?? ""}`.trim()
	});
	if (want("material")) for (const m of await ctx.store.list("materials")) out.push({
		entity: "material",
		id: m.id,
		exact: [m.id, m.code],
		fuzzy: [
			m.name,
			m.category,
			m.supplier,
			m.fields
		],
		title: m.name,
		subtitle: m.code
	});
	if (want("batch")) for (const b of await ctx.store.list("batches")) out.push({
		entity: "batch",
		id: b.id,
		exact: [
			b.id,
			b.barcode,
			b.lotNo
		],
		fuzzy: [
			b.supplier,
			b.locationText,
			b.fields
		],
		title: `${b.lotNo}`,
		subtitle: `${b.materialId} ${b.status}`
	});
	if (want("equipment")) for (const e of await ctx.store.list("equipment")) out.push({
		entity: "equipment",
		id: e.id,
		exact: [
			e.id,
			e.barcode,
			...e.serial === void 0 ? [] : [e.serial]
		],
		fuzzy: [
			e.name,
			e.model,
			e.category,
			e.owner,
			e.locationText,
			e.fields
		],
		title: e.name,
		subtitle: e.status
	});
	return out;
}
function haystack(values) {
	return values.map((v) => v === void 0 || v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v)).join(" ").toLowerCase();
}
async function search(ctx, q, kinds, limit = 50) {
	const needle = q.trim().toLowerCase();
	if (needle === "") return [];
	const hits = [];
	for (const c of await candidates(ctx, kinds)) {
		let score = 0;
		if (c.exact.some((e) => e.toLowerCase() === needle)) score = 100;
		else if (c.exact.some((e) => e.toLowerCase().includes(needle))) score = 60;
		else if (c.title.toLowerCase().includes(needle)) score = 50;
		else if (haystack(c.fuzzy).includes(needle)) score = 20;
		if (score > 0) hits.push({
			entity: c.entity,
			id: c.id,
			title: c.title,
			subtitle: c.subtitle,
			score
		});
	}
	return hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, limit);
}
async function scan(ctx, code) {
	const needle = code.trim();
	for (const c of await candidates(ctx, void 0)) if (c.exact.includes(needle)) return {
		entity: c.entity,
		id: c.id,
		record: await ctx.store.get({
			sample: "samples",
			material: "materials",
			batch: "batches",
			equipment: "equipment"
		}[c.entity], c.id)
	};
}
// src/core/commands.ts
const registry = /* @__PURE__ */ new Map();
function def(key, summary, params, write, run) {
	registry.set(key, {
		summary,
		params,
		write,
		run
	});
}
function actionInput(p) {
	return {
		location: p.str("location"),
		to: p.str("to"),
		purpose: p.str("purpose"),
		reason: p.str("reason"),
		note: p.str("note"),
		project: p.str("project")
	};
}
const SAMPLE_ACTIONS = [
	"store",
	"dispense",
	"transfer",
	"return",
	"discard"
];
def("samples.list", "List/filter samples", "status type q location holder project tag parent limit offset", false, (ctx, p) => listSamples(ctx, filterFromParams(p)));
def("samples.get", "Get a sample by id or barcode with lineage and history", "id*", false, async (ctx, p) => {
	const sample = await getSample(ctx, p.req("id"));
	return {
		sample,
		lineage: await lineage(ctx, sample.id),
		events: await ctx.store.queryEvents({
			entity: "sample",
			entityId: sample.id,
			limit: 200
		})
	};
});
def("samples.history", "Circulation log of a sample", "id* limit", false, async (ctx, p) => {
	const sample = await getSample(ctx, p.req("id"));
	return ctx.store.queryEvents({
		entity: "sample",
		entityId: sample.id,
		limit: p.num("limit") ?? 500
	});
});
def("samples.create", "Register one or more samples (barcode defaults to the id)", "name* type barcode fields(json) location project quantity unit tags note holder count", true, async (ctx, p) => {
	return { items: await registerSamples(ctx, {
		name: p.req("name"),
		type: p.str("type"),
		barcode: p.str("barcode"),
		fields: p.obj("fields"),
		location: p.str("location"),
		project: p.str("project"),
		quantity: p.num("quantity"),
		unit: p.str("unit"),
		tags: p.list("tags"),
		note: p.str("note"),
		holder: p.str("holder")
	}, p.num("count") ?? 1) };
});
def("samples.update", "Edit sample metadata (status and location change through actions)", "id* name fields(json) tags note project quantity unit", true, (ctx, p) => updateSample(ctx, p.req("id"), {
	name: p.str("name"),
	fields: p.has("fields") ? p.obj("fields") : void 0,
	tags: p.has("tags") ? p.list("tags") : void 0,
	note: p.str("note"),
	project: p.str("project"),
	quantity: p.num("quantity"),
	unit: p.str("unit")
}));
for (const action of SAMPLE_ACTIONS) {
	const params = {
		store: "id* location* note",
		dispense: "id* to* purpose project note",
		transfer: "id* to location note",
		return: "id* location note",
		discard: "id* reason*"
	}[action];
	const summary = {
		store: "Put a sample into a storage position",
		dispense: "Hand a sample out to a person",
		transfer: "Move a sample to a person (in transit) or a position",
		return: "Return a sample; with location it is stored again",
		discard: "Discard a sample"
	}[action];
	def(`samples.${action}`, summary, params, true, (ctx, p) => sampleAction(ctx, p.req("id"), action, actionInput(p)));
}
def("samples.derive", "Derive child samples from a parent", "id* count name type fields(json) location tags note project", true, async (ctx, p) => {
	return { items: await deriveSamples(ctx, p.req("id"), p.num("count") ?? 1, {
		name: p.str("name") ?? "",
		type: p.str("type"),
		fields: p.has("fields") ? p.obj("fields") : void 0,
		location: p.str("location"),
		tags: p.has("tags") ? p.list("tags") : void 0,
		note: p.str("note"),
		project: p.str("project")
	}) };
});
def("samples.bulk", "Apply one action to many samples; per-sample results", "ids* action* (store|dispense|transfer|return|discard) locations to purpose reason note project", true, async (ctx, p) => {
	const action = p.oneOf("action", SAMPLE_ACTIONS);
	if (action === void 0) return invalid("action is required");
	const ids = p.list("ids");
	const locations = p.list("locations");
	return { results: await bulkSampleAction(ctx, ids, action, locations.length > 0 ? ids.map((_, i) => ({
		...actionInput(p),
		location: locations[i]
	})) : actionInput(p)) };
});
def("samples.views", "Saved sample filter views", "", false, async (ctx) => ({ views: await listViews(ctx) }));
def("samples.view-save", "Save a filter view", "name* filter(json)", true, async (ctx, p) => ({ views: await saveView(ctx, {
	name: p.req("name"),
	filter: p.obj("filter")
}) }));
def("samples.view-delete", "Delete a saved view", "name*", true, async (ctx, p) => ({ views: await deleteView(ctx, p.req("name")) }));
def("storage.tree", "Storage tree (fridge > cabinet > shelf > position) with occupancy", "", false, async (ctx) => {
	const [nodes, samples] = await Promise.all([loadNodes(ctx.store), ctx.store.list("samples")]);
	return { tree: buildTree(nodes, occupancyMap(samples)) };
});
def("storage.add", "Add a node under a parent (no parent = fridge)", "parent name* capacity note", true, (ctx, p) => addNode(ctx, {
	parentId: p.str("parent"),
	name: p.req("name"),
	capacity: p.num("capacity"),
	note: p.str("note")
}));
def("storage.add-positions", "Add several positions to a shelf", "parent* names* capacity", true, async (ctx, p) => ({ items: await addPositions(ctx, p.req("parent"), p.list("names"), p.num("capacity")) }));
def("storage.update", "Rename a node or change capacity", "id* name capacity note", true, async (ctx, p) => {
	const occ = occupancyMap(await ctx.store.list("samples"));
	return updateNode(ctx, p.req("id"), {
		name: p.str("name"),
		capacity: p.num("capacity"),
		note: p.str("note")
	}, (id) => occ.get(id) ?? 0);
});
def("storage.remove", "Remove an empty leaf node", "id*", true, async (ctx, p) => {
	const occ = occupancyMap(await ctx.store.list("samples"));
	const id = p.req("id");
	await removeNode(ctx, id, (nodeId) => occ.get(nodeId) ?? 0);
	return { removed: id };
});
def("materials.list", "List materials with stock totals", "q category critical low(bool) status limit offset", false, (ctx, p) => listMaterials(ctx, {
	q: p.str("q"),
	category: p.str("category"),
	critical: p.has("critical") ? p.bool("critical") : void 0,
	lowOnly: p.bool("low"),
	status: p.str("status"),
	limit: p.num("limit"),
	offset: p.num("offset")
}));
def("materials.get", "Material with batches and recent transactions", "id*", false, async (ctx, p) => {
	const material = await getMaterial(ctx, p.req("id"));
	return {
		material,
		batches: (await listBatches(ctx, { material: material.id })).items,
		transactions: (await listTx(ctx, {
			material: material.id,
			limit: 50
		})).items
	};
});
def("materials.create", "Create material master data", "code* name* baseUnit* units(json [{name,factor}]) category critical(bool) minStock shelfLifeDays supplier fields(json) note", true, (ctx, p) => createMaterial(ctx, {
	code: p.req("code"),
	name: p.req("name"),
	baseUnit: p.req("baseUnit"),
	units: p.has("units") ? parseJson(p.raw.units) : void 0,
	category: p.str("category"),
	critical: p.has("critical") ? p.bool("critical") : void 0,
	minStock: p.num("minStock"),
	shelfLifeDays: p.num("shelfLifeDays"),
	supplier: p.str("supplier"),
	fields: p.obj("fields"),
	note: p.str("note")
}));
def("materials.update", "Edit material master data", "id* name category units(json) critical(bool) minStock shelfLifeDays supplier fields(json) note status(active|inactive)", true, (ctx, p) => updateMaterial(ctx, p.req("id"), {
	name: p.str("name"),
	category: p.str("category"),
	units: p.has("units") ? parseJson(p.raw.units) : void 0,
	critical: p.has("critical") ? p.bool("critical") : void 0,
	minStock: p.num("minStock"),
	shelfLifeDays: p.num("shelfLifeDays"),
	supplier: p.str("supplier"),
	fields: p.has("fields") ? p.obj("fields") : void 0,
	note: p.str("note"),
	status: p.oneOf("status", ["active", "inactive"])
}));
def("batches.list", "List batches", "material status q expiringDays limit offset", false, (ctx, p) => listBatches(ctx, {
	material: p.str("material"),
	status: p.str("status"),
	q: p.str("q"),
	expiringDays: p.num("expiringDays"),
	limit: p.num("limit"),
	offset: p.num("offset")
}));
def("batches.get", "Batch (id, barcode) with its transactions", "id*", false, async (ctx, p) => {
	const batch = await getBatch(ctx, p.req("id"));
	return {
		batch,
		material: await getMaterial(ctx, batch.materialId),
		transactions: (await listTx(ctx, { batch: batch.id })).items
	};
});
def("batches.receive", "Receive stock; creates a batch or tops up the batch with the same lotNo", "material* lotNo* qty* unit supplier mfgDate expiry location barcode fields(json) docFields(json) project ref note", true, (ctx, p) => receive(ctx, {
	material: p.req("material"),
	lotNo: p.req("lotNo"),
	qty: p.reqNum("qty"),
	unit: p.str("unit"),
	supplier: p.str("supplier"),
	mfgDate: p.str("mfgDate"),
	expiry: p.str("expiry"),
	location: p.str("location"),
	barcode: p.str("barcode"),
	fields: p.obj("fields"),
	docFields: p.obj("docFields"),
	project: p.str("project"),
	ref: p.str("ref"),
	note: p.str("note")
}));
def("batches.update", "Edit batch expiry/location/supplier/fields", "id* expiry location supplier fields(json)", true, (ctx, p) => updateBatch(ctx, p.req("id"), {
	expiry: p.str("expiry"),
	location: p.str("location"),
	supplier: p.str("supplier"),
	fields: p.has("fields") ? p.obj("fields") : void 0
}));
def("stock.issue", "Issue stock (FEFO batch if only material is given); critical materials create a pending approval", "batch|material qty* unit project note docFields(json) allowExpired(bool)", true, (ctx, p) => issue(ctx, {
	batch: p.str("batch"),
	material: p.str("material"),
	qty: p.reqNum("qty"),
	unit: p.str("unit"),
	project: p.str("project"),
	note: p.str("note"),
	docFields: p.obj("docFields"),
	allowExpired: p.bool("allowExpired")
}));
def("stock.return", "Return previously issued stock to a batch", "batch* qty* unit project note", true, (ctx, p) => returnStock(ctx, {
	batch: p.req("batch"),
	qty: p.reqNum("qty"),
	unit: p.str("unit"),
	project: p.str("project"),
	note: p.str("note")
}));
def("stock.stocktake", "Record a counted quantity; the difference becomes an adjustment transaction", "batch* counted* unit note", true, (ctx, p) => stocktake(ctx, {
	batch: p.req("batch"),
	counted: p.reqNum("counted"),
	unit: p.str("unit"),
	note: p.str("note")
}));
def("stock.scrap", "Scrap stock (all of the batch when qty is omitted)", "batch* qty unit reason*", true, (ctx, p) => scrap(ctx, {
	batch: p.req("batch"),
	qty: p.num("qty"),
	unit: p.str("unit"),
	reason: p.req("reason")
}));
def("stock.tx", "Stock transactions", "batch material type project limit", false, (ctx, p) => listTx(ctx, {
	batch: p.str("batch"),
	material: p.str("material"),
	type: p.str("type"),
	project: p.str("project"),
	limit: p.num("limit")
}));
def("approvals.list", "Issue approvals", "status material limit", false, (ctx, p) => listApprovals(ctx, {
	status: p.str("status"),
	material: p.str("material"),
	limit: p.num("limit")
}));
def("approvals.approve", "Approve a pending issue; stock is booked now", "id* reason", true, (ctx, p) => decideApproval(ctx, p.req("id"), "approved", p.str("reason")));
def("approvals.reject", "Reject a pending issue", "id* reason*", true, (ctx, p) => decideApproval(ctx, p.req("id"), "rejected", p.req("reason")));
def("equipment.list", "Equipment ledger with live status", "status category q limit offset", false, (ctx, p) => listEquipment(ctx, {
	status: p.oneOf("status", EQUIPMENT_STATUSES),
	category: p.str("category"),
	q: p.str("q"),
	limit: p.num("limit"),
	offset: p.num("offset")
}));
def("equipment.get", "Equipment with usage, maintenance and reservations", "id*", false, async (ctx, p) => {
	const equipment = await getEquipment(ctx, p.req("id"));
	return {
		equipment,
		usage: (await listUsage(ctx, {
			equipment: equipment.id,
			limit: 50
		})).items,
		maintenance: await listMaintenance(ctx, equipment.id),
		reservations: (await listReservations(ctx, {
			equipment: equipment.id,
			status: "booked"
		})).items,
		events: await ctx.store.queryEvents({
			entity: "equipment",
			entityId: equipment.id,
			limit: 100
		})
	};
});
def("equipment.register", "Register equipment", "name* model serial category location owner barcode fields(json) note", true, (ctx, p) => registerEquipment(ctx, {
	name: p.req("name"),
	model: p.str("model"),
	serial: p.str("serial"),
	category: p.str("category"),
	location: p.str("location"),
	owner: p.str("owner"),
	barcode: p.str("barcode"),
	fields: p.obj("fields"),
	note: p.str("note")
}));
def("equipment.update", "Edit equipment", "id* name model serial category location owner fields(json) note", true, (ctx, p) => updateEquipment(ctx, p.req("id"), {
	name: p.str("name"),
	model: p.str("model"),
	serial: p.str("serial"),
	category: p.str("category"),
	location: p.str("location"),
	owner: p.str("owner"),
	fields: p.has("fields") ? p.obj("fields") : void 0,
	note: p.str("note")
}));
def("equipment.maintain-start", "Start maintenance/calibration", "id* kind* note", true, (ctx, p) => startMaintenance(ctx, p.req("id"), {
	kind: p.req("kind"),
	note: p.str("note")
}));
def("equipment.maintain-end", "Finish maintenance", "id* result cost note", true, (ctx, p) => endMaintenance(ctx, p.req("id"), {
	result: p.str("result"),
	cost: p.num("cost"),
	note: p.str("note")
}));
def("equipment.retire", "Retire equipment", "id* reason*", true, async (ctx, p) => retireEquipment(ctx, p.req("id"), p.req("reason")));
def("equipment.use-start", "Start using equipment", "id* user* project purpose sampleIds reservation force(bool) note", true, (ctx, p) => startUse(ctx, p.req("id"), {
	user: p.req("user"),
	project: p.str("project"),
	purpose: p.str("purpose"),
	sampleIds: p.list("sampleIds"),
	reservation: p.str("reservation"),
	force: p.bool("force"),
	note: p.str("note")
}));
def("equipment.use-end", "Finish using equipment", "id* note", true, (ctx, p) => endUse(ctx, p.req("id"), p.str("note")));
def("equipment.usage", "Usage records", "id user project open(bool) limit", false, (ctx, p) => listUsage(ctx, {
	equipment: p.str("id"),
	user: p.str("user"),
	project: p.str("project"),
	openOnly: p.bool("open"),
	limit: p.num("limit")
}));
def("equipment.maintenance", "Maintenance records", "id", false, async (ctx, p) => ({ items: await listMaintenance(ctx, p.str("id")) }));
def("reservations.list", "Reservations", "equipment user status from to limit", false, (ctx, p) => listReservations(ctx, {
	equipment: p.str("equipment"),
	user: p.str("user"),
	status: p.str("status"),
	from: p.str("from"),
	to: p.str("to"),
	limit: p.num("limit")
}));
def("reservations.create", "Reserve equipment; overlapping bookings are rejected unless force", "equipment* user* start* end* project note force(bool)", true, (ctx, p) => reserve(ctx, p.req("equipment"), {
	user: p.req("user"),
	start: p.reqDate("start"),
	end: p.reqDate("end"),
	project: p.str("project"),
	note: p.str("note"),
	force: p.bool("force")
}));
def("reservations.cancel", "Cancel a reservation", "id*", true, (ctx, p) => cancelReservation(ctx, p.req("id")));
const CONFIG_NAMES = [
	"custom-fields",
	"people",
	"projects",
	"alerts"
];
def("config.get", "Read a configuration document", `name* (${CONFIG_NAMES.join("|")})`, false, async (ctx, p) => {
	const name = p.oneOf("name", CONFIG_NAMES);
	if (name === void 0) return invalid("name is required");
	if (name === "custom-fields") return loadCustomFields(ctx.store);
	if (name === "people") return ctx.store.getConfig("people", { people: [] });
	if (name === "projects") return ctx.store.getConfig("projects", { projects: [] });
	return ctx.store.getConfig("alerts", { expiringDays: 30 });
});
def("config.set", "Replace a configuration document", `name* (${CONFIG_NAMES.join("|")}) value*(json)`, true, async (ctx, p) => {
	const name = p.oneOf("name", CONFIG_NAMES);
	if (name === void 0) return invalid("name is required");
	const value = p.obj("value");
	return ctx.store.tx(async () => {
		if (name === "custom-fields") {
			const v = validateCustomFieldsConfig(value);
			await ctx.store.setConfig(name, v);
			return v;
		}
		if (name === "alerts") {
			const days = Number(value.expiringDays);
			if (!Number.isInteger(days) || days < 0 || days > 3650) return invalid("expiringDays must be an integer between 0 and 3650");
			await ctx.store.setConfig(name, { expiringDays: days });
			return { expiringDays: days };
		}
		const list = value[name];
		if (!Array.isArray(list)) return invalid(`value must be {"${name}": [...]}`);
		await ctx.store.setConfig(name, { [name]: list });
		return { [name]: list };
	});
});
def("fields.apply-presets", "Add the preset sample types and custom fields that are missing (nothing is overwritten)", "", true, async (ctx) => ctx.store.tx(async () => {
	const next = mergePresets(await loadCustomFields(ctx.store));
	await ctx.store.setConfig("custom-fields", next);
	return next;
}));
def("events.list", "Audit log (newest first)", "entity id action operator since until limit", false, async (ctx, p) => ({ items: await ctx.store.queryEvents({
	entity: p.str("entity"),
	entityId: p.str("id"),
	action: p.str("action"),
	operator: p.str("operator"),
	since: p.str("since"),
	until: p.str("until"),
	limit: p.num("limit")
}) }));
def("search", "Search all entities by barcode, id or keyword", "q* kinds(sample,material,batch,equipment) limit", false, async (ctx, p) => ({ hits: await search(ctx, p.req("q"), p.has("kinds") ? p.list("kinds") : void 0, p.num("limit")) }));
def("scan", "Resolve a scanned barcode/QR payload to its record", "code*", false, async (ctx, p) => {
	const hit = await scan(ctx, p.req("code"));
	if (hit === void 0) return notFound("code", p.req("code"));
	return hit;
});
def("alerts", "Expired / expiring batches, low stock, pending approvals", "expiringDays", false, (ctx, p) => computeAlerts(ctx, p.num("expiringDays")));
def("doctor", "Check data integrity (balances, links, locations); fix=true repairs derivable issues", "fix(bool)", false, (ctx, p) => doctor(ctx, p.bool("fix")));
def("init", "Create the data directory structure", "", true, async (ctx) => ({
	dataDir: ctx.store.dir,
	schema: 1
}));
def("info", "Data directory, schema and counters", "", false, async (ctx) => ({
	dataDir: ctx.store.dir,
	schema: 1,
	counters: await ctx.store.counters(),
	operator: ctx.operator
}));
def("export", "Dump every collection and config as one JSON document", "", false, async (ctx) => {
	const data = {};
	for (const c of COLLECTIONS) data[c] = await ctx.store.list(c);
	return {
		schema: 1,
		exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
		data,
		config: {
			customFields: await loadCustomFields(ctx.store),
			storageTree: await loadNodes(ctx.store),
			people: await ctx.store.getConfig("people", { people: [] }),
			projects: await ctx.store.getConfig("projects", { projects: [] })
		},
		events: await ctx.store.queryEvents({ limit: 1e6 })
	};
});
def("schema", "Self-description: commands, enums, custom field definitions, reference data", "", false, async (ctx) => ({
	commands: [...registry.entries()].map(([command, d]) => ({
		command,
		summary: d.summary,
		params: d.params,
		write: d.write
	})),
	enums: {
		sampleStatus: SAMPLE_STATUSES,
		equipmentStatus: EQUIPMENT_STATUSES
	},
	customFields: await loadCustomFields(ctx.store),
	people: (await ctx.store.getConfig("people", { people: [] })).people,
	projects: (await ctx.store.getConfig("projects", { projects: [] })).projects
}));
function parseJson(v) {
	if (typeof v !== "string") return v;
	try {
		return JSON.parse(v);
	} catch {
		return invalid("value is not valid JSON");
	}
}
async function runCommand(ctx, command, raw) {
	const d = registry.get(command);
	if (d === void 0) {
		const known = [...registry.keys()].filter((k) => k.split(".")[0] === command.split(".")[0]);
		return invalid(`unknown command "${command}"${known.length > 0 ? `; try: ${known.join(", ")}` : "; run \"schema\" to list commands"}`);
	}
	await ctx.store.init();
	return d.run(ctx, new Params(raw));
}
// src/core/lab.ts
function resolveOperator(explicit, configured) {
	return [
		explicit,
		process.env.LAB_MATERIALS_OPERATOR,
		configured,
		process.env.USER,
		process.env.USERNAME
	].find((v) => typeof v === "string" && v.trim() !== "")?.trim() ?? "unknown";
}
async function execute(ctx, command, params) {
	try {
		return {
			ok: true,
			data: await runCommand(ctx, command, params)
		};
	} catch (error) {
		if (error instanceof LabError) return {
			ok: false,
			error: {
				code: error.code,
				message: error.message
			}
		};
		return {
			ok: false,
			error: {
				code: "internal",
				message: error instanceof Error ? error.message : String(error)
			}
		};
	}
}
// src/host/skills.ts
const BUNDLED_SKILL_RANK = 600;
const PROVIDER_NAME = "transo-lab-materials";
function locate(candidates) {
	return candidates.map((c) => fileURLToPath(new URL(c, import.meta.url))).find((p) => existsSync(p)) ?? fileURLToPath(new URL(candidates[0], import.meta.url));
}
const skillsRoot = locate(["../skills/", "../../skills/"]);
const cliPath = locate(["./cli.js", "../../lib/cli.js"]);
function parseSkill(raw, path) {
	const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw);
	if (m?.[1] === void 0) throw new Error(`lab-materials skill: ${path} has no frontmatter`);
	const meta = {};
	for (const line of m[1].split(/\r?\n/)) {
		const i = line.indexOf(":");
		if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
	}
	if (!meta.name || !meta.description) throw new Error(`lab-materials skill: ${path} needs name and description`);
	return {
		meta: {
			name: meta.name,
			description: meta.description,
			...meta.whenToUse ? { whenToUse: meta.whenToUse } : {}
		},
		content: raw.slice(m[0].length).trim()
	};
}
function listSkillNames(root = skillsRoot) {
	return readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
}
function runtimeBlock(info) {
	return [
		"## Runtime",
		"",
		"Run every lab command through this CLI (absolute paths, already bound to the active data directory):",
		"",
		"```json",
		JSON.stringify({
			node: info.node,
			cli: info.cli,
			dataDir: info.dataDir,
			operator: info.operator
		}, null, 2),
		"```",
		"",
		`Template: \`"${info.node}" "${info.cli}" <entity> <verb> --data-dir "${info.dataDir}" --operator "<who>" [--param value ...]\``,
		"",
		"Always pass `--operator` with the real person performing the action so the audit log is correct. Every call prints one JSON line `{\"ok\":true,\"data\":...}` or `{\"ok\":false,\"error\":{\"code\",\"message\"}}`."
	].join("\n");
}
function createSkillProvider(info, root = skillsRoot) {
	const candidates = listSkillNames(root).map((dir) => {
		const path = join(root, dir, "SKILL.md");
		const { meta } = parseSkill(readFileSync(path, "utf8"), path);
		return {
			name: meta.name,
			description: meta.description,
			...meta.whenToUse !== void 0 ? { whenToUse: meta.whenToUse } : {},
			invocation: {
				modelInvocable: true,
				userInvocable: true
			},
			provider: PROVIDER_NAME,
			source: "bundled",
			rank: BUNDLED_SKILL_RANK,
			resourceBase: {
				kind: "directory",
				path: join(root, dir).split(sep).join("/")
			},
			path,
			locator: path
		};
	});
	return {
		name: PROVIDER_NAME,
		list: () => Promise.resolve(candidates),
		async get(candidate, options) {
			const raw = await readFile(candidate.locator, {
				encoding: "utf8",
				...options.signal !== void 0 ? { signal: options.signal } : {}
			});
			const { rank: _rank, locator: _locator, ...summary } = candidate;
			return {
				...summary,
				content: `${parseSkill(raw, candidate.locator).content}\n\n${runtimeBlock(info)}`
			};
		}
	};
}
// src/shared/protocol.ts
const API_PREFIX = "/api/transo-lab-materials";
const ROUTES = {
	command: `${API_PREFIX}/cmd`,
	info: `${API_PREFIX}/info`,
	events: `${API_PREFIX}/events`
};
// src/host/routes.ts
const SSE_HEARTBEAT_MS = 15e3;
const encoder = new TextEncoder();
function json(payload, status = 200) {
	return Response.json(payload, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
function sse(requestSignal, pluginSignal, subscribe) {
	const combined = AbortSignal.any([requestSignal, pluginSignal]);
	let cleanup;
	const stream = new ReadableStream({
		start(controller) {
			let closed = false;
			let heartbeat;
			const close = () => {
				if (closed) return;
				closed = true;
				if (heartbeat !== void 0) clearInterval(heartbeat);
				cleanup?.();
				try {
					controller.close();
				} catch {}
			};
			const send = (e) => {
				if (closed) return;
				try {
					controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));
				} catch {
					close();
				}
			};
			if (combined.aborted) {
				close();
				return;
			}
			combined.addEventListener("abort", close, { once: true });
			heartbeat = setInterval(() => {
				try {
					controller.enqueue(encoder.encode(": ping\n\n"));
				} catch {
					close();
				}
			}, SSE_HEARTBEAT_MS);
			heartbeat.unref();
			send({ type: "hello" });
			cleanup = subscribe(send);
		},
		cancel() {
			cleanup?.();
		}
	});
	return new Response(stream, {
		status: 200,
		headers: {
			"content-type": "text/event-stream; charset=utf-8",
			"cache-control": "no-cache, no-transform",
			connection: "keep-alive"
		}
	});
}
function registerRoutes(connection, deps) {
	const disposers = [];
	const subscribers = /* @__PURE__ */ new Set();
	let stopWatch;
	const ensureWatch = () => {
		stopWatch ??= deps.store.watch(() => {
			for (const s of subscribers) s({ type: "changed" });
		});
	};
	const mount = (path, methods, handler) => {
		disposers.push(connection.fetch.register({
			path,
			methods,
			requestBody: "buffered",
			fetch: async (request) => {
				try {
					return await handler(request);
				} catch (error) {
					return json({
						ok: false,
						error: {
							code: "internal",
							message: error instanceof Error ? error.message : String(error)
						}
					}, 500);
				}
			}
		}));
	};
	mount(ROUTES.command, ["POST"], async (request) => {
		let body;
		try {
			body = await request.json();
		} catch {
			return json({
				ok: false,
				error: {
					code: "invalid",
					message: "request body is not valid JSON"
				}
			}, 400);
		}
		if (typeof body.command !== "string" || body.command === "") return json({
			ok: false,
			error: {
				code: "invalid",
				message: "command is required"
			}
		}, 400);
		const operator = typeof body.operator === "string" && body.operator.trim() !== "" ? body.operator.trim() : deps.defaultOperator;
		return json(await execute({
			store: deps.store,
			operator
		}, body.command, body.params ?? {}));
	});
	mount(ROUTES.info, ["GET"], async () => json(deps.info()));
	mount(ROUTES.events, ["GET"], async (request) => {
		ensureWatch();
		return sse(request.signal, deps.signal, (send) => {
			subscribers.add(send);
			return () => {
				subscribers.delete(send);
			};
		});
	});
	return () => {
		stopWatch?.();
		subscribers.clear();
		for (const d of disposers) Promise.resolve(d()).catch(() => void 0);
	};
}
// src/host/index.ts
const name = "transo-lab-materials";
const configSchema = z.object({
	dataDir: z.string().default(""),
	operator: z.string().default(""),
	node: z.string().default("")
});
function nodeBinary(configured) {
	if (configured !== "") return configured;
	return process.versions.electron === void 0 ? process.execPath : "node";
}
function apply(ctx, rawConfig = {}) {
	const config = configSchema.parse(rawConfig ?? {});
	const logger = ctx.logger("transo-lab-materials");
	const lifetime = new AbortController();
	const dataDir = resolveDataDir(void 0, config.dataDir);
	const operator = resolveOperator(void 0, config.operator);
	const store = new LabStore(dataDir);
	const runtime = {
		node: nodeBinary(config.node),
		cli: cliPath,
		dataDir,
		operator
	};
	store.init().then(() => {
		logger.info("data directory ready: %s", dataDir);
	}, (error) => {
		logger.warn("data directory init failed: %s", error instanceof Error ? error.message : String(error));
	});
	ctx.inject(["skills"], (skillsCtx) => {
		const registry = skillsCtx.get("skills");
		if (registry === void 0 || typeof registry.registerProvider !== "function") return;
		skillsCtx.effect(() => registry.registerProvider(() => createSkillProvider(runtime)), "transo-lab-materials: skills");
	});
	ctx.inject(["connection"], (connCtx) => {
		const connection = connCtx.get("connection");
		if (connection === void 0 || typeof connection.fetch?.register !== "function") return;
		connCtx.effect(() => registerRoutes(connection, {
			store,
			defaultOperator: operator,
			signal: lifetime.signal,
			info: () => ({
				dataDir,
				cli: runtime.cli,
				node: runtime.node,
				operator,
				skills: listSkillNames()
			})
		}), "transo-lab-materials: routes");
	});
	ctx.effect(() => () => {
		lifetime.abort();
	}, "transo-lab-materials: dispose");
	logger.info("transo-lab-materials mounted (dataDir=%s)", dataDir);
}
export { apply, name };
