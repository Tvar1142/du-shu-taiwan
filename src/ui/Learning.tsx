import { ArrowRight, Check, ChevronDown, Layers3, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { levels, type Entry } from '../data/types'
import type { Progress } from '../store'
import { EntryRow, PageIntro, SoundPracticeLink, type OpenEntry } from './shared'

export default function Learning({ course, progress, onLevel, open, start }: {
  course: Entry[]; progress: Progress; onLevel: (level: number) => void; open: OpenEntry; start: () => void
}) {
  const [expanded, setExpanded] = useState<number | null>(progress.preferences.level)
  const [limit, setLimit] = useState(18)
  return <div className="page-flow">
    <PageIntro title="Learning path" description="Build up from the characters and words you’re likely to see most often." />
    <SoundPracticeLink />
    {levels.map((level, index) => {
      const number = index + 1
      const entries = course.filter((entry) => entry.level === number)
      const learned = entries.filter((entry) => (progress.cards[entry.term]?.repetitions ?? 0) >= 2).length
      const selected = progress.preferences.level === number
      const isOpen = expanded === number
      return <section key={level.name} className="panel level-panel">
        <button className="level-heading" aria-expanded={isOpen} onClick={() => { setExpanded(isOpen ? null : number); setLimit(18) }}>
          <span className={'level-icon tone-' + number}><Layers3 size={23} /></span>
          <span className="flex-1 text-left"><strong>{level.name}</strong><small>{level.band} · {learned} / {entries.length} learned</small></span>
          {selected && <span className="chip current-chip"><Check size={14} />Current level</span>}
          <ChevronDown className={isOpen ? 'rotate-180' : ''} size={20} />
        </button>
        {isOpen && <div className="level-body">
          <p className="muted">{level.description}</p>
          <button className="button primary" onClick={selected ? start : () => onLevel(number)}>
            {selected ? <ArrowRight size={18} /> : <LockKeyhole size={17} />}
            {selected ? 'Start review' : 'Set as current level'}
          </button>
          <div className="entry-list">{entries.slice(0, limit).map((entry) => <EntryRow entry={entry} key={entry.term} onClick={() => open(entry)} />)}</div>
          {limit < entries.length && <button className="button secondary" onClick={() => setLimit(limit + 24)}>Show more words</button>}
        </div>}
      </section>
    })}
  </div>
}
