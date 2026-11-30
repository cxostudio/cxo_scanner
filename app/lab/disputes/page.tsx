'use client'

// Lab: where you, the scanner and the second judge don't all agree, across every labelled store.
// Read top down: "you against both" first (your label, or a rule that says something else than you mean),
// then where the scanner is the odd one out (what to fix), then the second judge's own mistakes.
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/base'

type Dispute = { scan: string; url: string; source?: string; id: string; title: string; you: string; scanner: string; second: string; scannerReason: string; secondReason: string; kind: 'you-vs-both' | 'scanner-wrong' | 'second-wrong' | 'all-differ' }
const WORD: Record<string, string> = { pass: 'Pass', fail: 'Fail', na: 'Not relevant', unknown: "Couldn't check" }
const KIND: Record<Dispute['kind'], { label: string; note: string }> = {
  'you-vs-both': { label: 'You against both judges', note: 'Both AIs agree and you don\'t: check your label, or the rule says something other than what you mean.' },
  'all-differ': { label: 'Everyone differs', note: 'Usually a rule that is unclear: worth rewriting.' },
  'scanner-wrong': { label: 'Scanner wrong, second judge right', note: 'The scanner is the odd one out: these are what to fix (rule, evidence or model).' },
  'second-wrong': { label: 'Second judge wrong', note: 'You and the scanner agree. Nothing to fix in the scan; shows where the second judge is less reliable.' },
}
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

export default function Disputes() {
  const [key, setKey] = useState('')
  const [data, setData] = useState<{ disputes: Dispute[]; confirmed: number } | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('key') || ''
    setKey(k)
    fetch(api(`/lab/disputes${k ? `?key=${encodeURIComponent(k)}` : ''}`))
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || String(r.status)); setData(d) })
      .catch((e) => setError(String(e.message || e)))
  }, [])
  const q = key ? `?key=${encodeURIComponent(key)}` : ''
  const groups = useMemo(() => (Object.keys(KIND) as Dispute['kind'][]).map((k) => ({ k, rows: (data?.disputes || []).filter((d) => d.kind === k) })).filter((g) => g.rows.length), [data])
  // per checkpoint: how often the scanner is the odd one out (the ones to fix first)
  const worst = useMemo(() => {
    const m = new Map<string, { title: string; n: number }>()
    for (const d of data?.disputes || []) if (d.kind === 'scanner-wrong') m.set(d.id, { title: d.title, n: (m.get(d.id)?.n || 0) + 1 })
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 8)
  }, [data])

  return (
    <main className="min-h-screen bg-[var(--bg)] px-[var(--gutter)] py-8 font-[family-name:var(--font-body)] text-[var(--text)]">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Link href={`/lab${q}`} className="text-sm text-[var(--text-muted)] hover:underline">← Lab</Link>
          <h1 className="font-[family-name:var(--font-display)] text-[32px] font-bold tracking-[-0.03em]">Disputes</h1>
          <p className="max-w-[720px] text-sm leading-relaxed text-[var(--text-muted)]">
            Every labelled checkpoint where you, the scanner and the second judge don't all agree. Only scans with a second opinion count: get one from the lab home or from a scan's Compare view.
            {data && <> <b className="text-[var(--text)]">{data.confirmed}</b> labels confirmed by both judges, <b className="text-[var(--text)]">{data.disputes.length}</b> to look at.</>}
          </p>
        </header>
        {error && <p className="text-sm text-[var(--result-fail-fg)]">Could not load: {error}</p>}
        {!data && !error && <p className="text-sm text-[var(--text-muted)]">Loading…</p>}
        {worst.length > 0 && (
          <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="text-sm font-semibold">Fix first: where the scanner is most often the odd one out</h2>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-[var(--text-muted)]">{worst.map((w) => <li key={w.title}><b className="text-[var(--text)]">{w.n}×</b> {w.title}</li>)}</ul>
          </section>
        )}
        {groups.map(({ k, rows }) => (
          <section key={k} className="flex flex-col gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">{KIND[k].label} ({rows.length})</h2>
              <p className="text-sm text-[var(--text-muted)]">{KIND[k].note}</p>
            </div>
            <div className="flex flex-col divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
              {rows.map((d) => (
                <div key={`${d.scan}-${d.id}`} className="flex flex-col gap-1.5 px-4 py-3">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="min-w-0 flex-1 text-sm font-semibold">{d.title}</span>
                    <Link href={`/lab/${d.scan}${q}${q ? '&' : '?'}reveal=1#${d.id}`} className="text-sm text-[var(--text-muted)] underline">{host(d.url)}{d.source && d.source !== 'test' ? ` · ${d.source === 'report' ? 'paid report' : 'free scan'}` : ''}</Link>
                    <span className="text-sm">you: <b>{WORD[d.you] || d.you}</b> · scanner: <b>{WORD[d.scanner] || d.scanner}</b> · second: <b>{WORD[d.second] || d.second}</b></span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">Scanner: {d.scannerReason}</p>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">Second judge: {d.secondReason}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
