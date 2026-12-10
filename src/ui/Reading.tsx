import { ArrowRight, BookOpen, Check, ChevronRight, ClipboardPaste, Languages, MessageCircle, Newspaper, Store, TrainFront, Utensils } from 'lucide-react'
import { Fragment, useMemo, useState, type FormEvent } from 'react'
import { passages, type Passage } from '../data/passages'
import { levels, type Entry } from '../data/types'
import { segment, type Token } from '../segment'
import { traditionalGuard, validTerm, type Progress } from '../store'
import { Back, Hint, PageIntro, pronunciation, WordAudio, type OpenEntry } from './shared'

const categoryIcons = { sign: TrainFront, message: MessageCircle, food: Utensils, news: Newspaper, shop: Store }

export function PassageCard({ passage, onClick, complete = false }: { passage: Passage; onClick: () => void; complete?: boolean }) {
  const Icon = categoryIcons[passage.category]
  return <button type="button" className="panel passage-card" onClick={onClick}>
    <span className={'passage-icon category-' + passage.category}><Icon size={22} strokeWidth={1.7} /></span>
    <span className="passage-meta">{passage.setting}{complete && <Check size={15} aria-label="Read" />}</span>
    <strong>{passage.englishTitle}</strong>
    <span className="passage-description">{passage.preview}</span>
    <span className="passage-level">{levels[passage.level - 1].band}<ChevronRight size={17} /></span>
  </button>
}

export function ReadingHome({ progress, open, paste }: { progress: Progress; open: (passage: Passage) => void; paste: () => void }) {
  const [filter, setFilter] = useState(0)
  return <div className="page-flow">
    <PageIntro title="Reading practice" description="Practice with metro signs, menus, and messages from daily life in Taiwan."
      action={<button className="button secondary" onClick={paste}><ClipboardPaste size={18} />Paste text</button>} />
    <div className="chip-row" aria-label="Filter by level">
      <button className="chip" aria-pressed={!filter} onClick={() => setFilter(0)}>All levels</button>
      {levels.map((level, index) => <button className="chip" key={level.band} aria-pressed={filter === index + 1}
        onClick={() => setFilter(index + 1)}>{level.band}</button>)}
    </div>
    <div className="passage-grid">{passages.filter((passage) => !filter || passage.level === filter).map((passage) =>
      <PassageCard key={passage.id} passage={passage} onClick={() => open(passage)} complete={progress.passages.includes(passage.id)} />)}
    </div>
  </div>
}

function WordLine({ tokens, progress, known, open, add }: {
  tokens: Token[]; progress: Progress; known: Set<string>; open: OpenEntry; add: (text: string) => void
}) {
  const { reading, notation } = progress.preferences
  return <p className="reading-line" lang="zh-Hant-TW">{tokens.map((token, index) => {
    if (!token.isHan) return <Fragment key={index}>{token.text}</Fragment>
    const familiar = (progress.cards[token.text]?.repetitions ?? 0) >= 2 || [...token.text].every((char) => known.has(char))
    const help = token.entry && (reading === 'always' || (reading === 'unknown' && !familiar))
    return <button className={'reading-word ' + (familiar ? 'familiar' : '')} key={index}
      aria-label={(familiar ? 'Known word ' : 'Look up ') + token.text}
      onClick={() => token.entry ? open(token.entry) : add(token.text)}>
      {help && <small className="inline-pronunciation">{pronunciation(token.entry!, notation)}</small>}
      <span>{token.text}</span>
    </button>
  })}</p>
}

export function Reader({ passage, lexicon, progress, known, open, add, finish, back, dictionaryStatus }: {
  passage: Passage; lexicon: Map<string, Entry>; progress: Progress; known: Set<string>; open: OpenEntry
  add: (term: string) => void; finish: () => void; back: () => void; dictionaryStatus: string
}) {
  const tokens = passage.lines.map((line) => line.split('|').map((text) => ({
    text, isHan: /^\p{Script=Han}+$/u.test(text), entry: lexicon.get(text),
  })))
  const read = progress.passages.includes(passage.id)
  const [showEnglish, setShowEnglish] = useState(false)
  return <div className="page-flow reader-wrap">
    <Back onClick={back}>All readings</Back>
    <PageIntro title={passage.englishTitle} description={passage.setting + ' · ' + levels[passage.level - 1].band}
      action={<button className="button secondary" aria-expanded={showEnglish} onClick={() => setShowEnglish(!showEnglish)}>
        <Languages size={18} />{showEnglish ? 'Hide English' : 'Show English'}
      </button>} />
    <section className="panel reading-panel">
      <div className="reading-instruction"><BookOpen size={18} />Tap a word for its pronunciation and meaning.</div>
      <h2 className="passage-original-title" lang="zh-Hant-TW">{passage.title}</h2>
      {dictionaryStatus === 'loading' && <p role="status" className="muted">Loading word definitions…</p>}
      {tokens.map((line, index) => <div key={index}>
        <WordLine tokens={line} progress={progress} known={known} open={open} add={add} />
        {showEnglish && <p className="passage-translation">{passage.englishLines[index]}</p>}
      </div>)}
    </section>
    <button className="button primary self-start" onClick={finish}>
      {read ? <Check size={18} /> : <ArrowRight size={18} />}{read ? 'Back to readings' : 'Mark as read'}
    </button>
  </div>
}

export function PastedReader({ lexicon, progress, known, weights, blocked, open, add, back, dictionaryStatus }: {
  lexicon: Map<string, Entry>; progress: Progress; known: Set<string>; weights: Record<string, number>
  blocked: Set<number>; open: OpenEntry; add: (term: string) => void; back: () => void; dictionaryStatus: string
}) {
  const [input, setInput] = useState('')
  const [accepted, setAccepted] = useState('')
  const [error, setError] = useState('')
  const tokens = useMemo(() => accepted.split(/\r?\n/).map((line) => segment(line, lexicon, weights)),
    [accepted, lexicon, weights])
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!traditionalGuard(blocked, input)) {
      setError('Use Traditional Chinese characters in the text you paste.')
      return
    }
    setError('')
    setAccepted(input.trim())
  }
  return <div className="page-flow reader-wrap">
    <Back onClick={back}>All readings</Back>
    <PageIntro title="Read your own text" description="Paste a message or a few lines from a sign or article to see which words you recognize." />
    <form className="panel padded form-grid" onSubmit={submit}>
      <label>Paste Traditional Chinese<textarea value={input} onChange={(event) => setInput(event.target.value)} required maxLength={6000}
        placeholder="Paste a short message or paragraph." rows={5} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary self-start" type="submit">Analyze text<ArrowRight size={18} /></button>
    </form>
    {accepted && <section className="panel reading-panel">
      <div className="reading-instruction"><BookOpen size={18} /><span>Green highlights words you know. Tap a word to look it up.</span></div>
      {dictionaryStatus === 'loading' && <p role="status" className="muted">Loading word definitions…</p>}
      {tokens.map((line, index) => <WordLine key={index} tokens={line} progress={progress} known={known} open={open}
        add={(term) => { if (validTerm(term, blocked)) add(term) }} />)}
      <WordAudio term={accepted.slice(0, 180)} label="Read the opening aloud" />
    </section>}
    <Hint>Pasted text stays on this screen. If a word is missing, you can add it yourself.</Hint>
  </div>
}
