import { ArrowRight, BookOpen, ChevronRight, CircleHelp, Flame, Layers3, ScanLine, Target, TrendingUp } from 'lucide-react'
import { passages, type Passage } from '../data/passages'
import { levels } from '../data/types'
import { localDay, streak } from '../schedule'
import type { Progress } from '../store'
import { PassageCard } from './Reading'
import { Bilingual } from './shared'

export default function Dashboard({ progress, due, fresh, known, coverage, start, learn, reading, open, metrics, now }: {
  progress: Progress; due: number; fresh: number; known: number; coverage: number
  start: () => void; learn: () => void; reading: () => void; open: (passage: Passage) => void
  metrics: () => void; now: number
}) {
  const total = due + fresh
  const day = progress.days[localDay(now)]
  const current = levels[progress.preferences.level - 1]
  return <>
    <div className="welcome">
      <div className="welcome-copy">
        <h1>今天想讀點什麼？</h1>
        <p lang="en">Practice reading Traditional Chinese. Start with a short review, or tap a word in a story to look it up.</p>
      </div>
      <button type="button" className="welcome-level" onClick={learn}><Layers3 size={16} />{current.band}<ChevronRight size={15} /></button>
    </div>
    <section className="practice-hero" aria-labelledby="daily-title">
      <div className="hero-art" />
      <div className="hero-copy">
        <div className="hero-flag"><Target size={16} />每日練習</div>
        <h2 id="daily-title">今日複習</h2>
        <p className="hero-description">{total ? `今天有 ${total} 張字詞卡等你練習。` : '目前的字詞都複習完了。'}</p>
        <div className="hero-counts">
          <span><span className="status-dot" />待複習 <b>{due}</b></span>
          <span><span className="status-dot soft" />新字詞 <b>{fresh}</b></span>
        </div>
        <button className="button primary hero-button" type="button" onClick={total ? start : learn}>
          <Bilingual english={total ? 'Start review' : 'Explore lessons'}>{total ? '開始複習' : '探索學習路徑'}</Bilingual><ArrowRight size={19} />
        </button>
      </div>
    </section>
    <section className="dashboard-section" aria-labelledby="stats-title">
      <div className="section-heading"><h2 id="stats-title">學習進度</h2>
        <button className="text-button" type="button" onClick={metrics}>查看進度<ChevronRight size={16} /></button>
      </div>
      <div className="stats-grid">
        <article className="panel stat"><span className="stat-icon stat-flame"><Flame size={22} /></span>
          <div><span className="stat-name">連續練習</span><div className="stat-value">{streak(progress.days, now)}<small>天</small></div></div></article>
        <article className="panel stat"><span className="stat-icon stat-known"><ScanLine size={21} /></span>
          <div><span className="stat-name">已熟悉的字</span><div className="stat-value">{known}<small>字</small></div></div></article>
        <article className="panel stat"><span className="stat-icon stat-coverage"><TrendingUp size={22} /></span>
          <div><span className="stat-name">常見文字覆蓋率</span><div className="stat-value">{coverage.toFixed(coverage ? 1 : 0)}<small>%</small></div></div></article>
      </div>
    </section>
    <section className="dashboard-section reading-suggestions" aria-labelledby="suggested-title">
      <div className="section-heading">
        <div><h2 id="suggested-title">讀點生活文字</h2><p>從熟悉的臺灣日常開始。</p></div>
        <button className="text-button" type="button" onClick={reading}><Bilingual english="All readings">所有文章</Bilingual><ChevronRight size={16} /></button>
      </div>
      <div className="passage-grid">{[passages[0], passages[2], passages[1]].map((passage) =>
        <PassageCard key={passage.id} passage={passage} onClick={() => open(passage)} complete={progress.passages.includes(passage.id)} />)}</div>
    </section>
    {Boolean(day?.reviewed) && <p className="dashboard-note"><BookOpen size={17} />今天已練習 {day.reviewed} 張字詞卡。</p>}
    <button className="text-button dashboard-note" type="button" onClick={metrics}><CircleHelp size={17} />進度怎麼計算？</button>
  </>
}
