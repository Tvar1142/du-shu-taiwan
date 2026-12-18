import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, CircleHelp, Headphones, Info, Plus, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Entry } from '../data/types'
import { playPronunciation, type PlaybackState } from '../audio'
import type { Preferences } from '../store'

export type OpenEntry = (entry: Entry) => void

export function WordMeaning({ entry }: { entry: Entry }) {
  return <>
    {entry.english && <p>{entry.english}</p>}
    {entry.meaning !== entry.english && <p className={entry.english ? 'muted secondary-meaning' : undefined}
      lang={/\p{Script=Han}/u.test(entry.meaning) ? 'zh-Hant-TW' : undefined}>{entry.meaning}</p>}
  </>
}

export function pronunciation(entry: Entry, notation: Preferences['notation']) {
  return (notation === 'pinyin' ? entry.pinyin : entry.zhuyin) || entry.zhuyin || entry.pinyin
}

export function WordAudio({ term, zhuyin, label = 'Play audio' }: { term: string; zhuyin?: string; label?: string }) {
  const [playback, setPlayback] = useState<PlaybackState>('idle')
  const stop = useRef<(() => void) | undefined>(undefined)
  useEffect(() => () => stop.current?.(), [term, zhuyin])
  return <div className="audio-control">
    <button className="button secondary" type="button" onClick={() => {
      stop.current = playPronunciation({ term, zhuyin }, setPlayback)
    }}><Volume2 size={18} />{label}</button>
    {playback === 'loading' && <span className="muted" role="status">Starting audio…</span>}
    {playback === 'error' && <small role="status">Audio couldn’t start. Tap again, or check that your device has a Mandarin voice.</small>}
  </div>
}

export function PageIntro({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="page-intro"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

export function Back({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="button back" onClick={onClick}><ChevronLeft size={18} />{children}</button>
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="panel empty"><BookOpen size={29} /><h2>{title}</h2><p>{text}</p>{action}</div>
}

export function EntryRow({ entry, onClick }: { entry: Entry; onClick: () => void }) {
  return <button type="button" className="entry-row" onClick={onClick}>
    <span className="entry-headword" lang="zh-Hant-TW">{entry.term}</span>
    <span className="muted entry-meaning" lang={!entry.english && /\p{Script=Han}/u.test(entry.meaning) ? 'zh-Hant-TW' : undefined}>
      {entry.english || entry.meaning}
    </span>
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
      <div className="dialog-header"><h2>{title}</h2><button type="button" className="icon-button" aria-label="Close" onClick={close}><X /></button></div>
      {children}
    </div>
  </dialog>
}

export function SaveButton({ saved, onClick }: { saved: boolean; onClick: () => void }) {
  return <button className="button secondary" onClick={onClick} aria-pressed={saved}>
    {saved ? <Info size={17} /> : <Plus size={17} />}{saved ? 'Added to review' : 'Add to review'}
  </button>
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="message"><CircleHelp size={17} />{children}</p>
}

export function ListeningLabel() {
  return <div className="listening-icon"><Headphones size={50} strokeWidth={1.3} /></div>
}

export function SoundPracticeLink() {
  return <a href="#learn/sounds" className="panel practice-link">
    <span className="sound-link-icon" lang="zh-Hant-TW" aria-hidden="true">ㄅ</span>
    <span><strong>Practice Zhuyin</strong><small>Hear the sounds, learn the symbols, and take a short quiz.</small></span>
    <ChevronRight size={19} aria-hidden="true" />
  </a>
}

export function shuffle<T>(array: T[]) {
  const items = [...array]
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[items[index], items[swap]] = [items[swap], items[index]]
  }
  return items
}
