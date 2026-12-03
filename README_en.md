# @transo/transo-lab-materials

[简体中文](README.md)

A local laboratory materials manager for Transo Reasona. It is a Cordis bundle plugin that adds:

- **Samples** – custom sample types and fields (built-in presets for serum, plasma, tissue, cells, DNA, RNA and protein, each with an icon, and a one-click fill-in), barcode registration and fast search, a full lifecycle (store, dispense, transfer, return, derive, discard), a four-level storage tree (fridge → cabinet → shelf → position), bulk actions, saved filter views and an automatic circulation log.
- **Materials** – master data, multiple batches and units, receive / issue / return / stocktake / scrap, scan in and out, expiry and low-stock alerts, and an approval step for critical materials. Custom fields exist on master data, batches, documents and equipment.
- **Equipment** – register → maintain → retire, usage records tied to a person and project, a central ledger with live status, and conflict-free reservations.

Everything runs locally. There is no remote service. Data is plain JSON in a directory you choose.

## Architecture

```text
 right-sidebar panel (React)        agents (skills + shell)
        │  fetch + SSE                    │  node lib/cli.js
        ▼                                 ▼
   Transo Reasona host routes ┐    CLI (same code, no HTTP)
                              ▼
                 core library (pure TypeScript)
                              ▼
                      data directory (JSON)
```

The UI and the CLI share one command registry (`entity.verb`, e.g. `samples.create`). The host exposes it at `POST /api/transo-lab-materials/cmd`; the CLI calls it in-process. Both read and write the data directory directly and take a directory lock, so they can run at the same time.

### Data directory

Resolution order: `--data-dir` → `LAB_MATERIALS_DATA_DIR` → plugin option `dataDir` → `~/.transo/lab-materials`.

```text
meta.json                 schema version and counters
config/*.json             custom-fields, people, projects, alerts, storage tree
samples/ materials/ batches/ stock-tx/ approvals/
equipment/ maintenance/ usage/ reservations/   one JSON file per record
events/<yyyy-mm>.jsonl    append-only audit log (time, person, location, status)
```

Writes are atomic (temp file + rename) and serialized with a directory lock. Stock balances are derived from the transaction ledger; `doctor` verifies them and can repair derivable problems.

The **operator** is only an audit label. There is no permission enforcement; approvals are plain status transitions recorded with the operator's name.

## Using it

### Sidebar panel

Two entries open the same panel: the **Lab** tab in the right sidebar, and the **Lab** entry in the left sidebar's panel list (just below Plugins), which shows it as a full page. It has Samples, Materials, Equipment and Settings views. The UI is composed only from `@deepseek-ai/dsh-client-ui-primitives` and `--dsw-*` design tokens; plugin CSS is layout-only. Layout adapts to the pane width with container queries. Labels (QR + Code 128) print through a hidden frame.

### CLI for agents and scripts

```sh
node lib/cli.js samples create --name "Serum A" --type general --operator alice --data-dir /path/to/data
node lib/cli.js stock issue --material MAT-0001 --qty 10 --operator alice
node lib/cli.js schema          # every command, enums, custom field definitions
node lib/cli.js doctor --fix
```

Every call prints one JSON line `{"ok":true,"data":…}` or `{"ok":false,"error":{"code","message"}}` and exits non-zero on error. Error codes: `invalid`, `not_found`, `conflict`, `state`, `locked`, `io`, `internal`. Pass structured parameters with `--json '{…}'`, `--json @file` or `--json -`.

### Skills

Four skills are registered with the Transo Reasona skill registry (`lab-materials`, `lab-samples`, `lab-stock`, `lab-equipment`). Each skill is served with a runtime block containing the absolute Node and CLI paths and the active data directory, so agents never have to guess them.

## Configuration

`cordis.patch.yml` inserts the plugin with:

| Option | Meaning |
| --- | --- |
| `dataDir` | Data directory; empty uses the default order above. |
| `operator` | Default audit label when a call does not pass one. |
| `node` | Node binary used in the skills' runtime block (defaults to the current one). |

Custom fields, people, projects and expiry alerts are edited in the **Settings** view (or with `config get/set`). **Settings → Custom fields → Add preset fields** (CLI: `fields apply-presets`) adds only the missing sample types and fields and never overwrites existing ones.

## Install into Transo Reasona

```sh
pnpm install && pnpm run build
pnpm dsh plugin --profile web add /path/to/Transo-dsh-lab-materials
```

## Development

```sh
pnpm install
pnpm run typecheck
pnpm run test      # unit, CLI, host and concurrency tests, plus UI style gates
pnpm run build     # lib/index.js (host), lib/cli.js, lib/client.js
```

The tests include style gates for the UI: plugin CSS may not contain literal colors, shadows, font families or `!important`; it may only read `--dsw-*` tokens that exist in the Transo Reasona theme; and the browser bundle may not import Node modules.

## Limits

- One writer lock per data directory; keep the directory on a local disk rather than a network share.
- Custom field definitions are edited per field; there is no migration of existing values when a field is removed or its type changes.
