import { ArrowRight, BookOpen, ChevronLeft, CircleHelp, Headphones, Info, Plus, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Entry } from '../data/types'
import { speak } from '../audio'
import type { Preferences } from '../store'

export type OpenEntry = (entry: Entry) => void

export function Bilingual({ children, english }: { children: ReactNode; english: string }) {
  return <span className="bilingual"><span>{children}</span><small lang="en">{english}</small></span>
}

export function WordMeaning({ entry }: { entry: Entry }) {
  return <>
    <p lang={entry.meaning === entry.english ? 'en' : undefined}>{entry.meaning}</p>
    {entry.english && entry.english !== entry.meaning && <p className="muted english-help" lang="en">{entry.english}</p>}
  </>
}

export function pronunciation(entry: Entry, notation: Preferences['notation']) {
  return (notation === 'pinyin' ? entry.pinyin : entry.zhuyin) || entry.zhuyin || entry.pinyin
}

export function WordAudio({ term, label = '播放讀音', english = 'Play audio', onFailure }: {
  term: string; label?: string; english?: string; onFailure?: () => void
}) {
  const [failed, setFailed] = useState(false)
  return <div className="audio-control">
    <button className="button secondary" type="button" onClick={() => {
      setFailed(false)
      speak(term, () => { setFailed(true); onFailure?.() })
    }}><Volume2 size={18} /><Bilingual english={english}>{label}</Bilingual></button>
    {failed && <small role="status"><Bilingual english="Audio is unavailable.">目前無法播放語音。</Bilingual></small>}
  </div>
}

export function PageIntro({ title, description, english, action }: { title: string; description: string; english?: string; action?: ReactNode }) {
  return <div className="page-intro"><div><h1>{english ? <Bilingual english={english}>{title}</Bilingual> : title}</h1><p>{description}</p></div>{action}</div>
}

export function Back({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="button back" onClick={onClick}><ChevronLeft size={18} />{children}</button>
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="panel empty"><BookOpen size={29} /><h2>{title}</h2><p>{text}</p>{action}</div>
}

export function EntryRow({ entry, onClick }: { entry: Entry; onClick: () => void }) {
  return <button type="button" className="entry-row" onClick={onClick}>
    <span className="entry-headword">{entry.term}</span><span className="muted entry-meaning">{entry.meaning}</span>
    <ArrowRight size={17} aria-hidden="true" />
  </button>
}

export function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} className="dialog" aria-label={title} onCancel={close}
    onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className="dialog-body">
      <div className="dialog-header"><h2>{title}</h2><button type="button" className="icon-button" aria-label="關閉 Close" onClick={close}><X /></button></div>
      {children}
    </div>
  </dialog>
}

export function SaveButton({ saved, onClick }: { saved: boolean; onClick: () => void }) {
  return <button className="button secondary" onClick={onClick} aria-pressed={saved}>
    {saved ? <Info size={17} /> : <Plus size={17} />}<Bilingual english={saved ? 'Added to review' : 'Add to review'}>{saved ? '已加入複習' : '加入複習'}</Bilingual>
  </button>
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="message"><CircleHelp size={17} />{children}</p>
}

export function ListeningLabel() {
  return <div className="listening-icon"><Headphones size={50} strokeWidth={1.3} /></div>
}
