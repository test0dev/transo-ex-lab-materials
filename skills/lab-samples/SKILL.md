---
name: lab-samples
description: Manage lab samples through their full life cycle (register with barcode, store in the fridge/cabinet/shelf/position tree, dispense, transfer, return, derive aliquots, discard) and read circulation logs for audit or inventory.
whenToUse: Registering or finding samples, putting samples into storage positions, handing samples out or back, deriving aliquots, discarding samples, bulk sample operations, checking where a sample is or who touched it, managing freezers and storage positions.
---

# Samples

Command form: `samples <verb>` and `storage <verb>`. The first positional argument fills the first required parameter, so `samples get SMP-000001` equals `samples get --id SMP-000001`.

## Life cycle

`registered` (no location) or `in_stock` (has a position) → `dispensed` (held by a person) / `in_transit` → `returned` or back to `in_stock` → `discarded` (final).

| Action | Command | Needs | Effect |
| --- | --- | --- | --- |
| Register | `samples create` | `--name` | Barcode defaults to the id; `--count N` makes several; with `--location` it is stored at once |
| Store | `samples store` | `--id --location` | Position must be a free 4th-level node |
| Dispense | `samples dispense` | `--id --to` | Frees the position, holder becomes `--to` |
| Transfer | `samples transfer` | `--id` and `--to` or `--location` | Person hand-over (`in_transit`) or move to another position |
| Return | `samples return` | `--id` | With `--location` it is stored again, otherwise status `returned` |
| Derive | `samples derive` | `--id --count` | Child samples keep a parent link; give each its own position later |
| Discard | `samples discard` | `--id --reason` | Final; frees the position |
| Bulk | `samples bulk` | `--ids a,b --action store\|dispense\|transfer\|return\|discard` | Per-sample result; `--locations p1,p2` pairs one position with each id |

Find: `samples list --status in_stock --type serum --location <storage node id> --holder bob --project P1 --tag urgent --q text`. `--location` accepts any node and includes everything below it. `samples get <id|barcode>` returns the sample, lineage and its full log. `samples history <id>` is the circulation log (time, operator, from/to status and location).

Saved views: `samples views`, `samples view-save --name N --filter '{"status":"in_stock"}'`, `samples view-delete --name N`.

## Custom sample types and fields

`schema` shows `customFields.sampleTypes` (type key → label and field definitions). Pass values as JSON: `--type serum --fields '{"volume":3.5,"anticoagulant":"EDTA"}'`. Required fields and `select` options are enforced.

Built-in presets: `general`, `serum`, `plasma`, `tissue`, `cell`, `dna`, `rna`, `protein`, each with a few optional fields and an icon. `fields apply-presets` adds any missing preset type or field without overwriting existing ones; use it once on an older data directory. Changing definitions (`config set --name custom-fields`) is an admin action: confirm first.

## Storage tree

`storage tree` shows fridge → cabinet → shelf → position with occupancy. Build it top-down:
`storage add --name "Fridge A"`, `storage add --parent <fridge id> --name "Cabinet 1"`, then shelf, then `storage add-positions --parent <shelf id> --names P1,P2,P3 [--capacity 1]`. `storage update`, `storage remove` (only empty leaves). Position capacity defaults to 1; a full position rejects (`conflict`).

## Inventory check recipe

1. `storage tree` to see occupancy per node, 2. `samples list --location <node> --limit 500`, 3. compare with what is physically there, 4. record differences with `samples store/discard/transfer`, 5. `doctor`.

Example: `samples create --name "Plasma 1" --type plasma --fields '{"volume":2}' --location ST-0005 --operator alice`
