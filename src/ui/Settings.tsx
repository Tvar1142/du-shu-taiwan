import { Download, FileUp, HardDrive, Info, Smartphone } from 'lucide-react'
import { useRef, useState } from 'react'
import { levels } from '../data/types'
import { addDays, localDay, streak } from '../schedule'
import { exportBackup, parseBackup, type Preferences, type Progress } from '../store'
import { Bilingual, Dialog, Hint, PageIntro } from './shared'

export function Metrics({ progress, known, coverage, now }: {
  progress: Progress; known: number; coverage: number; now: number
}) {
  const forecast = Array.from({ length: 7 }, (_, index) => addDays(now, index))
  const counts = forecast.map((day, index) => Object.values(progress.cards).filter((card) =>
    localDay(card.due) === localDay(day) || (index === 0 && card.due <= now)).length)
  const maximum = Math.max(...counts, 1)
  const formatter = new Intl.DateTimeFormat('zh-TW', { weekday: 'short', month: 'numeric', day: 'numeric' })
  return <div className="page-flow">
    <PageIntro title="學習進度" english="Progress" description="每次認出一個字，都是進步。" />
    <div className="stats-grid">
      {[['連續練習', streak(progress.days, now) + ' 天'], ['已熟悉的字', known + ' 字'], ['常見文字覆蓋率', coverage.toFixed(1) + '%']]
        .map(([label, value]) => <section className="panel padded metric-summary" key={label}><p>{label}</p><h2>{value}</h2></section>)}
    </div>
    <section className="panel padded"><h2>未來七天複習</h2><p className="muted">預估張數會依每次複習結果調整。</p>
      <ol className="forecast">{forecast.map((day, index) => <li key={day}>
        <span>{index === 0 ? '今天' : formatter.format(day)}</span>
        <div className="forecast-track" aria-hidden="true"><div style={{ width: (counts[index] / maximum * 100) + '%' }} /></div>
        <strong>{counts[index]} 張</strong>
      </li>)}</ol>
    </section>
    <Hint>單字連續兩次答對後，計為熟悉。文字覆蓋率以繁體中文字幕的字頻估算，表示能認出的字占全部文字的比例。</Hint>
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
      if (file.size > 10_000_000) throw new Error('備份檔案太大。')
      setCandidate(parseBackup(await file.text(), blocked))
      setMessage('')
    } catch (error) { setMessage(error instanceof SyntaxError ? '這個檔案不是有效的 JSON。' : (error as Error).message) }
  }
  return <div className="page-flow">
    <PageIntro title="設定" english="Settings" description="調整練習方式，讓每天的閱讀更順手。" />
    <section className="panel padded">
      <h2>學習偏好</h2>
      <div className="settings-list">
        <label><Bilingual english="Pronunciation guide">讀音標示</Bilingual><select value={preferences.notation} onChange={(event) => change({ notation: event.target.value as Preferences['notation'] })}>
          <option value="zhuyin">注音 · Zhuyin</option><option value="pinyin">拼音 · Pinyin</option></select></label>
        <label><Bilingual english="Reading hints">閱讀時的讀音提示</Bilingual><select value={preferences.reading} onChange={(event) => change({ reading: event.target.value as Preferences['reading'] })}>
          <option value="unknown">只顯示陌生詞</option><option value="always">一律顯示</option><option value="never">關閉</option></select></label>
        <label><Bilingual english="Daily new cards">每日新卡上限</Bilingual><select value={preferences.newLimit} onChange={(event) => change({ newLimit: Number(event.target.value) })}>
          {Array.from({ length: 31 }, (_, value) => <option key={value} value={value}>{value} 張</option>)}</select></label>
        <label><Bilingual english="Current level">目前程度</Bilingual><select value={preferences.level} onChange={(event) => change({ level: Number(event.target.value) })}>
          {levels.map((level, index) => <option key={level.band} value={index + 1}>{level.band}</option>)}</select></label>
        <label><Bilingual english="Appearance">外觀</Bilingual><select value={preferences.theme} onChange={(event) => change({ theme: event.target.value as Preferences['theme'] })}>
          <option value="system">跟隨裝置</option><option value="light">淺色</option><option value="dark">深色</option></select></label>
      </div>
    </section>
    <section className="panel padded">
      <h2 className="heading-icon"><HardDrive size={22} />進度備份</h2>
      <p className="muted">進度只儲存在這個裝置的瀏覽器裡。換裝置前，可以先下載備份。</p>
      <div className="actions settings-actions">
        <button className="button primary" onClick={() => { exportBackup(progress); setMessage('已準備下載備份。') }}><Download size={18} /><Bilingual english="Export backup">匯出備份</Bilingual></button>
        <button className="button secondary" onClick={() => input.current?.click()}><FileUp size={18} /><Bilingual english="Import backup">匯入備份</Bilingual></button>
        <input ref={input} type="file" accept=".json,application/json" hidden aria-label="選擇備份檔案"
          onChange={(event) => { void read(event.target.files?.[0]); event.target.value = '' }} />
      </div>
      {message && <p role="status">{message}</p>}
      {candidate && <Dialog title="還原學習進度" close={() => { if (!restoring) setCandidate(null) }}>
        <p>這份備份有 {Object.keys(candidate.cards).length} 張練習卡，將取代目前的進度和設定。</p>
        <div className="actions settings-actions">
          <button className="button secondary" disabled={restoring} onClick={() => setCandidate(null)}>取消</button>
          <button className="button primary" disabled={restoring} onClick={async () => {
            setRestoring(true)
            const success = await restore(candidate)
            setRestoring(false)
            if (success) { setCandidate(null); setMessage('已還原學習進度。') }
          }}>確認還原</button>
        </div>
      </Dialog>}
    </section>
    <section className="panel padded">
      <h2 className="heading-icon"><Smartphone size={23} />加入主畫面</h2>
      <p>用 iPhone 的 Safari 開啟這個網站，點選分享，選擇「加入主畫面」，再點「加入」。</p>
      <p className="muted">第一次請保持連線，等首頁顯示「可離線使用」後，就可以離線練習。</p>
    </section>
  </div>
}

export function About() {
  return <div className="page-flow">
    <PageIntro title="關於讀島" description="給已經會說華語、想讀懂臺灣繁體字的你。" />
    <section className="panel padded about">
      <h2 className="heading-icon"><Info size={22} />資料來源與授權</h2>
      <ul>
        <li>臺灣讀音、部首與筆畫數取自教育部《重編國語辭典修訂本》，由教育部國語推行委員會編撰。取用 <a href="https://github.com/g0v/moedict-data" target="_blank" rel="noreferrer">g0v 格式轉換資料</a>，依 CC BY-ND 3.0 臺灣條款標示來源。</li>
        <li>英文釋義改編自 <a href="https://cc-cedict.org/wiki/" target="_blank" rel="noreferrer">CC-CEDICT</a>，由 MDBG 發布。CEDICT 著作權為 Paul Andrew Denisowski（1997–1998），沿用 CC BY-SA 4.0。</li>
        <li>字頻取自 Hermit Dave 的 <a href="https://github.com/hermitdave/FrequencyWords/tree/master/content/2018/zh_tw" target="_blank" rel="noreferrer">FrequencyWords 繁體中文字幕統計</a>，彙整資料沿用 CC BY-SA 4.0。</li>
        <li>部分字形拆解改編自 Shaunak Kishore 的 <a href="https://github.com/skishore/makemeahanzi" target="_blank" rel="noreferrer">Make Me a Hanzi</a>（LGPL-3.0 或其後版本）。字形篩選取用 <a href="https://www.unicode.org/license.txt" target="_blank" rel="noreferrer">Unicode Unihan</a>（Unicode License v3）。</li>
        <li>筆順向量來自 <a href="https://github.com/chanind/hanzi-writer-data" target="_blank" rel="noreferrer">Hanzi Writer Data</a>，衍生自 Make Me a Hanzi 與文鼎科技字型，採<a href={import.meta.env.BASE_URL + 'licenses/ARPHICPL.TXT'}>文鼎公眾授權條款</a>。</li>
        <li>讀島原創課文、詞義與字形提示採 CC BY 4.0，署名讀島貢獻者。</li>
      </ul>
    </section>
    <Hint>語音由裝置提供。部分語音需要連線，也可能使用與臺灣不同的讀法。</Hint>
  </div>
}
