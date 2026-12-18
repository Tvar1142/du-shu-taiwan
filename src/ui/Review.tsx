import { ArrowRight, Check, Eye, PartyPopper } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Entry } from '../data/types'
import type { Grade } from '../schedule'
import type { Preferences } from '../store'
import { Back, ListeningLabel, pronunciation, shuffle, WordAudio, WordMeaning } from './shared'

type Mode = 'recall' | 'audio' | 'context'
const grades: { value: Grade; label: string; className: string }[] = [
  { value: 0, label: 'Again', className: 'grade-again' },
  { value: 3, label: 'Hard', className: 'grade-hard' },
  { value: 4, label: 'Got it', className: 'grade-good' },
  { value: 5, label: 'Easy', className: 'grade-easy' },
]

function makeOptions(entry: Entry, pool: Entry[], mode: Mode) {
  const similar = entry.similar ?? []
  const length = Array.from(entry.term).length
  const shared = pool.filter((item) => item.term !== entry.term && Array.from(item.term).length === length
    && [...entry.term].some((character) => item.term.includes(character)))
  const fallback = pool.filter((item) => item.term !== entry.term && Array.from(item.term).length === length)
  const choices = mode === 'audio'
    ? [...similar, ...shuffle(shared).map((item) => item.term), ...shuffle(fallback).map((item) => item.term)]
    : shuffle(pool.filter((item) => item.example && item.term !== entry.term)).map((item) => item.english || item.meaning)
  const correct = mode === 'audio' ? entry.term : entry.english || entry.meaning
  return shuffle([...new Set([correct, ...choices])].slice(0, 4))
}

function CardPrompt({ entry, pool, mode: initialMode, notation, save }: {
  entry: Entry; pool: Entry[]; mode: Mode; notation: Preferences['notation']; save: (grade: Grade) => Promise<void>
}) {
  const [mode, setMode] = useState(initialMode)
  const [reveal, setReveal] = useState(false)
  const [answer, setAnswer] = useState<string | null>(null)
  const [options] = useState(() => makeOptions(entry, pool, initialMode))
  const [pending, setPending] = useState(false)
  const correct = mode === 'audio' ? entry.term : entry.english || entry.meaning
  const answered = answer !== null
  const shown = reveal || answered
  async function submit(grade: Grade) {
    if (pending) return
    setPending(true)
    try { await save(grade) } finally { setPending(false) }
  }
  return <section className="panel review-card">
    <span className="chip muted-chip">{mode === 'audio' ? 'Listen and match' : mode === 'context' ? 'Read in context' : 'Read and recall'}</span>
    {mode === 'audio' ? <><ListeningLabel /><h2>Which word did you hear?</h2>
      <WordAudio term={entry.term} zhuyin={entry.zhuyin} label="Listen" />
      <button className="button subtle" disabled={answered} onClick={() => setMode('recall')}>Switch to reading</button></>
      : mode === 'context' ? <><h2>What does the highlighted word mean?</h2><p className="context-sentence han" lang="zh-Hant-TW">
        {entry.example?.split(entry.term).map((part, index) => <span key={index}>{index > 0 && <mark>{entry.term}</mark>}{part}</span>)}
      </p></>
      : <><h2 className="review-term han" lang="zh-Hant-TW">{entry.term}</h2><p className="muted" lang="en">Try to say the word and recall its meaning. Then reveal the answer.</p></>}
    {mode !== 'recall' && <div className={'options ' + (mode === 'audio' ? 'audio-options' : '')}>
      {options.map((option) => <button key={option} className={'button option ' + (answered
        ? option === correct ? 'answer-right' : option === answer ? 'answer-wrong' : '' : '')}
        lang={/\p{Script=Han}/u.test(option) ? 'zh-Hant-TW' : undefined}
        disabled={answered} onClick={() => setAnswer(option)}>{option}</button>)}
    </div>}
    {mode === 'recall' && !shown && <button className="button primary reveal-button" onClick={() => setReveal(true)}><Eye size={19} />Show answer</button>}
    {shown && <div className="review-answer">
      {answered && <p role="status" className="answer-feedback">{answer === correct ? 'Correct!' : 'Try this one again later.'}</p>}
      <p className="pronunciation" lang="zh-Hant-TW">{entry.term} · {pronunciation(entry, notation)}</p>
      <WordMeaning entry={entry} />
      {entry.example && mode !== 'context' && <p className="example" lang="zh-Hant-TW">{entry.example}</p>}
      <WordAudio term={entry.term} zhuyin={entry.zhuyin} />
      {mode === 'recall' ? <div className="grade-buttons">{grades.map((grade) =>
        <button key={grade.value} className={'button ' + grade.className} disabled={pending} onClick={() => void submit(grade.value)}>{grade.label}</button>)}</div>
        : <button className="button primary" disabled={pending} onClick={() => void submit(answer === correct ? 4 : 0)}>Next<ArrowRight size={18} /></button>}
    </div>}
  </section>
}

export default function Review({ terms: queued, lexicon, pool, notation, save, onBack }: {
  terms: string[]; lexicon: Map<string, Entry>; pool: Entry[]; notation: Preferences['notation']
  save: (entry: Entry, grade: Grade) => Promise<boolean>; onBack: () => void
}) {
  const [terms] = useState(queued)
  const [index, setIndex] = useState(0)
  const focusTarget = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (index) focusTarget.current?.focus()
  }, [index])
  const entry = lexicon.get(terms[index])
  if (!entry) return <div className="review-wrap">
    <Back onClick={onBack}>Back to Home</Back>
    <section className="panel review-card completion">
      <span className="success-icon">{terms.length ? <PartyPopper size={34} /> : <Check size={34} />}</span>
      <h1 tabIndex={-1} ref={focusTarget}>{terms.length ? 'Practice complete' : 'You’re caught up'}</h1>
      <p>{terms.length ? `You practiced ${index} ${index === 1 ? 'card' : 'cards'}.` : 'Explore the learning path or come back later.'}</p>
      <button className="button primary" onClick={onBack}>Back to home<ArrowRight size={18} /></button>
    </section>
  </div>
  const mode: Mode = index % 3 === 1 ? 'audio' : index % 3 === 2 && entry.example?.includes(entry.term) ? 'context' : 'recall'
  return <div className="review-wrap">
    <Back onClick={onBack}>Leave review</Back>
    <div className="review-progress" tabIndex={-1} ref={focusTarget}><span>Daily review</span><span>{index + 1} / {terms.length}</span></div>
    <progress className="progress-track" aria-label="Review progress" value={index} max={terms.length} />
    <CardPrompt key={entry.term} entry={entry} pool={pool} mode={mode} notation={notation} save={async (grade) => {
      if (await save(entry, grade)) setIndex((current) => current + 1)
    }} />
  </div>
}
