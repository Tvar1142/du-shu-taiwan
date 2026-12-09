import { ArrowRight, BookOpen, Check, ChevronRight, ClipboardPaste, MessageCircle, Newspaper, Store, TrainFront, Utensils } from 'lucide-react'
import { Fragment, useMemo, useState, type FormEvent } from 'react'
import { passages, type Passage } from '../data/passages'
import { levels, type Entry } from '../data/types'
import { segment, type Token } from '../segment'
import { traditionalGuard, validTerm, type Progress } from '../store'
import { Back, Bilingual, Hint, PageIntro, pronunciation, WordAudio, type OpenEntry } from './shared'

const categoryIcons = { sign: TrainFront, message: MessageCircle, food: Utensils, news: Newspaper, shop: Store }

export function PassageCard({ passage, onClick, complete = false }: { passage: Passage; onClick: () => void; complete?: boolean }) {
  const Icon = categoryIcons[passage.category]
  return <button type="button" className="panel passage-card" onClick={onClick}>
    <span className={'passage-icon category-' + passage.category}><Icon size={22} strokeWidth={1.7} /></span>
    <span className="passage-meta">{passage.setting}{complete && <Check size={15} aria-label="已讀完" />}</span>
    <strong><Bilingual english={passage.englishTitle}>{passage.title}</Bilingual></strong>
    <span className="passage-description">{passage.preview}</span>
    <span className="passage-level">{levels[passage.level - 1].band}<ChevronRight size={17} /></span>
  </button>
}

export function ReadingHome({ progress, open, paste }: { progress: Progress; open: (passage: Passage) => void; paste: () => void }) {
  const [filter, setFilter] = useState(0)
  return <div className="page-flow">
    <PageIntro title="閱讀練習" english="Reading practice" description="從捷運標示、菜單和訊息，練習讀身邊的文字。"
      action={<button className="button secondary" onClick={paste}><ClipboardPaste size={18} /><Bilingual english="Paste text">貼上文字</Bilingual></button>} />
    <div className="chip-row" aria-label="依程度篩選">
      <button className="chip" aria-pressed={!filter} onClick={() => setFilter(0)}>所有程度</button>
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
  return <p className="reading-line">{tokens.map((token, index) => {
    if (!token.isHan) return <Fragment key={index}>{token.text}</Fragment>
    const familiar = (progress.cards[token.text]?.repetitions ?? 0) >= 2 || [...token.text].every((char) => known.has(char))
    const help = token.entry && (reading === 'always' || (reading === 'unknown' && !familiar))
    return <button className={'reading-word ' + (familiar ? 'familiar' : '')} key={index}
      aria-label={token.text + (familiar ? '，已熟悉' : '，查看詞義')}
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
  return <div className="page-flow reader-wrap">
    <Back onClick={back}><Bilingual english="All readings">所有閱讀練習</Bilingual></Back>
    <PageIntro title={passage.title} english={passage.englishTitle} description={passage.setting + ' · ' + levels[passage.level - 1].band} />
    <section className="panel reading-panel">
      <div className="reading-instruction"><BookOpen size={18} /><Bilingual english="Tap a word to see its pronunciation and meaning.">點一下字詞，就能查讀音和詞義。</Bilingual></div>
      {dictionaryStatus === 'loading' && <p role="status" className="muted">正在載入補充詞義…</p>}
      {tokens.map((line, index) => <WordLine key={index} tokens={line} progress={progress} known={known} open={open} add={add} />)}
    </section>
    <button className="button primary self-start" onClick={finish}>
      {read ? <Check size={18} /> : <ArrowRight size={18} />}<Bilingual english={read ? 'Back to readings' : 'Mark as read'}>{read ? '已讀完，回到練習' : '讀完了'}</Bilingual>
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
      setError('請先將文字轉為繁體，再貼上閱讀。')
      return
    }
    setError('')
    setAccepted(input.trim())
  }
  return <div className="page-flow reader-wrap">
    <Back onClick={back}><Bilingual english="All readings">所有閱讀練習</Bilingual></Back>
    <PageIntro title="讀自己的文字" english="Read your own text" description="貼上想讀的訊息、標示或文章，看看哪些字詞你已經認得。" />
    <form className="panel padded form-grid" onSubmit={submit}>
      <label><Bilingual english="Paste Traditional Chinese">貼上繁體中文</Bilingual><textarea value={input} onChange={(event) => setInput(event.target.value)} required maxLength={6000}
        placeholder="例如：我下班後去便利商店買晚餐。" rows={5} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary self-start" type="submit"><Bilingual english="Analyze text">分析文字</Bilingual><ArrowRight size={18} /></button>
    </form>
    {accepted && <section className="panel reading-panel">
      <div className="reading-instruction"><BookOpen size={18} /><span>綠底是已熟悉的字詞。點字詞可以查看釋義。</span></div>
      {dictionaryStatus === 'loading' && <p role="status" className="muted">正在載入補充詞義…</p>}
      {tokens.map((line, index) => <WordLine key={index} tokens={line} progress={progress} known={known} open={open}
        add={(term) => { if (validTerm(term, blocked)) add(term) }} />)}
      <WordAudio term={accepted.slice(0, 180)} label="朗讀前段" english="Read the opening aloud" />
    </section>}
    <Hint>文字只留在這個畫面。遇到字典沒有的詞，可以自己加入。</Hint>
  </div>
}
