import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { loadCourse, loadDictionary, makeLexicon, type CourseData } from './data/catalog'
import type { Entry } from './data/types'
import { initialProgress, loadProgress, updateProgress, type Progress } from './store'
import Dictionary, { CustomWord, EntryDetail } from './ui/Dictionary'
import './style.css'

function App() {
  const [course, setCourse] = useState<CourseData | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
  const [progress, setProgress] = useState(initialProgress)
  const [selected, setSelected] = useState<Entry | null>(null)
  const [custom, setCustom] = useState<string | null>(null)
  const [screen, setScreen] = useState('lookup')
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

  return <main className="content">
    <nav className="chip-row mb-5" aria-label="主要導覽">
      <button className="chip" onClick={() => setScreen('lookup')}>字詞查詢</button>
    </nav>
    {screen === 'lookup' && <Dictionary lexicon={lexicon} custom={progress.custom} open={setSelected}
      ready={status} retry={initialize} add={() => setCustom('')} />}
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
