// Draws the README as a level of the game: the play button, player card, quests, products and inventory.
//   node scripts/level.mjs
// The moving pictures in scripts/renders are frames taken from the game itself, stacked top to bottom.
import { readFileSync } from 'node:fs'
import { C, measure, mix, n, svg, text, textPath } from './lib/draw.mjs'
import { extrude, key, save, spinningCube } from './lib/three.mjs'

const INK = '#15111f'
const PAPER = '#fbf8f0'
const SOFT = '#635d70'
const RED = '#ff5a4d'
const SKY = `<linearGradient id="sky" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2160"/><stop offset=".6" stop-color="#6a3f86"/><stop offset="1" stop-color="#c8657f"/></linearGradient>`

/** A window into the game. loop plays round and round, otherwise it swings there and back. */
function view(name, w, h, frames, { loop = false, seconds = 4.4 } = {}) {
  const data = readFileSync(new URL(`./renders/${name}.webp`, import.meta.url)).toString('base64')
  const order = Array.from({ length: frames }, (_, i) => i)
  if (!loop) order.push(...order.slice(1, -1).reverse())
  return (
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image width="${w}" height="${h * frames}" preserveAspectRatio="none" href="data:image/webp;base64,${data}">` +
    `<animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${seconds}s" repeatCount="indefinite" values="${order.map((i) => `0 ${-i * h}`).join(';')}"/></image></svg>`
  )
}

// A paper card with a thick coloured edge, like the cards in the game.
function frame(w, h, hue, body, label, defs = '') {
  return svg(
    w, h,
    `<rect y="20" width="${w}" height="${h - 20}" rx="22" fill="${mix(hue, INK, 0.42)}"/><g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="${PAPER}"/>${body}</g>`,
    { label, frame: false, defs: `<clipPath id="c"><rect width="${w}" height="${h - 9}" rx="22"/></clipPath>${defs}` }
  )
}

// A glint that runs along a bar, one block after the other.
const shine = (x, y, w, h, r, dur, wait) =>
  `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" rx="${r}" fill="#ffffff" opacity="0"><animate attributeName="opacity" dur="${dur}s" begin="${wait.toFixed(2)}s" repeatCount="indefinite" values="0;.65;0;0" keyTimes="0;.05;.14;1"/></rect>`

// ---------------------------------------------------------------- play

function play() {
  const label = 'Play the game'
  const w = 440
  const edge = mix(C.lime, '#000000', 0.45)
  return svg(
    w, 108,
    `<rect x="3" y="18" width="${w - 6}" height="86" rx="22" fill="${edge}"/>` +
      `<g><animateTransform attributeName="transform" type="translate" dur="2.4s" repeatCount="indefinite" values="0 0;0 0;0 9;0 0;0 0" keyTimes="0;.72;.8;.9;1"/>` +
      `<rect x="3" y="3" width="${w - 6}" height="86" rx="22" fill="${C.lime}"/><rect x="13" y="9" width="${w - 26}" height="66" rx="16" fill="#ffffff" fill-opacity=".24"/>` +
      `<path d="M50 27l34 19-34 19z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      text(label, 110, 60, 42, INK, { face: 'display', track: -0.5 }) + `</g>`,
    { label: 'Play the game', frame: false }
  )
}
save('play.svg', play())
for (const [file, label] of [['portfolio', 'Portfolio'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['email', 'Email']]) save(`key-${file}.svg`, key(label, PAPER))

// ---------------------------------------------------------------- player

save('player.svg', frame(520, 422, C.lime, view('player', 520, 413, 20, { loop: true, seconds: 5 }), 'Shubham as a game character, with Ella floating beside him'))

function stats() {
  const jobs = [['AshnaAI', 6, '#1fa594'], ['AdsFlicker', 13, '#e09d16'], ['RedCircle', 13, RED]]
  const months = jobs.reduce((t, j) => t + j[1], 0)
  const gap = 3
  const cell = (464 - gap * (months - 1)) / months
  let bar = ''
  let names = ''
  let at = 0
  for (const [name, count, color] of jobs) {
    const x = 28 + at * (cell + gap)
    names += text(name, x, 210, 19, INK)
    for (let i = 0; i < count; i++, at++) {
      bar +=
        `<rect x="${n(28 + at * (cell + gap))}" y="154" width="${n(cell)}" height="30" rx="3" fill="${color}"/>` +
        shine(28 + at * (cell + gap), 154, cell, 30, 3, 5, at * 0.06)
    }
  }
  const rows = [['Building', 'Ella, a voice assistant for macOS'], ['Studying', 'B.Tech in IT, graduating May 2027'], ['Looking for', 'Full time full stack and AI roles']]
  const body =
    text('Shubham Varshney', 27, 62, 46, INK, { face: 'display', track: -1.2 }) +
    text('Full Stack & AI Engineer', 28, 96, 25, INK) +
    text('2.5+ years of experience', 28, 142, 19, SOFT) +
    bar + names +
    rows.map(([a, b], i) => text(a, 28, 268 + i * 48, 19, SOFT) + text(b, 150, 268 + i * 48, 21.5, INK)).join('')
  return frame(520, 422, C.lime, body, 'Shubham Varshney, Full Stack and AI Engineer. 2.5+ years of experience at AshnaAI, AdsFlicker and RedCircle. Building Ella, studying B.Tech in IT, open to full time full stack and AI roles.')
}
save('stats.svg', stats())

// ---------------------------------------------------------------- banners

function banner(word, line, colors, id) {
  const body =
    `<rect width="1000" height="140" rx="22" fill="url(#sky)"/>` +
    extrude(word, 36, 96, 78, colors[0], { id, track: -1.5, depth: 12, face: PAPER }) +
    text(line, 790, 82, 25, PAPER, { anchor: 'end' }) +
    colors.map((c, i) => spinningCube(836 + i * 56, 74 - (i % 2) * 8, 18, c, 5 + i)).join('')
  return svg(1000, 140, body, { label: `${word}. ${line}`, frame: false, defs: SKY })
}
save('title-quests.svg', banner('Quests', 'Where I have worked', [C.coral, C.amber, C.teal], 'b1'))
save('title-built.svg', banner('Things I built', 'Click one to open it', [C.violet, C.teal, C.coral], 'b2'))
save('title-inventory.svg', banner('Inventory', 'Tools I build with', [C.lime, C.amber, C.violet], 'b3'))
save('title-bonus.svg', banner('Bonus level', 'My last year on GitHub', [C.lime, C.lime, C.lime], 'b4'))

// ---------------------------------------------------------------- quests and products

function card(id, name, role, when, lines, hue, label, foot) {
  const top = 264
  const body =
    view(id, 520, top, 14, id === 'redcircle' ? { loop: true, seconds: 3 } : {}) +
    `<rect y="${top}" width="520" height="7" fill="${hue}"/>` +
    text(name, 27, top + 52, 38, INK, { face: 'display', track: -0.8 }) +
    (when ? text(when, 492, top + 50, 18.5, SOFT, { anchor: 'end' }) : '') +
    text(role, 28, top + 82, 21, INK) +
    lines.map((l, i) => text(l, 28, top + 114 + i * 26, 19, SOFT)).join('') +
    (foot ? text(foot, 28, top + 114 + lines.length * 26 + 6, 17.5, mix(hue, INK, 0.5)) : '')
  for (const [l, size] of [...lines.map((l) => [l, 19]), [role, 21], [foot ?? '', 17.5]]) if (measure(l, size) > 468) throw new Error(`Too long: ${l}`)
  return frame(520, foot ? 460 : 432, hue, body, label)
}
save('quest-ashnaai.svg', card('ashnaai', 'AshnaAI', 'Full Stack Intern', 'May to Oct 2024', ['Built the platform UI in Next.js and TypeScript', 'with reusable components and REST APIs.'], C.teal, 'AshnaAI, Full Stack Intern, May 2024 to Oct 2024. Built the platform UI in Next.js and TypeScript with reusable components and REST APIs.'))
save('quest-adsflicker.svg', card('adsflicker', 'AdsFlicker', 'Full Stack Engineer', 'Nov 2024 to Nov 2025', ['Built campaign management, tracking and', 'reporting, plus AI ad copy and insights.'], C.amber, 'AdsFlicker, Full Stack Engineer, Nov 2024 to Nov 2025. Built campaign management, tracking and reporting for an ad platform, plus AI ad copy suggestions and performance summaries.'))
save('quest-redcircle.svg', card('redcircle', 'RedCircle', 'Full Stack Engineer', 'Dec 2025 to Dec 2026', ['Built a platform that turns Reddit and X posts', 'into tradable tokens on Solana, APIs included.'], RED, 'RedCircle, Full Stack Engineer, Dec 2025 to Dec 2026. Built a platform that turns Reddit and X posts into tradable tokens on Solana, from token creation and trading to the APIs behind it.'))
save('quest-college.svg', card('college', 'B.Tech', 'Information Technology', 'Graduating May 2027', ['Noida Institute of Engineering', 'and Technology'], C.lime, 'B.Tech in Information Technology, Noida Institute of Engineering and Technology, graduating May 2027.'))

save('built-ella.svg', card('ella', 'Ella', 'Voice assistant for macOS', 'Building now', ['Talks in Hindi and English, sees your screen,', 'handles Gmail and controls Mac apps.'], C.violet, 'Ella, a voice assistant for macOS. Talks in Hindi and English, sees your screen, handles Gmail and controls Mac apps.', 'Swift, SwiftUI, Gemini, Cloudflare Workers, Supabase'))
save('built-paperx.svg', card('paperx', 'PaperX', 'Paper trading for Indian markets', '', ['Virtual money, live NSE and BSE data, and an', 'AI mentor that reviews your trades.'], C.teal, 'PaperX, paper trading for Indian markets. Virtual money, live NSE and BSE data, and an AI mentor that reviews your trades.', 'Next.js, TypeScript, Upstox API, PostgreSQL, Drizzle'))
save('built-reviewiq.svg', card('reviewiq', 'ReviewIQ', 'AI review for GitHub pull requests', '', ['Reads a pull request in context, flags issues', 'and suggests fixes.'], C.coral, 'ReviewIQ, AI review for GitHub pull requests. Reads a pull request in context, flags issues and suggests fixes.', 'React, TypeScript, Node.js, PostgreSQL, Docker'))
save('built-notifyrr.svg', card('notifyrr', 'Notifyrr', 'AI powered website monitoring', '', ['Watches webpages for price drops, tickets', 'and new jobs.'], C.amber, 'Notifyrr, AI powered website monitoring. Watches webpages for price drops, tickets and new jobs.', 'Next.js, TypeScript, Playwright, Gemini, PostgreSQL'))
for (const [id, label, color] of [['paperx', 'PaperX code', C.teal], ['reviewiq', 'ReviewIQ code', C.coral], ['notifyrr', 'Notifyrr code', C.amber]]) save(`key-code-${id}.svg`, key(label, color))

// ---------------------------------------------------------------- inventory

function bag(name, items, hue) {
  const gap = 6
  const cell = (344 - gap * (items.length - 1)) / items.length
  const dark = mix(hue, INK, 0.45)
  let body = `<rect width="400" height="8" fill="${hue}"/>` + text(name, 27, 58, 36, INK, { face: 'display', track: -0.8 })
  items.forEach((item, i) => {
    const x = 28 + i * (cell + gap)
    const y = 146 + i * 44
    body +=
      `<rect x="${n(x)}" y="78" width="${n(cell)}" height="24" rx="5" fill="${hue}" stroke="${dark}" stroke-width="1.5"/>` +
      shine(x, 78, cell, 24, 5, 5, i * 0.22) +
      `<g><animateTransform attributeName="transform" type="translate" dur="2.6s" begin="${-i * 0.4}s" repeatCount="indefinite" values="0 0;0 -4;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"/>` +
      `<path d="M40 ${y - 24}l11 16h-22z" fill="${mix(hue, '#ffffff', 0.35)}"/><path d="M29 ${y - 8}h22l-11 16z" fill="${dark}"/><path d="M40 ${y - 24}l11 16-11 16z" fill="${hue}"/></g>` +
      text(item, 66, y, 25, INK)
  })
  return frame(400, 356, hue, body, `${name}: ${items.join(', ')}`)
}
for (const [file, name, items, color] of [
  ['languages', 'Languages', ['TypeScript', 'JavaScript', 'Python', 'Rust', 'Swift'], C.lime],
  ['frontend', 'Frontend', ['React, Next.js', 'Redux, TanStack Query', 'Tailwind CSS', 'SwiftUI'], C.teal],
  ['backend', 'Backend', ['Node.js', 'Express', 'REST', 'GraphQL', 'WebSockets'], C.amber],
  ['ai', 'AI', ['Agents, tool calling', 'RAG, pgvector', 'Vision and voice', 'Gemini', 'Claude'], C.coral],
  ['data', 'Data', ['PostgreSQL', 'MongoDB', 'Redis', 'Supabase', 'SQLite'], C.violet],
  ['cloud', 'Cloud and tools', ['AWS', 'Cloudflare Workers', 'Docker', 'GitHub Actions', 'Playwright'], '#c9c2d6'],
]) save(`bag-${file}.svg`, bag(name, items, color))
