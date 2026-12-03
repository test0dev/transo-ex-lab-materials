---
name: lab-materials
description: Entry point for the local laboratory management data (samples, materials and stock, equipment). Read first for any lab inventory, sample or equipment task; it routes to the specialised lab-* skills.
whenToUse: Any question or action about lab samples, reagents/consumables, instruments, barcodes, storage locations, expiry alerts or audit logs.
---

# Lab materials management

All lab data lives in one local JSON data directory (no server). You read and change it only through the bundled CLI, never by editing files. The CLI is the same engine the sidebar panel uses, so changes show up in the panel live.

## Routing

| Task | Skill |
| --- | --- |
| Register, find, store, dispense, transfer, return, derive, discard samples; storage tree | `lab-samples` |
| Materials master data, batches, receive/issue/return/stocktake/scrap, expiry and low-stock alerts, approvals | `lab-stock` |
| Equipment ledger, maintenance, retirement, usage records, reservations | `lab-equipment` |

## Ground rules

1. Discover before acting: `schema` lists every command with its parameters, enums, custom-field definitions, people and projects.
2. Find things with `search --q <text>` (barcode/id/keyword across all entities) or `scan --code <barcode>` (exact barcode/QR payload).
3. Read-only commands are always safe. Before any write command, tell the user what you are about to change, unless they already asked for exactly that.
4. Always pass `--operator` with the real person; ask when unknown. The audit log (`events list`) records who did what.
5. Errors come back as `{"ok":false,"error":{"code","message"}}`. Codes: `invalid` (fix the parameters), `not_found`, `conflict` (duplicate or occupied; do not retry blindly), `state` (the entity is in the wrong status), `locked` (retry once after a second).
6. Never use `--force` or `--allowExpired` unless the user explicitly asks for it and understands the consequence.
7. Run `doctor` after bulk changes or when something looks inconsistent; `doctor --fix true` only repairs derivable problems (cached balances, missing back links).

## Cross-cutting commands

- `schema`, `info`, `search --q ...`, `scan --code ...`
- `alerts` (expired and expiring batches, low stock, pending approvals)
- `events list [--entity sample --id SMP-000001 --since 2026-01-01 --limit 50]` (audit trail)
- `config get|set --name custom-fields|people|projects|alerts` (change only on request)
- `fields apply-presets` (adds missing preset sample types and fields; never overwrites; safe to run once)
- `export [--out file.json]` (full dump), `doctor`

Barcodes: samples, batches and equipment use their id as the barcode by default (`SMP-000001`, `BAT-000001`, `EQP-0001`); materials resolve by `MAT-0001` or code.
