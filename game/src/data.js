// Everything the game says about Shubham. Keep it in step with the README and the resume.
export const COLORS = {
  lime: '#b8f04a',
  coral: '#ff7a4d',
  red: '#ff5a4d',
  violet: '#a99df5',
  teal: '#35d0ba',
  amber: '#ffc24b',
  cream: '#f1efe9',
}

export const LINKS = {
  portfolio: 'https://shubhamxcode.me',
  linkedin: 'https://www.linkedin.com/in/shubhamxcode',
  x: 'https://x.com/shubhamXcode',
  email: 'mailto:shubh.varshneycode@gmail.com',
  github: 'https://github.com/shubhamxcode',
}

// x and z place the island, h is how high it floats.
export const PLACES = [
  { id: 'hub', x: 0, z: 0, h: 0, r: 12, color: 'lime', name: 'Start' },
  {
    id: 'college', x: -28, z: -8, h: 1.4, r: 8.5, color: 'lime', name: 'B.Tech', kind: 'Education',
    role: 'Information Technology', when: 'Graduating May 2027',
    text: 'Noida Institute of Engineering and Technology.',
    ella: 'He graduates in May 2027. His work so far starts on the next island.',
  },
  {
    id: 'ashnaai', x: -42, z: -33, h: 3, r: 8.5, color: 'teal', name: 'AshnaAI', kind: 'Experience',
    role: 'Full Stack Intern', when: 'May 2024 to Oct 2024',
    text: 'Built the platform UI in Next.js and TypeScript with reusable components and REST APIs.',
    links: [['Visit site', 'https://www.ashna.ai']],
    ella: 'It started here. Watch a page build itself from blocks.',
  },
  {
    id: 'adsflicker', x: -40, z: -62, h: 4.8, r: 8.5, color: 'amber', name: 'AdsFlicker', kind: 'Experience',
    role: 'Full Stack Engineer', when: 'Nov 2024 to Nov 2025',
    text: 'Built campaign management, tracking and reporting for an ad platform, plus AI ad copy suggestions and performance summaries.',
    links: [['Visit site', 'https://adsflicker.com']],
    ella: 'Those bars are ad campaigns: cost per click, per thousand views and per sale.',
  },
  {
    id: 'redcircle', x: -24, z: -87, h: 6.6, r: 8.5, color: 'red', name: 'RedCircle', kind: 'Experience',
    role: 'Full Stack Engineer', when: 'Dec 2025 to Dec 2026',
    text: 'Built a platform that turns Reddit and X posts into tradable tokens on Solana, from token creation and trading to the APIs behind it.',
    links: [['Visit site', 'https://www.redcircle.lol/home']],
    ella: 'Posts go in on one side and come out as coins.',
  },
  {
    id: 'ella', x: 28, z: -8, h: 1.4, r: 8.5, color: 'violet', name: 'Ella', kind: 'Project',
    role: 'Voice assistant for macOS', when: 'Building now',
    text: 'Talks in Hindi and English, summarises Gmail and drafts replies, points things out on your screen, and controls Mac apps.',
    stack: 'Swift, SwiftUI, Gemini, Cloudflare Workers, Supabase',
    links: [['Meet Ella', 'https://heyyella.com']],
    ella: 'Hey, this one is about me!',
  },
  {
    id: 'paperx', x: 42, z: -33, h: 3, r: 8.5, color: 'teal', name: 'PaperX', kind: 'Project',
    role: 'Paper trading for Indian markets',
    text: '₹10 lakh of virtual money, live NSE and BSE data, and an AI mentor that reviews your trades.',
    stack: 'Next.js, TypeScript, Upstox API, PostgreSQL, Drizzle',
    links: [['Try it', 'https://www.paperx.xyz'], ['Code', 'https://github.com/shubhamxcode/paperx']],
    ella: 'Real prices, pretend money. Good way to learn.',
  },
  {
    id: 'reviewiq', x: 40, z: -62, h: 4.8, r: 8.5, color: 'coral', name: 'ReviewIQ', kind: 'Project',
    role: 'AI review for GitHub pull requests',
    text: 'Reads a pull request in context using vector embeddings, then flags issues and suggests fixes.',
    stack: 'React, TypeScript, Node.js, PostgreSQL, Docker',
    links: [['Try it', 'https://www.reviewiq.tech'], ['Code', 'https://github.com/shubhamxcode/ReviewIQ']],
    ella: 'That sheet of light is reading the code, line by line.',
  },
  {
    id: 'notifyrr', x: 24, z: -87, h: 6.6, r: 8.5, color: 'amber', name: 'Notifyrr', kind: 'Project',
    role: 'AI powered website monitoring',
    text: 'Watches webpages for price drops, tickets and new jobs, using Playwright and Gemini.',
    stack: 'Next.js, TypeScript, Playwright, Gemini, PostgreSQL',
    links: [['Try it', 'https://www.notifyrr.xyz'], ['Code', 'https://github.com/shubhamxcode/Notifyrr']],
    ella: 'When one tile on the page changes, it tells you.',
  },
  {
    id: 'city', x: 0, z: -44, h: 3.4, r: 15, color: 'lime', name: 'Commit City', kind: 'GitHub',
    role: 'One tower per day',
    text: 'This city is his GitHub activity for the last year. The taller the tower, the more he did that day.',
    links: [['Open GitHub', LINKS.github]],
    ella: 'Every tower is one day of his work on GitHub.',
  },
  {
    id: 'contact', x: 0, z: -102, h: 8.6, r: 9.5, color: 'lime', name: 'Say hi', kind: 'Contact',
    role: 'Open to full time full stack and AI roles',
    text: 'You made it to the top. Shubham takes products from first idea to production. Tell him about yours.',
    links: [['Email him', LINKS.email], ['LinkedIn', LINKS.linkedin], ['Portfolio', LINKS.portfolio], ['X', LINKS.x]],
    ella: 'Top of the world! Now go say hi to him.',
  },
]

// Bridges, and the part of his stack you pick up on each one.
export const BRIDGES = [
  ['hub', 'city', 'lime', ['TypeScript', 'JavaScript', 'Python']],
  ['city', 'contact', 'lime', ['Rust', 'Swift']],
  ['hub', 'college', 'amber', ['Node.js', 'Express']],
  ['college', 'ashnaai', 'amber', ['REST', 'GraphQL', 'WebSockets']],
  ['hub', 'ella', 'teal', ['React', 'Next.js']],
  ['ella', 'paperx', 'teal', ['Redux', 'TanStack Query']],
  ['paperx', 'reviewiq', 'teal', ['Tailwind CSS', 'SwiftUI']],
  ['ashnaai', 'adsflicker', 'violet', ['PostgreSQL', 'MongoDB', 'Redis']],
  ['adsflicker', 'redcircle', 'violet', ['Supabase', 'SQLite']],
  ['reviewiq', 'notifyrr', 'coral', ['AI agents', 'Tool calling', 'RAG']],
  ['notifyrr', 'contact', 'coral', ['pgvector', 'Vision and voice', 'Gemini', 'Claude']],
  ['redcircle', 'contact', 'cream', ['AWS', 'Docker', 'Playwright']],
]
// The rest of the cloud tools sit on islands rather than bridges.
export const EXTRA_GEMS = [
  ['college', 'cream', 'GitHub Actions', -5, 3.5],
  ['ella', 'cream', 'Cloudflare Workers', 5.5, 3.5],
]
