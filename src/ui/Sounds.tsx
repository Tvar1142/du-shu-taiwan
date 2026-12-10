import { ArrowRight, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { speak } from '../audio'
import { soundGroups, tones, type ZhuyinSound } from '../data/zhuyin'
import { PageIntro, shuffle, WordAudio } from './shared'

function SoundChart() {
  const [failed, setFailed] = useState(false)
  function play(sample: string) {
    setFailed(false)
    speak(sample, () => setFailed(true))
  }
  return <div className="page-flow">
    <p className="muted">Tap a symbol to hear it in an example. The letters underneath show its usual Pinyin spelling.</p>
    {failed && <p role="status" className="error">Audio is unavailable on this device right now.</p>}
    {soundGroups.map((group) => <section className="panel padded" key={group.name}>
      <h2>{group.name}</h2>
      <div className="sound-grid">
        {group.sounds.map((sound) => <button className="sound-symbol" key={sound.symbol} onClick={() => play(sound.character)}
          aria-label={`Play ${sound.symbol}, Pinyin ${sound.spelling}, example ${sound.example}`}>
          <strong lang="zh-Hant-TW">{sound.symbol}</strong>
          <span>{sound.spelling}</span>
          <small><Volume2 size={13} aria-hidden="true" />{sound.example}</small>
        </button>)}
      </div>
    </section>)}
    <section className="panel padded">
      <h2>Tone marks</h2>
      <p className="muted">In Zhuyin, first tone has no mark. A dot before the syllable marks neutral tone.</p>
      <div className="sound-grid tone-grid">
        {tones.map((tone) => <button className="sound-symbol" key={tone.pinyin} onClick={() => play(tone.sample)}
          aria-label={`Play ${tone.label}, ${tone.pinyin}`}>
          <strong lang="zh-Hant-TW">{tone.zhuyin}</strong>
          <span>{tone.pinyin}</span>
          <small><Volume2 size={13} aria-hidden="true" />{tone.label}</small>
        </button>)}
      </div>
    </section>
  </div>
}

function makeRound() {
  const round = soundGroups.flatMap((group) => group.sounds.map((sound) => ({ sound, group })))
  return shuffle(round).slice(0, 8).map(({ sound, group }) => ({
    sound,
    options: shuffle([sound, ...shuffle(group.sounds.filter((other) => other !== sound)).slice(0, 3)]),
  }))
}

function SoundQuiz() {
  const [round, setRound] = useState(makeRound)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<ZhuyinSound | null>(null)
  const [score, setScore] = useState(0)
  const question = round[index]
  if (!question) return <section className="panel review-card">
    <h2>Round complete</h2>
    <p>You matched {score} of {round.length} symbols.</p>
    <button className="button primary" onClick={() => { setRound(makeRound()); setIndex(0); setScore(0) }}>Try another round</button>
  </section>
  const { sound, options } = question
  return <section className="panel review-card">
    <p className="muted">Question {index + 1} of {round.length}</p>
    <h2>Which Pinyin spelling matches?</h2>
    <p className="quiz-symbol" lang="zh-Hant-TW">{sound.symbol}</p>
    <div className="options">
      {options.map((option) => <button key={option.symbol}
        className={'button option ' + (selected ? option === sound ? 'answer-right' : option === selected ? 'answer-wrong' : '' : '')}
        disabled={selected !== null} onClick={() => {
          setSelected(option)
          if (option === sound) setScore((current) => current + 1)
        }}>{option.spelling}</button>)}
    </div>
    {selected && <div className="review-answer">
      <p role="status">{selected === sound ? 'Correct!' : `The answer is ${sound.spelling}.`}</p>
      <p>Example <span lang="zh-Hant-TW">{sound.character}</span> · {sound.example}</p>
      <WordAudio term={sound.character} label="Hear the example" />
      <button className="button primary" onClick={() => { setIndex(index + 1); setSelected(null) }}>
        {index + 1 === round.length ? 'See score' : 'Next symbol'}<ArrowRight size={18} />
      </button>
    </div>}
  </section>
}

export default function Sounds() {
  const [quiz, setQuiz] = useState(false)
  return <div className="page-flow">
    <PageIntro title="Practice Zhuyin" description="Learn the 37 sound symbols used in Taiwan. Match them to Pinyin, the spelling system that uses Latin letters." />
    <div className="chip-row" aria-label="Practice mode">
      <button className="chip" aria-pressed={!quiz} onClick={() => setQuiz(false)}>Sound chart</button>
      <button className="chip" aria-pressed={quiz} onClick={() => setQuiz(true)}>Quiz</button>
    </div>
    {quiz ? <SoundQuiz /> : <SoundChart />}
  </div>
}
