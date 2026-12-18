import { useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Eye, Play, Plus, Search } from 'lucide-react'
import { dataFile, searchEntries } from '../data/catalog'
import type { Entry } from '../data/types'
import { validCustomFields, validTerm, type Preferences } from '../store'
import { Dialog, Empty, EntryRow, Hint, PageIntro, pronunciation, SaveButton, WordAudio, WordMeaning, type OpenEntry } from './shared'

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
        if (!data) throw new Error('Stroke order data is unavailable.')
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
    <div className="stroke-target" ref={target} role="img" aria-label={'Stroke order for ' + entry.term} />
    <button className="button secondary" disabled={status !== 'ready'} onClick={() => void writer.current?.animateCharacter()}>
      <Play size={16} />{status === 'error' ? 'Stroke order unavailable' : status === 'loading' ? 'Loading stroke order…' : 'Play stroke order'}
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
  return <Dialog title="Word details" close={onClose}>
    <div className="word-detail">
      <h3 className="han" lang="zh-Hant-TW">{entry.term}</h3>
      <p className="pronunciation">
        {revealed ? pronunciation(entry, notation) : <button className="button subtle" onClick={() => setRevealed(true)}><Eye size={17} />Show pronunciation</button>}
      </p>
      <div className="definition"><WordMeaning entry={entry} /></div>
      {entry.example && <p className="example" lang="zh-Hant-TW">{entry.example}</p>}
      <div className="actions"><WordAudio term={entry.term} zhuyin={entry.zhuyin} /><SaveButton saved={saved} onClick={onSave} /></div>
    </div>
    {details && <section className="detail-section">
      <h3>Character breakdown</h3>
      <div className="chip-row">{entry.radical && <span className="chip">Radical <span lang="zh-Hant-TW">{entry.radical}</span></span>}
        {entry.components && <span className="chip">Components <span lang="zh-Hant-TW">{entry.components}</span></span>}</div>
      {entry.hint && <p lang="zh-Hant-TW">{entry.hint}</p>}
      {entry.strokes && <StrokeOrder entry={entry} />}
    </section>}
    {Boolean(entry.similar?.length) && <section className="detail-section"><h3>Similar characters</h3>
      <div className="chip-row">{entry.similar?.map((term) => {
        const item = lexicon.get(term)
        return item ? <button className="chip" lang="zh-Hant-TW" key={term} onClick={() => onOpen(item)}>{term}</button>
          : <span className="chip" lang="zh-Hant-TW" key={term}>{term}</span>
      })}</div>
    </section>}
    {related.some((term) => term !== entry.term && lexicon.has(term)) && <section className="detail-section">
      <h3>{Array.from(entry.term).length === 1 ? 'Common combinations' : 'Characters in this word'}</h3>
      <div className="chip-row">{[...new Set(related)].filter((term) => term !== entry.term).map((term) => {
        const item = lexicon.get(term)
        return item && <button className="chip" lang="zh-Hant-TW" key={term} onClick={() => onOpen(item)}>{term}</button>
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
      setError('Enter a Traditional Chinese word, valid Zhuyin and Pinyin, and a meaning.')
      return
    }
    setPending(true)
    const { term, zhuyin, pinyin, meaning } = fields
    if (await add({ term, zhuyin, pinyin, meaning })) close()
    else { setPending(false); setError('Could not save this word. Try again in a moment.') }
  }
  return <Dialog title="Add a custom word" close={close}>
    <form className="form-grid" onSubmit={(event) => void submit(event)}>
      <label>Traditional Chinese word<input lang="zh-Hant-TW" name="term" defaultValue={value} maxLength={32} required /></label>
      <label>Zhuyin<input lang="zh-Hant-TW" name="zhuyin" maxLength={160} placeholder="ㄒㄩㄝˊ ㄒㄧㄠˋ" required /></label>
      <label>Pinyin<input name="pinyin" maxLength={160} placeholder="xué xiào" required /></label>
      <label>Meaning<input name="meaning" maxLength={280} required /></label>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" className="button primary" disabled={pending}><Plus size={17} />Save and add to review</button>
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
    <PageIntro title="Dictionary" description="Look up a word by its characters, pronunciation, or English meaning." action={<button className="button secondary" onClick={add}><Plus size={18} />Add a word</button>} />
    <section className="panel padded">
      <label className="searchbox"><Search size={21} /><input type="search" aria-label="Search dictionary" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Traditional Chinese, Zhuyin, Pinyin, or English" lang="en" /></label>
      {ready === 'loading' && <p role="status" className="muted">Loading the full dictionary…</p>}
      {ready === 'error' && <button className="button secondary" onClick={retry}>Reload dictionary</button>}
      {query.trim() ? <div className="entry-list">
        <p className="muted" role="status">{results.length ? `Showing ${results.length} results` : 'No matching words.'}</p>
        {results.map((entry) => <EntryRow key={entry.term} entry={entry} onClick={() => open(entry)} />)}
      </div> : <div className="dictionary-start"><BookOpen size={25} /><div><h2>Try a search</h2>
        <div className="chip-row">{['學', '捷運', 'ㄊㄞˊ ㄨㄢ', 'bian dang', 'train'].map((item) =>
          <button className="chip" key={item} onClick={() => setQuery(item)}>{item}</button>)}</div></div></div>}
    </section>
    {custom.length > 0 ? <section className="panel padded"><h2>Custom words</h2><div className="entry-list">
      {custom.map((entry) => <EntryRow key={entry.term} entry={entry} onClick={() => open(entry)} />)}</div></section>
      : !query.trim() && <Empty title="No custom words yet" text="Add a word you want to remember with its pronunciation and meaning." />}
    <Hint>You can add dictionary words to your daily review.</Hint>
  </div>
}
