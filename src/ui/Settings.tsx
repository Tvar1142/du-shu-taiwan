import { Download, FileUp, HardDrive, Info, Smartphone } from 'lucide-react'
import { useRef, useState } from 'react'
import { levels } from '../data/types'
import { addDays, localDay, streak } from '../schedule'
import { exportBackup, parseBackup, type Preferences, type Progress } from '../store'
import { Dialog, Hint, PageIntro } from './shared'

export function Metrics({ progress, known, coverage, now }: {
  progress: Progress; known: number; coverage: number; now: number
}) {
  const forecast = Array.from({ length: 7 }, (_, index) => addDays(now, index))
  const counts = forecast.map((day, index) => Object.values(progress.cards).filter((card) =>
    localDay(card.due) === localDay(day) || (index === 0 && card.due <= now)).length)
  const maximum = Math.max(...counts, 1)
  const formatter = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'numeric', day: 'numeric' })
  return <div className="page-flow">
    <PageIntro title="Progress" description="See what you’ve learned and what’s coming up for review." />
    <div className="stats-grid">
      {[['Day streak', String(streak(progress.days, now))], ['Known characters', String(known)], ['Text coverage', coverage.toFixed(1) + '%']]
        .map(([label, value]) => <section className="panel padded metric-summary" key={label}><p>{label}</p><h2>{value}</h2></section>)}
    </div>
    <section className="panel padded"><h2>Next seven days</h2><p className="muted">Scheduled cards change as you practice.</p>
      <ol className="forecast">{forecast.map((day, index) => <li key={day}>
        <span>{index === 0 ? 'Today' : formatter.format(day)}</span>
        <div className="forecast-track" aria-hidden="true"><div style={{ width: (counts[index] / maximum * 100) + '%' }} /></div>
        <strong>{counts[index]} cards</strong>
      </li>)}</ol>
    </section>
    <Hint>A character counts as known after two successful reviews in a row. Text coverage estimates how often your known characters appear in a set of Traditional Chinese subtitles.</Hint>
  </div>
}

export default function Settings({ progress, change, restore, blocked }: {
  progress: Progress; change: (preferences: Partial<Preferences>) => void
  restore: (progress: Progress) => Promise<boolean>; blocked: Set<number>
}) {
  const [message, setMessage] = useState('')
  const [candidate, setCandidate] = useState<Progress | null>(null)
  const [restoring, setRestoring] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const { preferences } = progress
  async function read(file?: File) {
    if (!file) return
    try {
      if (file.size > 10_000_000) throw new Error('The backup file is too large.')
      setCandidate(parseBackup(await file.text(), blocked))
      setMessage('')
    } catch (error) { setMessage(error instanceof SyntaxError ? 'This file is not valid JSON.' : (error as Error).message) }
  }
  return <div className="page-flow">
    <PageIntro title="Settings" description="Choose how pronunciation and practice cards appear." />
    <section className="panel padded">
      <h2>Learning preferences</h2>
      <div className="settings-list">
        <label><span>Pronunciation guide</span><select value={preferences.notation} onChange={(event) => change({ notation: event.target.value as Preferences['notation'] })}>
          <option value="zhuyin">Zhuyin · ㄅㄆㄇ</option><option value="pinyin">Pinyin · b p m</option></select></label>
        <label><span>Reading hints</span><select value={preferences.reading} onChange={(event) => change({ reading: event.target.value as Preferences['reading'] })}>
          <option value="unknown">Unknown words</option><option value="always">Always show</option><option value="never">Off</option></select></label>
        <label><span>Daily new cards</span><select value={preferences.newLimit} onChange={(event) => change({ newLimit: Number(event.target.value) })}>
          {Array.from({ length: 31 }, (_, value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>Current level</span><select value={preferences.level} onChange={(event) => change({ level: Number(event.target.value) })}>
          {levels.map((level, index) => <option key={level.band} value={index + 1}>{level.band}</option>)}</select></label>
        <label><span>Appearance</span><select value={preferences.theme} onChange={(event) => change({ theme: event.target.value as Preferences['theme'] })}>
          <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </div>
    </section>
    <section className="panel padded">
      <h2 className="heading-icon"><HardDrive size={22} />Progress backup</h2>
      <p className="muted">Your progress is stored on this device. Export a backup before switching devices.</p>
      <div className="actions settings-actions">
        <button className="button primary" onClick={() => { exportBackup(progress); setMessage('Your backup is ready to download.') }}><Download size={18} />Export backup</button>
        <button className="button secondary" onClick={() => input.current?.click()}><FileUp size={18} />Import backup</button>
        <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Choose a backup file"
          onChange={(event) => { void read(event.target.files?.[0]); event.target.value = '' }} />
      </div>
      {message && <p role="status">{message}</p>}
      {candidate && <Dialog title="Restore progress" close={() => { if (!restoring) setCandidate(null) }}>
        <p>This backup contains {Object.keys(candidate.cards).length} practice cards. Restoring it replaces your current progress and settings.</p>
        <div className="actions settings-actions">
          <button className="button secondary" disabled={restoring} onClick={() => setCandidate(null)}>Cancel</button>
          <button className="button primary" disabled={restoring} onClick={async () => {
            setRestoring(true)
            const success = await restore(candidate)
            setRestoring(false)
            if (success) { setCandidate(null); setMessage('Your progress was restored.') }
          }}>Confirm restore</button>
        </div>
      </Dialog>}
    </section>
    <section className="panel padded">
      <h2 className="heading-icon"><Smartphone size={23} />Add to Home Screen</h2>
      <p>On iPhone, open the site in Safari, tap Share, then choose Add to Home Screen.</p>
      <p className="muted">Open the app while online and wait for Ready offline before going offline.</p>
    </section>
  </div>
}

export function About() {
  return <div className="page-flow">
    <PageIntro title="About 讀島" description="Practice connecting spoken Mandarin to the Traditional Chinese you see in Taiwan." />
    <section className="panel padded about">
      <h2 className="heading-icon"><Info size={22} />Sources and licenses</h2>
      <ul>
        <li>Taiwan pronunciations, radicals, and stroke counts come from the Ministry of Education’s Revised Mandarin Chinese Dictionary via the  <a href="https://github.com/g0v/moedict-data" target="_blank" rel="noreferrer">g0v data conversion</a> under CC BY-ND 3.0 Taiwan.</li>
        <li>English glosses are adapted from <a href="https://cc-cedict.org/wiki/" target="_blank" rel="noreferrer">CC-CEDICT</a>, published by MDBG. CEDICT is copyright Paul Andrew Denisowski (1997–1998), licensed under CC BY-SA 4.0.</li>
        <li>Character frequencies are based on Hermit Dave’s <a href="https://github.com/hermitdave/FrequencyWords/tree/master/content/2018/zh_tw" target="_blank" rel="noreferrer">FrequencyWords Traditional Chinese subtitle data</a> under CC BY-SA 4.0.</li>
        <li>Some character decompositions are adapted from Shaunak Kishore’s <a href="https://github.com/skishore/makemeahanzi" target="_blank" rel="noreferrer">Make Me a Hanzi</a> (LGPL-3.0 or later). Character filtering uses <a href="https://www.unicode.org/license.txt" target="_blank" rel="noreferrer">Unicode Unihan</a> (Unicode License v3).</li>
        <li>Stroke vectors come from <a href="https://github.com/chanind/hanzi-writer-data" target="_blank" rel="noreferrer">Hanzi Writer Data</a>, derived from Make Me a Hanzi and Arphic fonts under the <a href={import.meta.env.BASE_URL + 'licenses/ARPHICPL.TXT'}>Arphic Public License</a>.</li>
        <li>Zhuyin symbol recordings are from the 2017 Ministry of Education <a href="https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/juyin/index.html" target="_blank" rel="noreferrer">Mandarin Phonetic Symbols Handbook</a> open components, under CC BY 4.0. Adapted to MP3. <a href={import.meta.env.BASE_URL + 'licenses/moe-zhuyin-audio.txt'}>Audio license notice</a>.</li>
        <li>Selected word and tone recordings are from Wikimedia Commons. <a href={import.meta.env.BASE_URL + 'licenses/word-audio.txt'}>Recording credits and licenses</a>.</li>
        <li>Original readings, translations, glosses, and character notes are credited to the 讀島 contributors under CC BY 4.0.</li>
      </ul>
    </section>
    <Hint>The Zhuyin chart and selected words have built-in recordings. Other words and pasted text use your device’s Mandarin voices, which may need a connection.</Hint>
  </div>
}
