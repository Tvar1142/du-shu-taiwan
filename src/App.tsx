import { BookOpen, CircleHelp, CloudOff, House, Layers3, Search, Settings2, TrendingUp } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { warmVoices } from './audio'
import { dataFile, loadCourse, loadDictionary, makeLexicon, type CourseData } from './data/catalog'
import { passages, type Passage } from './data/passages'
import type { Entry } from './data/types'
import { dailyQueue, localDay, type Grade } from './schedule'
import { loadProgress, markReview, updateProgress, type Progress } from './store'
import Dashboard from './ui/Dashboard'
import { PastedReader, Reader, ReadingHome } from './ui/Reading'
import { Empty } from './ui/shared'

const Dictionary = lazy(() => import('./ui/Dictionary'))
const CustomWord = lazy(() => import('./ui/Dictionary').then(({ CustomWord }) => ({ default: CustomWord })))
const EntryDetail = lazy(() => import('./ui/Dictionary').then(({ EntryDetail }) => ({ default: EntryDetail })))
const About = lazy(() => import('./ui/Settings').then(({ About }) => ({ default: About })))
const Metrics = lazy(() => import('./ui/Settings').then(({ Metrics }) => ({ default: Metrics })))
const Learning = lazy(() => import('./ui/Learning'))
const Review = lazy(() => import('./ui/Review'))
const Settings = lazy(() => import('./ui/Settings'))
const Sounds = lazy(() => import('./ui/Sounds'))

const nav = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'learn', label: 'Learn', icon: Layers3 },
  { id: 'reading', label: 'Read', icon: BookOpen },
  { id: 'dictionary', label: 'Lookup', icon: Search },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings2 },
] as const

const externalChange = typeof BroadcastChannel === 'function' ? new BroadcastChannel('du-shu-progress') : undefined
const emptyEntries: Entry[] = []

function route() {
  return window.location.hash.replace(/^#\/?/, '') || 'home'
}

function AppContent({ course, seed, offline }: { course: CourseData; seed: Progress; offline: boolean }) {
  const [screen, setScreen] = useState(route)
  const [progress, setProgress] = useState(seed)
  const [dictionary, setDictionary] = useState(emptyEntries)
  const [readingGlossary, setReadingGlossary] = useState(emptyEntries)
  const [dictionaryStatus, setDictionaryStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [selection, setSelection] = useState<Entry | null>(null)
  const [customForm, setCustomForm] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [session, setSession] = useState<string[] | null>(null)
  const [now, setNow] = useState(Date.now)
  const blocked = useMemo(() => new Set(course.simplified), [course])
  const lexicon = useMemo(() => makeLexicon(course.entries, dictionary.length ? dictionary : readingGlossary, progress.custom),
    [course, dictionary, readingGlossary, progress.custom])
  const selectedPassage = passages.find((passage) => screen === 'reading/' + passage.id)
  const known = useMemo(() => new Set(Object.values(progress.cards)
    .filter((card) => Array.from(card.term).length === 1 && card.repetitions >= 2)
    .map((card) => card.term)), [progress.cards])
  const coverage = [...known].reduce((sum, char) => sum + (course.weights[char] ?? 0), 0) / course.totalWeight * 100
  const needsSavedDictionary = progress.saved.some((term) => !lexicon.has(term))
  const order = [...new Set([
    ...progress.saved,
    ...course.entries.filter((entry) => (entry.level ?? 1) <= progress.preferences.level).map((entry) => entry.term),
    ...Object.keys(progress.cards),
  ])].filter((term) => lexicon.has(term))
  const queue = dailyQueue(progress.cards, order, progress.preferences.newLimit, progress.days[localDay(now)]?.newCards ?? 0, now)

  useEffect(() => {
    const refreshTime = () => setNow(Date.now())
    const sync = () => { void loadProgress().then(setProgress).catch(() => setNotice('Could not load your progress.')) }
    const updateRoute = () => {
      setScreen(route())
      setSelection(null)
      setCustomForm(null)
      setNotice('')
      window.scrollTo({ top: 0 })
      document.getElementById('main')?.focus({ preventScroll: true })
      refreshTime()
    }
    window.addEventListener('hashchange', updateRoute)
    window.addEventListener('focus', refreshTime)
    externalChange?.addEventListener('message', sync)
    const timer = window.setInterval(refreshTime, 30_000)
    return () => {
      window.removeEventListener('hashchange', updateRoute)
      window.removeEventListener('focus', refreshTime)
      externalChange?.removeEventListener('message', sync)
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = progress.preferences.theme
  }, [progress.preferences.theme])

  const ensureDictionary = useCallback(() => {
    setDictionaryStatus('loading')
    void loadDictionary(course.dictionaryChunks).then((entries) => {
      setDictionary(entries)
      setDictionaryStatus('ready')
    }).catch(() => setDictionaryStatus('error'))
  }, [course])
  useEffect(() => {
    if (screen === 'reading/paste' || screen === 'dictionary' || needsSavedDictionary) ensureDictionary()
  }, [screen, needsSavedDictionary, ensureDictionary])
  useEffect(() => {
    if (!selectedPassage || dictionary.length || readingGlossary.length) return
    void dataFile<Entry[]>('reading').then(setReadingGlossary).catch(ensureDictionary)
  }, [selectedPassage, dictionary.length, readingGlossary.length, ensureDictionary])

  async function change(mutate: (state: Progress) => Progress) {
    try {
      const next = await updateProgress(mutate)
      setProgress(next)
      setNow(Date.now())
      externalChange?.postMessage('changed')
      return true
    } catch {
      setNotice('Could not save your progress. Check that your browser allows local storage.')
      return false
    }
  }

  function go(id: string) {
    if (route() !== id) window.location.hash = id
    else window.scrollTo({ top: 0 })
  }

  function start() {
    warmVoices()
    setSession(queue.terms)
    go('review')
  }

  function save(entry: Entry, grade: Grade) {
    return change((state) => markReview(state, entry.term, grade, Date.now()))
  }

  function openPassage(passage: Passage) { go('reading/' + passage.id) }
  const active = screen === 'learn/sounds' ? 'learn' : screen.split('/')[0]
  const activeNav = nav.find((item) => item.id === active)
  const saved = selection ? progress.saved.includes(selection.term) : false
  const isSettings = active === 'settings' || active === 'about'
  const dashboard = screen === 'home' || !activeNav && !['review', 'about'].includes(screen)
  const activeTitle = activeNav?.label ?? (screen === 'review' ? 'Daily review' : 'About')
  return <div className="app-shell">
    <a className="skip-link" href="#main" onClick={(event) => {
      event.preventDefault()
      document.getElementById('main')?.focus()
    }}>Skip to main content</a>
    <aside className="sidebar">
      <a className="brand" href="#home"><span className="brand-icon"><BookOpen size={23} strokeWidth={1.75} /></span>
        <span><strong lang="zh-Hant-TW">讀島</strong><small>Taiwan Mandarin reading</small></span></a>
      <nav aria-label="Main navigation" className="desktop-nav">
        {nav.slice(0, 5).map(({ id, label, icon: Icon }) => <a href={'#' + id} aria-current={active === id ? 'page' : undefined} key={id}>
          <Icon size={20} strokeWidth={1.8} /><span>{label}</span></a>)}
      </nav>
      <div className="sidebar-bottom">
        <nav className="desktop-nav secondary-nav" aria-label="Settings and about">
          <a href="#settings" aria-current={active === 'settings' ? 'page' : undefined}><Settings2 size={20} strokeWidth={1.8} />Settings</a>
          <a href="#about" aria-current={active === 'about' ? 'page' : undefined}><CircleHelp size={20} strokeWidth={1.8} />About</a>
        </nav>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#home" className="mobile-brand"><span className="brand-icon"><BookOpen size={20} /></span><span lang="zh-Hant-TW">讀島</span></a>
          <span className="topbar-title">{activeTitle}</span>
          <div className="topbar-actions">
            {offline && <span className="offline-chip"><CloudOff size={15} />Ready offline</span>}
            <a href={isSettings ? '#about' : '#settings'} className="icon-button mobile-settings" aria-label={isSettings ? 'About' : 'Settings'}>
              {isSettings ? <CircleHelp size={21} /> : <Settings2 size={21} />}</a>
          </div>
        </div>
      </header>
      <main id="main" className={'content ' + (dashboard ? 'content-dashboard' : '')} tabIndex={-1}>
        {notice && <p role="alert" className="error page-error">{notice}</p>}
        <Suspense fallback={<p className="muted" role="status">Loading…</p>}>
          {dashboard && <Dashboard progress={progress} due={queue.due.length} fresh={queue.fresh.length} known={known.size}
            coverage={coverage} start={start} learn={() => go('learn')} reading={() => go('reading')}
            open={openPassage} metrics={() => go('progress')} now={now} />}
          {screen === 'learn' && <Learning course={course.entries} progress={progress} start={start} open={setSelection}
            onLevel={(level) => { void change((state) => ({ ...state, preferences: { ...state.preferences, level } })) }} />}
          {screen === 'learn/sounds' && <Sounds />}
          {screen === 'review' && <Review terms={session ?? queue.terms} lexicon={lexicon} pool={course.entries}
            notation={progress.preferences.notation} save={save} onBack={() => go('home')} />}
          {screen === 'reading' && <ReadingHome progress={progress} open={openPassage} paste={() => go('reading/paste')} />}
          {selectedPassage && <Reader key={selectedPassage.id} passage={selectedPassage} lexicon={lexicon} progress={progress}
            known={known} open={setSelection} add={setCustomForm} back={() => go('reading')} dictionaryStatus={readingGlossary.length || dictionary.length ? 'ready' : dictionaryStatus}
            finish={async () => {
              if (progress.passages.includes(selectedPassage.id) || await change((state) => ({
                ...state, passages: [...new Set([...state.passages, selectedPassage.id])],
              }))) go('reading')
            }} />}
          {screen === 'reading/paste' && <PastedReader lexicon={lexicon} progress={progress} known={known} weights={course.weights}
            blocked={blocked} open={setSelection} add={setCustomForm} back={() => go('reading')} dictionaryStatus={dictionaryStatus} />}
          {screen === 'dictionary' && <Dictionary lexicon={lexicon} custom={progress.custom} open={setSelection}
            add={() => setCustomForm('')} ready={dictionaryStatus} retry={ensureDictionary} />}
          {screen === 'progress' && <Metrics progress={progress} known={known.size} coverage={coverage} now={now} />}
          {screen === 'settings' && <Settings progress={progress} blocked={blocked}
            change={(preferences) => { void change((state) => ({ ...state, preferences: { ...state.preferences, ...preferences } })) }}
            restore={(backup) => change(() => backup)} />}
          {screen === 'about' && <About />}
          {activeNav && !nav.some((item) => item.id === screen) && !selectedPassage && screen !== 'reading/paste' && screen !== 'learn/sounds'
            && <Empty title="Page not found" text="Continue practicing from Home."
              action={<button className="button primary" onClick={() => go('home')}>Back to Home</button>} />}
        </Suspense>
      </main>
    </div>
    <nav className="mobile-nav" aria-label="Main navigation">
      {nav.slice(0, 5).map((item) => <a key={item.id} href={'#' + item.id} aria-current={item.id === active ? 'page' : undefined}>
        <item.icon size={21} strokeWidth={1.8} /><span>{item.label}</span></a>)}
    </nav>
    <Suspense fallback={<p className="dialog-loading" role="status">Loading word details…</p>}>
    {selection && <EntryDetail key={selection.term} entry={selection} notation={progress.preferences.notation}
      lexicon={lexicon} saved={saved} onOpen={setSelection} onClose={() => setSelection(null)}
      onSave={() => { void change((state) => ({ ...state, saved: saved
        ? state.saved.filter((term) => term !== selection.term) : [...new Set([...state.saved, selection.term])] })) }} />}
    {customForm !== null && <CustomWord value={customForm} blocked={blocked} close={() => setCustomForm(null)}
      add={(entry) => change((state) => ({
        ...state, custom: [...state.custom.filter((item) => item.term !== entry.term), entry],
        saved: [...new Set([...state.saved, entry.term])],
      }))} />}
    </Suspense>
  </div>
}

export default function App({ offline }: { offline: boolean }) {
  const [data, setData] = useState<[CourseData, Progress] | null>(null)
  const [error, setError] = useState(false)
  const initialize = useCallback(() => {
    setError(false)
    void Promise.all([loadCourse(), loadProgress()]).then(setData).catch(() => setError(true))
  }, [])
  useEffect(initialize, [initialize])
  if (data) return <AppContent course={data[0]} seed={data[1]} offline={offline} />
  return <main className="startup">
    {error ? <Empty title="Could not open the app" text="Check your internet connection and allow local storage in your browser."
      action={<button className="button primary" onClick={initialize}>Try again</button>} />
      : <><img src={import.meta.env.BASE_URL + 'icon-192.png'} alt="" width="74" height="74" /><p role="status">Getting your practice ready…</p></>}
  </main>
}
