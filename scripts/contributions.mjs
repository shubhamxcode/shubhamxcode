// Draws assets/contributions.svg and saves play/contributions.json, the numbers behind Commit City in the game.
// Runs in GitHub Actions every day. Needs GITHUB_TOKEN and GITHUB_REPOSITORY_OWNER.
import { writeFileSync } from 'node:fs'
import { contributionsPanel } from './lib/panels.mjs'

const login = process.env.GITHUB_REPOSITORY_OWNER
const token = process.env.GITHUB_TOKEN
if (!login || !token) throw new Error('GITHUB_REPOSITORY_OWNER and GITHUB_TOKEN are required')

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'user-agent': login },
  body: JSON.stringify({ query, variables: { login } }),
})
const json = await res.json()
if (!res.ok || json.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`)

const calendar = json.data.user.contributionsCollection.contributionCalendar
const days = calendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, value: d.contributionCount }))
writeFileSync(new URL('../assets/contributions.svg', import.meta.url), contributionsPanel(days, calendar.totalContributions))
writeFileSync(new URL('../play/contributions.json', import.meta.url), JSON.stringify({ from: days[0].date, total: calendar.totalContributions, days: days.map((d) => d.value) }))
console.log(`${calendar.totalContributions} contributions, ${days.length} days`)
