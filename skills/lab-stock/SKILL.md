---
name: lab-stock
description: Manage lab materials/reagents with multi-batch, multi-unit stock - master data, receiving, issuing (FEFO), returns, stocktake, scrapping, expiry and low-stock alerts, and approval of critical-material issues.
whenToUse: Receiving or using reagents and consumables, checking stock or lots, expiry and low-stock warnings, stocktaking, scrapping, approving or rejecting critical material requests, material master data and batch records.
---

# Materials and stock

Entities: **material** (master data, `MAT-0001`, code unique), **batch** (lot, `BAT-000001`, barcode defaults to id), **stock transaction** (`TX-...`, immutable ledger), **approval** (`APR-0001`). Batch balances are derived from the ledger; `doctor` verifies them.

## Master data

`materials create --code NaCl --name "Sodium chloride" --baseUnit g --units '[{"name":"kg","factor":1000}]' --minStock 500 [--critical true --shelfLifeDays 730 --category salt --supplier X --fields '{...}']`
`materials list [--q text --category c --critical true --low true]` (adds `stock`, `nextExpiry`, `low`), `materials get <id|code>`, `materials update`.

Quantities are stored in the base unit. Pass `--unit kg` on any command to use a defined unit; unknown units are rejected.

## Operations

| Operation | Command | Notes |
| --- | --- | --- |
| Receive | `batches receive --material NaCl --lotNo L1 --qty 2 --unit kg --expiry 2027-06-30` | Same material and lot tops up the existing batch. `--mfgDate` plus the material's shelf life derives the expiry. `--docFields` fills business document custom fields |
| Issue | `stock issue --material NaCl --qty 50 --project P1` or `--batch BAT-000001` | With only `--material` the earliest-expiry non-expired batch that can cover the quantity is used (FEFO). Expired batches are refused |
| Return | `stock return --batch B --qty 10` | Cannot exceed what was issued and not yet returned |
| Stocktake | `stock stocktake --batch B --counted 790` | Records the difference as an adjustment transaction |
| Scrap | `stock scrap --batch B --reason spilled [--qty n]` | Whole batch when `--qty` is omitted |
| History | `stock tx --batch B`, `batches get B`, `batches list --expiringDays 30` | |

Scan flow (barcode gun): `scan --code <payload>` returns the entity; then act on its id.

## Critical materials and approvals

If the material is `critical`, `stock issue` does not touch stock: it returns `{"status":"pending_approval","approval":{...}}`. Tell the user an approval is pending. Only when the user (or the named approver) agrees run `approvals approve --id APR-0001` (books the stock then, re-checking availability) or `approvals reject --id APR-0001 --reason "..."`. Never approve your own request on behalf of the user without being told to. `approvals list --status pending` shows the queue.

## Alerts

`alerts [--expiringDays 30]` → `expired`, `expiring`, `lowStock` (material total below `minStock`) and `pendingApprovals`. Summarise them as a short action list for the user (which lot, how much, when).

## Safety

`--allowExpired true` is only for explicit user instructions. Do not scrap or stocktake without confirmation of the counted quantity.
