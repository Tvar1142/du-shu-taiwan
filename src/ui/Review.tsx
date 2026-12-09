import { ArrowRight, Check, Eye, PartyPopper } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Entry } from '../data/types'
import type { Grade } from '../schedule'
import type { Preferences } from '../store'
import { Back, Bilingual, ListeningLabel, pronunciation, WordAudio, WordMeaning } from './shared'

type Mode = 'recall' | 'audio' | 'context'
const grades: { value: Grade; label: string; english: string; className: string }[] = [
  { value: 0, label: '再練一次', english: 'Again', className: 'grade-again' },
  { value: 3, label: '有點難', english: 'Hard', className: 'grade-hard' },
  { value: 4, label: '記得', english: 'Got it', className: 'grade-good' },
  { value: 5, label: '很輕鬆', english: 'Easy', className: 'grade-easy' },
]

function shuffle<T>(array: T[]) {
  const items = [...array]
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[items[index], items[swap]] = [items[swap], items[index]]
  }
  return items
}

function makeOptions(entry: Entry, pool: Entry[], mode: Mode) {
  const similar = entry.similar ?? []
  const length = Array.from(entry.term).length
  const shared = pool.filter((item) => item.term !== entry.term && Array.from(item.term).length === length
    && [...entry.term].some((character) => item.term.includes(character)))
  const fallback = pool.filter((item) => item.term !== entry.term && Array.from(item.term).length === length)
  const choices = mode === 'audio'
    ? [...similar, ...shuffle(shared).map((item) => item.term), ...shuffle(fallback).map((item) => item.term)]
    : shuffle(pool.filter((item) => item.example && item.term !== entry.term
      && item.meaning !== entry.meaning)).map((item) => item.meaning)
  const correct = mode === 'audio' ? entry.term : entry.meaning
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
  const correct = mode === 'audio' ? entry.term : entry.meaning
  const answered = answer !== null
  const shown = reveal || answered
  async function submit(grade: Grade) {
    if (pending) return
    setPending(true)
    try { await save(grade) } finally { setPending(false) }
  }
  return <section className="panel review-card">
    <span className="chip muted-chip">{mode === 'audio' ? '聽音辨字' : mode === 'context' ? '句中選義' : '看字回想'}</span>
    {mode === 'audio' ? <><ListeningLabel /><h2><Bilingual english="Which word did you hear?">你聽到哪個字詞？</Bilingual></h2>
      <WordAudio term={entry.term} label="聽讀音" english="Listen" />
      <button className="button subtle" disabled={answered} onClick={() => setMode('recall')}><Bilingual english="Switch to reading">改用看字練習</Bilingual></button></>
      : mode === 'context' ? <><h2><Bilingual english="What does the highlighted word mean?">這句話裡的字詞是什麼意思？</Bilingual></h2><p className="context-sentence han">
        {entry.example?.split(entry.term).map((part, index) => <span key={index}>{index > 0 && <mark>{entry.term}</mark>}{part}</span>)}
      </p><p className="context-target">字詞「{entry.term}」</p></>
      : <><h2 className="review-term han">{entry.term}</h2><p className="muted" lang="en">Try to say the word and recall its meaning. Then reveal the answer.</p></>}
    {mode !== 'recall' && <div className={'options ' + (mode === 'audio' ? 'audio-options' : '')}>
      {options.map((option) => {
        const gloss = mode === 'context' ? (option === correct ? entry : pool.find((item) => item.meaning === option))?.english : undefined
        return <button key={option} className={'button option ' + (answered
        ? option === correct ? 'answer-right' : option === answer ? 'answer-wrong' : '' : '')}
        disabled={answered} onClick={() => setAnswer(option)}>{gloss && gloss !== option ? <Bilingual english={gloss}>{option}</Bilingual> : option}</button>
      })}
    </div>}
    {mode === 'recall' && !shown && <button className="button primary reveal-button" onClick={() => setReveal(true)}><Eye size={19} /><Bilingual english="Show answer">顯示答案</Bilingual></button>}
    {shown && <div className="review-answer">
      {answered && <p role="status" className="answer-feedback"><Bilingual english={answer === correct ? 'Correct!' : 'Try this one again later.'}>{answer === correct ? '答對了！' : '這題可以再練習一次。'}</Bilingual></p>}
      <p className="pronunciation">{entry.term} · {pronunciation(entry, notation)}</p>
      <WordMeaning entry={entry} />
      {entry.example && mode !== 'context' && <p className="example">{entry.example}</p>}
      <WordAudio term={entry.term} />
      {mode === 'recall' ? <div className="grade-buttons">{grades.map((grade) =>
        <button key={grade.value} className={'button ' + grade.className} disabled={pending} onClick={() => void submit(grade.value)}><Bilingual english={grade.english}>{grade.label}</Bilingual></button>)}</div>
        : <button className="button primary" disabled={pending} onClick={() => void submit(answer === correct ? 4 : 0)}><Bilingual english="Next">下一張</Bilingual><ArrowRight size={18} /></button>}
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
    <Back onClick={onBack}>回到首頁</Back>
    <section className="panel review-card completion">
      <span className="success-icon">{terms.length ? <PartyPopper size={34} /> : <Check size={34} />}</span>
      <h1 tabIndex={-1} ref={focusTarget}>{terms.length ? '今天又多認識了一些字！' : '目前沒有待複習的字詞'}</h1>
      <p>{terms.length ? `你完成了 ${index} 張。先休息一下，準備好再繼續。` : '到學習路徑看看，或稍後再回來。'}</p>
      <button className="button primary" onClick={onBack}><Bilingual english="Back to home">回到首頁</Bilingual><ArrowRight size={18} /></button>
    </section>
  </div>
  const mode: Mode = index % 3 === 1 ? 'audio' : index % 3 === 2 && entry.example?.includes(entry.term) ? 'context' : 'recall'
  return <div className="review-wrap">
    <Back onClick={onBack}><Bilingual english="Leave review">離開複習</Bilingual></Back>
    <div className="review-progress" tabIndex={-1} ref={focusTarget}><span>今日複習</span><span>{index + 1} / {terms.length}</span></div>
    <progress className="progress-track" aria-label="複習進度" value={index} max={terms.length} />
    <CardPrompt key={entry.term} entry={entry} pool={pool} mode={mode} notation={notation} save={async (grade) => {
      if (await save(entry, grade)) setIndex((current) => current + 1)
    }} />
  </div>
}
