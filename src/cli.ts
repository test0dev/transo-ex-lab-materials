#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises'
import { commandList, execute, openLab } from './core/lab.ts'
import { resolveOperator } from './core/lab.ts'

const USAGE = `transo-lab <entity> <verb> [--param value ...] [--json '{...}'|@file|-]

Global options: --data-dir PATH  --operator NAME  --pretty  --out FILE
Output: one JSON line {"ok":true,"data":...} or {"ok":false,"error":{"code","message"}}; exit code 0 on success.
Run "transo-lab schema" for the full command list, enums and custom field definitions.
Env: LAB_MATERIALS_DATA_DIR, LAB_MATERIALS_OPERATOR.`

function camel(key: string): string {
  return key.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())
}

interface Parsed {
  positional: string[]
  flags: Record<string, unknown>
}

function parseArgs(argv: string[]): Parsed {
  const positional: string[] = []
  const flags: Record<string, unknown> = {}
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] as string
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const body = arg.slice(2)
    const eq = body.indexOf('=')
    if (eq >= 0) {
      flags[camel(body.slice(0, eq))] = body.slice(eq + 1)
      continue
    }
    const next = argv[i + 1]
    if (next === undefined || (next.startsWith('--') && next.length > 2)) {
      flags[camel(body)] = true
    } else {
      flags[camel(body)] = next
      i += 1
    }
  }
  return { positional, flags }
}

async function readJsonFlag(value: unknown): Promise<Record<string, unknown>> {
  if (value === undefined) return {}
  if (typeof value !== 'string') throw new Error('--json needs a value')
  let text = value
  if (value === '-') text = await new Promise<string>((res, rej) => {
    const chunks: Buffer[] = []
    process.stdin.on('data', c => chunks.push(c as Buffer))
    process.stdin.on('end', () => { res(Buffer.concat(chunks).toString('utf8')) })
    process.stdin.on('error', rej)
  })
  else if (value.startsWith('@')) text = await readFile(value.slice(1), 'utf8')
  const parsed: unknown = JSON.parse(text)
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('--json must be an object')
  return parsed as Record<string, unknown>
}

function resolveCommand(positional: string[]): { command: string; rest: string[] } | undefined {
  const [a, b, ...rest] = positional
  if (a === undefined) return undefined
  const known = new Set(commandList().map(c => c.command))
  if (a.includes('.') && known.has(a)) return { command: a, rest: [b, ...rest].filter((x): x is string => x !== undefined) }
  if (b !== undefined && known.has(`${a}.${b}`)) return { command: `${a}.${b}`, rest }
  if (known.has(a)) return { command: a, rest: [b, ...rest].filter((x): x is string => x !== undefined) }
  return { command: b === undefined ? a : `${a}.${b}`, rest }
}

async function main(): Promise<number> {
  const { positional, flags } = parseArgs(process.argv.slice(2))
  if (positional.length === 0 || flags.help === true) {
    process.stderr.write(`${USAGE}\n`)
    return positional.length === 0 && flags.help !== true ? 2 : 0
  }
  const resolved = resolveCommand(positional)
  if (resolved === undefined) return 2
  const { dataDir, operator, pretty, out, json, help: _help, ...params } = flags
  const extra: Record<string, unknown> = {}
  const firstToken = commandList().find(c => c.command === resolved.command)?.def.params.split(' ')[0] ?? ''
  const positionalKey = /^([A-Za-z]+)\*$/.exec(firstToken)?.[1]
  if (resolved.rest[0] !== undefined && positionalKey !== undefined && params[positionalKey] === undefined) extra[positionalKey] = resolved.rest[0]
  let merged: Record<string, unknown>
  try {
    merged = { ...(await readJsonFlag(json)), ...extra, ...params }
  } catch (error) {
    process.stdout.write(`${JSON.stringify({ ok: false, error: { code: 'invalid', message: error instanceof Error ? error.message : String(error) } })}\n`)
    return 1
  }
  const ctx = openLab({ dataDir: typeof dataDir === 'string' ? dataDir : undefined })
  ctx.operator = resolveOperator(typeof operator === 'string' ? operator : undefined)
  const result = await execute(ctx, resolved.command, merged)
  if (result.ok && typeof out === 'string') {
    await writeFile(out, `${JSON.stringify(result.data, null, 2)}\n`, 'utf8')
    result.data = { path: out }
  }
  process.stdout.write(`${JSON.stringify(result, null, pretty === true ? 2 : undefined)}\n`)
  return result.ok ? 0 : 1
}

main().then(code => { process.exitCode = code }, (error: unknown) => {
  process.stdout.write(`${JSON.stringify({ ok: false, error: { code: 'internal', message: error instanceof Error ? error.message : String(error) } })}\n`)
  process.exitCode = 1
})
