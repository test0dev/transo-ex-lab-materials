import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

const cli = resolve(import.meta.dirname, '../src/cli.ts')

function run(args: string[], env: Record<string, string> = {}, stdin?: string): Promise<{ code: number; out: any; raw: string }> {
  return new Promise(resolvePromise => {
    const child = execFile(process.execPath, ['--import', 'tsx', cli, ...args], { env: { ...process.env, ...env } }, (error, stdout) => {
      let out: unknown
      try {
        out = JSON.parse(stdout)
      } catch {
        out = undefined
      }
      resolvePromise({ code: error === null ? 0 : (error as { code?: number }).code ?? 1, out, raw: stdout })
    })
    if (stdin !== undefined) child.stdin?.end(stdin)
  })
}

test('CLI: JSON envelope, flag mapping, @file and stdin JSON, exit codes', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'lab-cli-'))
  try {
    const base = ['--data-dir', dir]
    const created = await run(['samples.create', '--name', 'Plasma', '--tags', 'a,b', ...base])
    assert.equal(created.code, 0)
    assert.equal(created.out.ok, true)
    const id = created.out.data.items[0].id as string
    assert.equal(created.out.data.items[0].tags.length, 2)

    // positional argument fills the first required parameter
    const got = await run(['samples.get', id, ...base])
    assert.equal(got.out.data.sample.name, 'Plasma')

    // JSON from a file and from stdin
    const file = join(dir, 'params.json')
    await writeFile(file, JSON.stringify({ name: 'From file', fields: {} }))
    const fromFile = await run(['samples.create', '--json', `@${file}`, ...base])
    assert.equal(fromFile.out.data.items[0].name, 'From file')
    const fromStdin = await run(['samples.create', '--json', '-', ...base], {}, JSON.stringify({ name: 'From stdin' }))
    assert.equal(fromStdin.out.data.items[0].name, 'From stdin')

    // structured errors with a non-zero exit code
    const missing = await run(['samples.get', 'SMP-999999', ...base])
    assert.equal(missing.code, 1)
    assert.equal(missing.out.ok, false)
    assert.equal(missing.out.error.code, 'not_found')
    const unknown = await run(['samples.nope', ...base])
    assert.equal(unknown.code, 1)
    assert.equal(unknown.out.error.code, 'invalid')

    // --out writes the result to a file instead of stdout
    const target = join(dir, 'export.json')
    const written = await run(['export', '--out', target, ...base])
    assert.equal(written.out.data.path, target)
    const exported = JSON.parse(await readFile(target, 'utf8')) as { schema: number; data: { samples: unknown[] } }
    assert.equal(exported.schema, 1)
    assert.equal(exported.data.samples.length, 3)

    // data dir from the environment
    const viaEnv = await run(['info'], { LAB_MATERIALS_DATA_DIR: dir })
    assert.equal(viaEnv.out.data.dataDir, dir)

    // schema describes every command for agents
    const schema = await run(['schema', ...base])
    const commands = (schema.out.data.commands as { command: string }[]).map(c => c.command)
    for (const c of ['samples.create', 'stock.issue', 'equipment.use-start', 'doctor']) assert.ok(commands.includes(c), c)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
