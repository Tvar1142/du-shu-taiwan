import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { loadCourse, loadDictionary, makeLexicon, type CourseData } from './data/catalog'
import type { Entry } from './data/types'
import { initialProgress, loadProgress, updateProgress, type Progress } from './store'
import Dictionary, { CustomWord, EntryDetail } from './ui/Dictionary'
import { dailyQueue, localDay } from './schedule'
import { markReview } from './store'
import Learning from './ui/Learning'
import Review from './ui/Review'
import { passages, type Passage } from './data/passages'
import { ReadingHome, Reader, PastedReader } from './ui/Reading'
import './style.css'

function App() {
  const [course, setCourse] = useState<CourseData | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
  const [progress, setProgress] = useState(initialProgress)
  const [selected, setSelected] = useState<Entry | null>(null)
  const [custom, setCustom] = useState<string | null>(null)
  const [screen, setScreen] = useState('learn')
  const [passage, setPassage] = useState<Passage | null>(null)
  const [session, setSession] = useState<string[]>([])
  const lexicon = useMemo(() => makeLexicon(course?.entries ?? [], entries, progress.custom), [course, entries, progress.custom])
  const blocked = useMemo(() => new Set(course?.simplified), [course])

  function initialize() {
    setStatus('loading')
    void loadCourse().then((data) => {
      setCourse(data)
      return loadDictionary(data.dictionaryChunks)
    }).then((data) => { setEntries(data); setStatus('ready') }).catch(() => setStatus('error'))
  }

  useEffect(() => {
    initialize()
    void loadProgress().then(setProgress)
  }, [])

  async function change(mutate: (state: Progress) => Progress) {
    try { setProgress(await updateProgress(mutate)); return true }
    catch { return false }
  }

  function start() {
    const now = Date.now()
    const order = [...new Set([...progress.saved, ...(course?.entries ?? []).filter((entry) =>
      (entry.level ?? 1) <= progress.preferences.level).map((entry) => entry.term), ...Object.keys(progress.cards)])]
    setSession(dailyQueue(progress.cards, order.filter((term) => lexicon.has(term)), progress.preferences.newLimit,
      progress.days[localDay(now)]?.newCards ?? 0, now).terms)
    setScreen('review')
  }

  const known = new Set(Object.values(progress.cards)
    .filter((card) => [...card.term].length === 1 && card.repetitions >= 2).map((card) => card.term))
  const openReading = () => setScreen('reading')

  return <main className="content">
    <nav className="chip-row mb-5" aria-label="主要導覽">
      <button className="chip" onClick={() => setScreen('learn')}>學習路徑</button>
      <button className="chip" onClick={start}>今日複習</button>
      <button className="chip" onClick={openReading}>閱讀練習</button>
      <button className="chip" onClick={() => setScreen('lookup')}>字詞查詢</button>
    </nav>
    {screen === 'lookup' && <Dictionary lexicon={lexicon} custom={progress.custom} open={setSelected}
      ready={status} retry={initialize} add={() => setCustom('')} />}
    {screen === 'learn' && course && <Learning course={course.entries} progress={progress}
      onLevel={(level) => { void change((state) => ({ ...state, preferences: { ...state.preferences, level } })) }}
      open={setSelected} start={start} />}
    {screen === 'review' && <Review terms={session} lexicon={lexicon} pool={course?.entries ?? []}
      notation={progress.preferences.notation} onBack={() => setScreen('learn')}
      save={(entry, grade) => change((state) => markReview(state, entry.term, grade, Date.now()))} />}
    {screen === 'reading' && <ReadingHome progress={progress} open={(article) => {
      setPassage(article); setScreen('passage')
    }} paste={() => setScreen('paste')} />}
    {screen === 'passage' && passage && <Reader passage={passage} lexicon={lexicon} known={known} progress={progress}
      open={setSelected} add={setCustom} back={openReading} dictionaryStatus={status}
      finish={async () => {
        if (await change((state) => ({ ...state, passages: [...new Set([...state.passages, passage.id])] }))) openReading()
      }} />}
    {screen === 'paste' && <PastedReader lexicon={lexicon} progress={progress} known={known} weights={course?.weights ?? {}}
      blocked={blocked} open={setSelected} add={setCustom} back={openReading} dictionaryStatus={status} />}
    {selected && <EntryDetail key={selected.term} entry={selected} notation="zhuyin" lexicon={lexicon}
      saved={progress.saved.includes(selected.term)} onOpen={setSelected} onClose={() => setSelected(null)}
      onSave={() => { void change((state) => ({ ...state, saved: state.saved.includes(selected.term)
        ? state.saved.filter((term) => term !== selected.term) : [...state.saved, selected.term] })) }} />}
    {custom !== null && <CustomWord value={custom} blocked={blocked} close={() => setCustom(null)}
      add={(entry) => change((state) => ({
        ...state, custom: [...state.custom.filter((item) => item.term !== entry.term), entry],
        saved: [...new Set([...state.saved, entry.term])],
      }))} />}
  </main>
}

registerSW({ immediate: true })
createRoot(document.getElementById('root')!).render(<App />)
