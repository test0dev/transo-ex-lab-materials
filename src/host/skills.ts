import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BUNDLED_SKILL_RANK = 600
const PROVIDER_NAME = 'transo-lab-materials'

function locate(candidates: string[]): string {
  const hit = candidates.map(c => fileURLToPath(new URL(c, import.meta.url))).find(p => existsSync(p))
  return hit ?? fileURLToPath(new URL(candidates[0] as string, import.meta.url))
}

export const skillsRoot = locate(['../skills/', '../../skills/'])
export const cliPath = locate(['./cli.js', '../../lib/cli.js'])

interface Frontmatter {
  name: string
  description: string
  whenToUse?: string
}

export interface RuntimeInfo {
  node: string
  cli: string
  dataDir: string
  operator: string
}

export interface SkillCandidateLike {
  readonly name: string
  readonly description: string
  readonly whenToUse?: string
  readonly invocation: { readonly modelInvocable: boolean; readonly userInvocable: boolean }
  readonly source: string
  readonly provider: string
  readonly resourceBase: { readonly kind: 'directory'; readonly path: string }
  readonly path: string
  readonly rank: number
  readonly locator: string
}

export interface SkillProviderLike {
  readonly name: string
  readonly list: () => Promise<readonly SkillCandidateLike[]>
  readonly get: (candidate: SkillCandidateLike, options: { signal?: AbortSignal }) => Promise<(Omit<SkillCandidateLike, 'rank' | 'locator'> & { content: string }) | undefined>
}

export function parseSkill(raw: string, path: string): { meta: Frontmatter; content: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (m?.[1] === undefined) throw new Error(`lab-materials skill: ${path} has no frontmatter`)
  const meta: Record<string, string> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  if (!meta.name || !meta.description) throw new Error(`lab-materials skill: ${path} needs name and description`)
  return {
    meta: { name: meta.name, description: meta.description, ...(meta.whenToUse ? { whenToUse: meta.whenToUse } : {}) },
    content: raw.slice(m[0].length).trim(),
  }
}

export function listSkillNames(root = skillsRoot): string[] {
  return readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
}

export function runtimeBlock(info: RuntimeInfo): string {
  return [
    '## Runtime',
    '',
    'Run every lab command through this CLI (absolute paths, already bound to the active data directory):',
    '',
    '```json',
    JSON.stringify({ node: info.node, cli: info.cli, dataDir: info.dataDir, operator: info.operator }, null, 2),
    '```',
    '',
    `Template: \`"${info.node}" "${info.cli}" <entity> <verb> --data-dir "${info.dataDir}" --operator "<who>" [--param value ...]\``,
    '',
    'Always pass `--operator` with the real person performing the action so the audit log is correct. Every call prints one JSON line `{"ok":true,"data":...}` or `{"ok":false,"error":{"code","message"}}`.',
  ].join('\n')
}

export function createSkillProvider(info: RuntimeInfo, root = skillsRoot): SkillProviderLike {
  const candidates: SkillCandidateLike[] = listSkillNames(root).map(dir => {
    const path = join(root, dir, 'SKILL.md')
    const { meta } = parseSkill(readFileSync(path, 'utf8'), path)
    return {
      name: meta.name,
      description: meta.description,
      ...(meta.whenToUse !== undefined ? { whenToUse: meta.whenToUse } : {}),
      invocation: { modelInvocable: true, userInvocable: true },
      provider: PROVIDER_NAME,
      source: 'bundled',
      rank: BUNDLED_SKILL_RANK,
      resourceBase: { kind: 'directory', path: join(root, dir).split(sep).join('/') },
      path,
      locator: path,
    }
  })
  return {
    name: PROVIDER_NAME,
    list: () => Promise.resolve(candidates),
    async get(candidate, options) {
      const raw = await readFile(candidate.locator, { encoding: 'utf8', ...(options.signal !== undefined ? { signal: options.signal } : {}) })
      const { rank: _rank, locator: _locator, ...summary } = candidate
      return { ...summary, content: `${parseSkill(raw, candidate.locator).content}\n\n${runtimeBlock(info)}` }
    },
  }
}
