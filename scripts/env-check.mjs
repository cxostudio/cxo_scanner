// npm run env:check: compares your .env.local with .env.example. Prints names only, never values.
import { readFileSync, existsSync } from 'fs'

const REQUIRED = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'API_URL', 'API_KEY', 'OPENROUTER_API_KEY', 'PAGESPEED_API_KEY']
const parse = (f) => Object.fromEntries(readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && l.includes('=')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, '')] }))
const expected = Object.keys(parse('.env.example'))
if (!existsSync('.env.local')) { console.log('No .env.local yet. Run: npm run env:pull'); process.exit(1) }
const mine = parse('.env.local')
const has = (k) => typeof mine[k] === 'string' && mine[k] !== ''
const missingRequired = REQUIRED.filter((k) => !has(k))
const missingOptional = expected.filter((k) => !REQUIRED.includes(k) && !has(k))
const unknown = Object.keys(mine).filter((k) => !expected.includes(k) && !/^(VERCEL|NX_|TURBO_|NEXT_PUBLIC_VERCEL)/.test(k))
console.log(`Set: ${expected.filter(has).length} of ${expected.length} documented variables.`)
console.log(missingRequired.length ? `\nMISSING, a scan will not run:\n  ${missingRequired.join('\n  ')}` : '\nAll required variables are set.')
if (missingOptional.length) console.log(`\nNot set (optional, defaults in code):\n  ${missingOptional.join('\n  ')}`)
if (unknown.length) console.log(`\nIn your file but not in .env.example (add them there, or remove them from Vercel):\n  ${unknown.join('\n  ')}`)
if ((mine.STRIPE_SECRET_KEY || '').startsWith('sk_live_')) console.log('\nWARNING: STRIPE_SECRET_KEY is a LIVE key. Use a test key (sk_test_...) on your machine.')
process.exit(missingRequired.length ? 1 : 0)
