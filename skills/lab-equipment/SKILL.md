---
name: lab-equipment
description: Manage lab equipment - register, maintain/calibrate, retire, record usage by person and project, and reserve instruments without time conflicts; read the central equipment ledger and status.
whenToUse: Registering instruments, starting or ending instrument use, booking an instrument, checking whether equipment is free, maintenance or calibration records, retiring equipment, who used what for which project.
---

# Equipment

Status: `available` ⇄ `in_use` (use-start/use-end) and `available` ⇄ `maintenance` (maintain-start/maintain-end); `retired` is final. Ids `EQP-0001` (barcode defaults to id; serial also resolves).

| Task | Command |
| --- | --- |
| Register | `equipment register --name "Centrifuge" --model X --serial SN1 --category centrifuge --location "Room 2" --owner alice` |
| Ledger / status view | `equipment list [--status available\|in_use\|maintenance\|retired --q text]` (rows include `currentUser`, `nextReservation`) |
| Detail | `equipment get <id>` (usage, maintenance, upcoming reservations, log) |
| Start / end use | `equipment use-start --id E --user bob --project P1 --purpose "spin" [--sampleIds a,b]`, `equipment use-end --id E` |
| Usage records | `equipment usage [--id E --user bob --project P1 --open true]` |
| Maintenance | `equipment maintain-start --id E --kind calibration`, `equipment maintain-end --id E --result ok [--cost n]`, `equipment maintenance [--id E]` |
| Retire | `equipment retire --id E --reason "..."` (cancels future reservations; must not be in use or in maintenance) |
| Reserve | `reservations create --equipment E --user bob --start 2026-12-05T09:00:00+08:00 --end 2026-12-05T11:00:00+08:00 [--project P1]` |
| Cancel / list | `reservations cancel --id RSV-000001`, `reservations list [--equipment E --status booked --from ... --to ...]` |

## Avoiding resource conflicts

- Check `equipment list` or `reservations list --equipment E` before suggesting a time; use ISO-8601 with offset.
- A reservation that overlaps another booked one fails with `conflict`; propose the next free slot instead. `--force true` cancels the clashing bookings: only on the user's explicit decision.
- `use-start` fails if someone else holds a booking covering now (`conflict`), or the equipment is not `available` (`state`).
- When a user finishes work, call `use-end` so the instrument is released and the reservation is marked done.

Custom equipment fields (calibration due date etc.) come from `schema` → `customFields.equipment`, passed as `--fields '{...}'`.
