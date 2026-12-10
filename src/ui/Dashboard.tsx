import { ArrowRight, BookOpen, ChevronRight, CircleHelp, Flame, Layers3, ScanLine, Target, TrendingUp } from 'lucide-react'
import { passages, type Passage } from '../data/passages'
import { levels } from '../data/types'
import { localDay, streak } from '../schedule'
import type { Progress } from '../store'
import { PassageCard } from './Reading'
import { SoundPracticeLink } from './shared'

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
        <h1>Read a little today</h1>
        <p lang="en">Practice reading Traditional Chinese. Start with a short review, or tap a word in a story to look it up.</p>
      </div>
      <button type="button" className="welcome-level" onClick={learn}><Layers3 size={16} />{current.band}<ChevronRight size={15} /></button>
    </div>
    <section className="practice-hero" aria-labelledby="daily-title">
      <div className="hero-art" />
      <div className="hero-copy">
        <div className="hero-flag"><Target size={16} />Daily practice</div>
        <h2 id="daily-title">Daily review</h2>
        <p className="hero-description">{total ? `${total} ${total === 1 ? 'card' : 'cards'} ready to practice.` : 'You’re caught up for now.'}</p>
        <div className="hero-counts">
          <span><span className="status-dot" />Due <b>{due}</b></span>
          <span><span className="status-dot soft" />New <b>{fresh}</b></span>
        </div>
        <button className="button primary hero-button" type="button" onClick={total ? start : learn}>
          {total ? 'Start review' : 'Explore lessons'}<ArrowRight size={19} />
        </button>
      </div>
    </section>
    <div className="dashboard-section"><SoundPracticeLink /></div>
    <section className="dashboard-section" aria-labelledby="stats-title">
      <div className="section-heading"><h2 id="stats-title">Your progress</h2>
        <button className="text-button" type="button" onClick={metrics}>View progress<ChevronRight size={16} /></button>
      </div>
      <div className="stats-grid">
        <article className="panel stat"><span className="stat-icon stat-flame"><Flame size={22} /></span>
          <div><span className="stat-name">Day streak</span><div className="stat-value">{streak(progress.days, now)}</div></div></article>
        <article className="panel stat"><span className="stat-icon stat-known"><ScanLine size={21} /></span>
          <div><span className="stat-name">Known characters</span><div className="stat-value">{known}</div></div></article>
        <article className="panel stat"><span className="stat-icon stat-coverage"><TrendingUp size={22} /></span>
          <div><span className="stat-name">Text coverage</span><div className="stat-value">{coverage.toFixed(coverage ? 1 : 0)}<small>%</small></div></div></article>
      </div>
    </section>
    <section className="dashboard-section reading-suggestions" aria-labelledby="suggested-title">
      <div className="section-heading">
        <div><h2 id="suggested-title">Read everyday Taiwanese texts</h2><p>Try a menu, metro sign, or message.</p></div>
        <button className="text-button" type="button" onClick={reading}>All readings<ChevronRight size={16} /></button>
      </div>
      <div className="passage-grid">{[passages[0], passages[2], passages[1]].map((passage) =>
        <PassageCard key={passage.id} passage={passage} onClick={() => open(passage)} complete={progress.passages.includes(passage.id)} />)}</div>
    </section>
    {Boolean(day?.reviewed) && <p className="dashboard-note"><BookOpen size={17} />Cards practiced today: {day.reviewed}</p>}
    <button className="text-button dashboard-note" type="button" onClick={metrics}><CircleHelp size={17} />How is progress measured?</button>
  </>
}
