// Counts the tokens in your local Claude Code logs and draws assets/claude-tokens.svg.
//
//   node scripts/claude-tokens.mjs
//
// It reads ~/.claude/projects on this computer and makes no network calls. Only daily
// totals are saved (data/claude-tokens.json): no prompts, code, project names or costs.
// Claude Code deletes old logs after 30 days by default, so run it at least once a month.
// Days that were already saved are kept.
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { short, tokensPanel } from './lib/panels.mjs'

const root = new URL('..', import.meta.url)
const dataFile = new URL('data/claude-tokens.json', root)
const readme = new URL('README.md', root)

const homes = process.env.CLAUDE_CONFIG_DIR
  ? process.env.CLAUDE_CONFIG_DIR.split(',').map((d) => d.trim())
  : [join(homedir(), '.claude'), join(homedir(), '.config', 'claude')]
const logs = homes
  .map((d) => join(d, 'projects'))
  .filter(existsSync)
  .flatMap((d) => readdirSync(d, { recursive: true }).filter((f) => f.endsWith('.jsonl')).map((f) => join(d, f)))

// One reply can be logged several times while it streams, so keep the fullest copy of each.
const replies = new Map()
for (const file of logs) {
  for await (const line of createInterface({ input: createReadStream(file), crlfDelay: Infinity })) {
    if (!line.includes('"usage"')) continue
    let entry
    try {
      entry = JSON.parse(line)
    } catch {
      continue
    }
    const u = entry.message?.usage
    if (!u || !entry.timestamp || entry.message.model === '<synthetic>') continue
    const count = [u.input_tokens, u.output_tokens, u.cache_creation_input_tokens, u.cache_read_input_tokens].map((v) => v ?? 0)
    const id = entry.message.id ? `${entry.message.id}:${entry.requestId ?? ''}` : `${file}:${entry.uuid ?? entry.timestamp}`
    const old = replies.get(id)
    if (old && sum(old.count) >= sum(count)) continue
    replies.set(id, { date: old?.date ?? localDate(entry.timestamp), count })
  }
}

const found = {}
for (const { date, count } of replies.values()) {
  const day = (found[date] ??= [0, 0, 0, 0])
  count.forEach((v, i) => (day[i] += v))
}

const data = existsSync(dataFile) ? JSON.parse(readFileSync(dataFile, 'utf8')) : {}
for (const [date, day] of Object.entries(found)) {
  if (sum(day) > sum(data[date] ?? [0])) data[date] = day
}
if (!Object.values(data).some((day) => sum(day) > 0)) {
  console.error('No Claude Code usage found on this computer, so nothing was changed.')
  process.exit(1)
}

const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)))
mkdirSync(new URL('data/', root), { recursive: true })
writeFileSync(dataFile, '{\n' + Object.entries(sorted).map(([d, v]) => `  "${d}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n')
writeFileSync(new URL('assets/claude-tokens.svg', root), tokensPanel(sorted))

const total = short(Object.values(sorted).reduce((t, v) => t + sum(v), 0))
const section = `
## Claude tokens burned

<img src="assets/claude-tokens.svg" width="100%" alt="${total} tokens used with Claude Code, one tower per day" />

<sub>Counted from my own Claude Code logs by <a href="scripts/claude-tokens.mjs">this script</a>. Cached context is included.</sub>
`
const text = readFileSync(readme, 'utf8')
const marked = /(<!-- claude-tokens:start -->)[\s\S]*(<!-- claude-tokens:end -->)/
if (!marked.test(text)) throw new Error('README.md has lost its claude-tokens markers')
writeFileSync(readme, text.replace(marked, (_, a, b) => `${a}\n${section}\n${b}`))

console.log(`${total} tokens over ${Object.keys(sorted).length} days. README.md is updated.`)

function sum(list) {
  return list.reduce((a, b) => a + b, 0)
}

function localDate(iso) {
  const d = new Date(iso)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((v) => String(v).padStart(2, '0')).join('-')
}
