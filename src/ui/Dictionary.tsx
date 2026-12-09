import { useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Eye, Play, Plus, Search } from 'lucide-react'
import { dataFile, searchEntries } from '../data/catalog'
import type { Entry } from '../data/types'
import { validCustomFields, validTerm, type Preferences } from '../store'
import { Bilingual, Dialog, Empty, EntryRow, Hint, PageIntro, pronunciation, SaveButton, WordAudio, WordMeaning, type OpenEntry } from './shared'

type StrokeData = { strokes: string[]; medians: number[][][] }

function StrokeOrder({ entry }: { entry: Entry }) {
  const target = useRef<HTMLDivElement>(null)
  const writer = useRef<ReturnType<typeof import('hanzi-writer')['default']['create']> | undefined>(undefined)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    let active = true
    const node = target.current
    writer.current = undefined
    setStatus('loading')
    if (!node) return
    const bucket = Math.floor(entry.term.codePointAt(0)! / 256)
    Promise.all([import('hanzi-writer'), dataFile<Record<string, StrokeData>>('strokes-' + bucket)])
      .then(([{ default: HanziWriter }, strokes]) => {
        if (!active) return
        const data = strokes[entry.term]
        if (!data) throw new Error('找不到筆順')
        writer.current = HanziWriter.create(node, entry.term, {
          width: 152, height: 152, padding: 10, strokeColor: '#367c5e',
          outlineColor: '#b5cabc', showOutline: true, charDataLoader: () => Promise.resolve(data),
        })
        setStatus('ready')
      }).catch(() => { if (active) setStatus('error') })
    return () => {
      active = false
      void writer.current?.pauseAnimation()
      node.replaceChildren()
    }
  }, [entry.term])
  return <div className="stroke-demo">
    <div className="stroke-target" ref={target} role="img" aria-label={entry.term + '的筆順'} />
    <button className="button secondary" disabled={status !== 'ready'} onClick={() => void writer.current?.animateCharacter()}>
      <Play size={16} />{status === 'error' ? '無法載入筆順' : status === 'loading' ? '載入筆順中' : '播放筆順'}
    </button>
  </div>
}

export function EntryDetail({ entry, notation, lexicon, saved, onSave, onOpen, onClose }: {
  entry: Entry; notation: Preferences['notation']; lexicon: Map<string, Entry>; saved: boolean
  onSave: () => void; onOpen: OpenEntry; onClose: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const details = ['radical', 'components', 'hint'].some((key) => entry[key as keyof Entry])
  const related = entry.related ?? Array.from(entry.term)
  return <Dialog title="詞條詳解" close={onClose}>
    <div className="word-detail">
      <h3 className="han">{entry.term}</h3>
      <p className="pronunciation">
        {revealed ? pronunciation(entry, notation) : <button className="button subtle" onClick={() => setRevealed(true)}><Eye size={17} /><Bilingual english="Show pronunciation">顯示讀音</Bilingual></button>}
      </p>
      <div className="definition"><WordMeaning entry={entry} /></div>
      {entry.example && <p className="example">{entry.example}</p>}
      <div className="actions"><WordAudio term={entry.term} /><SaveButton saved={saved} onClick={onSave} /></div>
    </div>
    {details && <section className="detail-section">
      <h3>字形拆解</h3>
      <div className="chip-row">{entry.radical && <span className="chip">部首 {entry.radical}</span>}
        {entry.components && <span className="chip">部件 {entry.components}</span>}</div>
      {entry.hint && <p>{entry.hint}</p>}
      {entry.strokes && <StrokeOrder entry={entry} />}
    </section>}
    {Boolean(entry.similar?.length) && <section className="detail-section"><h3>相似字</h3>
      <div className="chip-row">{entry.similar?.map((term) => {
        const item = lexicon.get(term)
        return item ? <button className="chip" key={term} onClick={() => onOpen(item)}>{term}</button>
          : <span className="chip" key={term}>{term}</span>
      })}</div>
    </section>}
    {related.some((term) => term !== entry.term && lexicon.has(term)) && <section className="detail-section">
      <h3>{Array.from(entry.term).length === 1 ? '常見搭配' : '詞中的字'}</h3>
      <div className="chip-row">{[...new Set(related)].filter((term) => term !== entry.term).map((term) => {
        const item = lexicon.get(term)
        return item && <button className="chip" key={term} onClick={() => onOpen(item)}>{term}</button>
      })}</div>
    </section>}
  </Dialog>
}

export function CustomWord({ blocked, value = '', close, add }: {
  blocked: Set<number>; value?: string; close: () => void; add: (entry: Entry) => Promise<boolean>
}) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, input]) => [key, String(input).trim()]))
    if (!validTerm(fields.term, blocked) || !validCustomFields(fields, blocked)) {
      setError('請輸入繁體字、正確的注音、拼音及詞義。')
      return
    }
    setPending(true)
    const { term, zhuyin, pinyin, meaning } = fields
    if (await add({ term, zhuyin, pinyin, meaning })) close()
    else { setPending(false); setError('無法儲存這個詞，請稍後再試。') }
  }
  return <Dialog title="新增自訂生詞" close={close}>
    <form className="form-grid" onSubmit={(event) => void submit(event)}>
      <label>繁體字詞<input name="term" defaultValue={value} maxLength={32} required /></label>
      <label>注音<input name="zhuyin" maxLength={160} placeholder="ㄒㄩㄝˊ ㄒㄧㄠˋ" required /></label>
      <label>拼音<input name="pinyin" maxLength={160} placeholder="xué xiào" required /></label>
      <label>詞義<input name="meaning" maxLength={280} required /></label>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" className="button primary" disabled={pending}><Plus size={17} />儲存並加入複習</button>
    </form>
  </Dialog>
}

export default function Dictionary({ lexicon, custom, open, add, ready, retry }: {
  lexicon: Map<string, Entry>; custom: Entry[]; open: OpenEntry; add: () => void; ready: 'loading' | 'ready' | 'error'; retry: () => void
}) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const results = useMemo(() => searchEntries(lexicon.values(), deferredQuery), [lexicon, deferredQuery])
  return <div className="page-flow">
    <PageIntro title="字詞查詢" english="Dictionary" description="找出耳熟的聲音對應哪些字。" action={<button className="button secondary" onClick={add}><Plus size={18} /><Bilingual english="Add a word">自訂生詞</Bilingual></button>} />
    <section className="panel padded">
      <label className="searchbox"><Search size={21} /><input type="search" aria-label="搜尋字詞 Search dictionary" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Traditional Chinese, Zhuyin, Pinyin, or English" lang="en" /></label>
      {ready === 'loading' && <p role="status" className="muted">正在載入完整字典…</p>}
      {ready === 'error' && <button className="button secondary" onClick={retry}>重新載入字典</button>}
      {query.trim() ? <div className="entry-list">
        <p className="muted" role="status">{results.length ? `顯示 ${results.length} 筆結果` : '找不到符合的字詞。'}</p>
        {results.map((entry) => <EntryRow key={entry.term} entry={entry} onClick={() => open(entry)} />)}
      </div> : <div className="dictionary-start"><BookOpen size={25} /><div><h2>從一個字開始</h2>
        <p>試試看</p><div className="chip-row">{['學', '捷運', 'ㄊㄞˊ ㄨㄢ', 'bian dang', 'train'].map((item) =>
          <button className="chip" key={item} onClick={() => setQuery(item)}>{item}</button>)}</div></div></div>}
    </section>
    {custom.length > 0 ? <section className="panel padded"><h2>自訂生詞</h2><div className="entry-list">
      {custom.map((entry) => <EntryRow key={entry.term} entry={entry} onClick={() => open(entry)} />)}</div></section>
      : !query.trim() && <Empty title="還沒有自訂生詞" text="遇到想記住的詞時，可以加入自己的讀音和詞義。" />}
    <Hint>查到的詞條可以加入每日複習。部分擴充詞條提供英文釋義。</Hint>
  </div>
}
