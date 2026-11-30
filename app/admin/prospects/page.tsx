'use client'

// Prospects (outbound): paste stores, we scan their best seller and draft one message per store.
// Nothing is sent to the prospects: copy the message and send it from your own inbox.
// Open with ?key=LAB_KEY. Data: app/api/admin/prospects (lib/prospects.ts).
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/base'

type Prospect = { id: string; url: string; store: string; name: string; status: string; createdAt: string; error: string | null; scanned: string | null; checks: number; issues: number; score: number | null; top: { title: string; reason: string }[]; link: string; message: string }
const RUNNING = new Set(['running', 'server', 'capturing', 'captured', 'judging'])

export default function Prospects() {
  const [key, setKey] = useState('')
  const [list, setList] = useState<Prospect[] | null>(null)
  const [lines, setLines] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState('')
  const started = useRef(new Set<string>())

  const load = useCallback(async (k: string) => {
    const r = await fetch(api(`/admin/prospects?key=${encodeURIComponent(k)}`))
    const d = await r.json()
    if (!r.ok) throw new Error(d.error || String(r.status))
    setList(d.prospects)
    return d.prospects as Prospect[]
  }, [])

  // scan what is waiting, two stores at a time, while this page is open
  const runQueue = useCallback(async (k: string, items: Prospect[]) => {
    const todo = items.filter((p) => RUNNING.has(p.status) && !started.current.has(p.id))
    if (!todo.length) return
    todo.forEach((p) => started.current.add(p.id))
    setBusy(`Scanning ${todo.length} store${todo.length > 1 ? 's' : ''}… keep this page open (about 2 minutes per store, 2 at a time).`)
    const poll = setInterval(() => load(k).catch(() => {}), 10_000)
    let i = 0
    const worker = async () => { while (i < todo.length) { const p = todo[i++]; await fetch(api(`/admin/prospects/run?id=${p.id}&key=${encodeURIComponent(k)}`), { method: 'POST' }).catch(() => {}) } }
    await Promise.all([worker(), worker()])
    clearInterval(poll)
    await load(k).catch(() => {})
    setBusy('')
  }, [load])

  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('key') || ''
    setKey(k)
    load(k).then((items) => runQueue(k, items)).catch((e) => setError(String(e.message || e)))
  }, [load, runQueue])

  const add = async () => {
    setError('')
    const r = await fetch(api(`/admin/prospects?key=${encodeURIComponent(key)}`), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lines }) })
    const d = await r.json()
    if (!r.ok) return setError(d.error || String(r.status))
    setLines('')
    runQueue(key, await load(key))
  }
  const copy = (p: Prospect) => navigator.clipboard.writeText(p.message).then(() => { setCopied(p.id); setTimeout(() => setCopied(''), 1500) })
  const q = key ? `?key=${encodeURIComponent(key)}` : ''

  return (
    <main className="min-h-screen bg-[var(--bg)] px-[var(--gutter)] py-8 font-[family-name:var(--font-body)] text-[var(--text)]">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Link href={`/admin/leads${q}`} className="text-sm text-[var(--text-muted)] hover:underline">← Leads</Link>
          <h1 className="font-[family-name:var(--font-display)] text-[32px] font-bold tracking-[-0.03em]">Prospects</h1>
          <p className="max-w-[720px] text-sm leading-relaxed text-[var(--text-muted)]">
            Paste stores, one per line, with the contact's name if you have it (<code>store.com, Sarah Jansen</code>). We scan their best-selling product page and draft a message with the three fixes and a private results link. <b className="text-[var(--text)]">Nothing is sent to them:</b> you copy the message and send it yourself. Up to 25 at a time.
          </p>
        </header>
        <div className="flex flex-col gap-2">
          <textarea value={lines} onChange={(e) => setLines(e.target.value)} rows={5} placeholder={'store-one.com, Sarah Jansen\nstore-two.nl\nhttps://store-three.be/products/best-seller, Tom'} className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="cxo-btn cxo-btn-primary" disabled={!lines.trim()} onClick={add}>Scan these stores</button>
            {busy && <span className="text-sm text-[var(--text-muted)]">{busy}</span>}
          </div>
          {error && <p className="text-sm text-[var(--result-fail-fg)]">{error}</p>}
        </div>
        {!list && !error && <p className="text-sm text-[var(--text-muted)]">Loading…</p>}
        {list && list.length === 0 && <p className="text-sm text-[var(--text-muted)]">No prospects yet.</p>}
        <div className="flex flex-col gap-3">
          {(list || []).map((p) => (
            <article key={p.id} className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <a href={p.url} target="_blank" rel="noreferrer" className="font-semibold hover:underline">{p.store}</a>
                {p.name && <span className="text-sm text-[var(--text-muted)]">{p.name}</span>}
                <span className="text-sm text-[var(--text-muted)]">{new Date(p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                <span className="ml-auto text-sm font-semibold">
                  {p.status === 'done' ? `${p.score ?? '–'}/100 · ${p.issues} issues` : p.status === 'failed' ? <span className="text-[var(--result-fail-fg)]">Could not scan{p.error ? `: ${p.error}` : ''}</span> : <span className="text-[var(--text-muted)]">Scanning…</span>}
                </span>
              </div>
              {p.status === 'done' && p.message && (
                <>
                  <textarea readOnly value={p.message} rows={Math.min(16, p.message.split('\n').length + 1)} className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-sm leading-relaxed" />
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className="cxo-btn cxo-btn-primary" onClick={() => copy(p)}>{copied === p.id ? 'Copied' : 'Copy message'}</button>
                    <a href={p.link} target="_blank" rel="noreferrer" className="cxo-btn cxo-btn-ghost">Their results ↗</a>
                    {p.scanned && <span className="truncate text-xs text-[var(--text-muted)]">Scanned: {p.scanned}</span>}
                  </div>
                </>
              )}
              {p.status === 'done' && !p.message && <p className="text-sm text-[var(--text-muted)]">No issue found worth a message on this page.</p>}
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}
