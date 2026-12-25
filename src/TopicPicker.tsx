import type { CSSProperties } from 'react'
import Icon from './Icon'
import { CARD_STYLE, type CardKind } from './cardArt'
import { wordCountLabel } from './plural'
import { allWords, topicSections, wordCategories, type WordCategoryKey } from './words'

type TileProps = { kind: CardKind; label: string; count: number; checked: boolean; onToggle: () => void }

function Tile({ kind, label, count, checked, onToggle }: TileProps) {
  const { art, fill, tone, ink } = CARD_STYLE[kind]
  return (
    <label className={`tile tile-${kind}`} style={{ '--fill': fill, '--ink-on': ink } as CSSProperties}>
      <input type="checkbox" checked={checked} onChange={onToggle} />
      <svg
        className="tile-art"
        viewBox="-136 -180 272 360"
        fill="currentColor"
        color={tone}
        aria-hidden="true"
      >
        {art}
      </svg>
      <span className="tile-check" aria-hidden="true">
        {checked && <Icon d="M5 12.500l4.500 4.500L19 7.500" />}
      </span>
      <span className="tile-name">{label}</span>
      <span className="tile-count">{wordCountLabel(count)}</span>
    </label>
  )
}

const topicSize = (topic: WordCategoryKey) => Object.keys(wordCategories[topic].words).length

type TopicPickerProps = {
  /** Empty means every topic */
  selected: WordCategoryKey[]
  onChange: (topics: WordCategoryKey[]) => void
  onBack: () => void
  onStart: () => void
}

function TopicPicker({ selected, onChange, onBack, onStart }: TopicPickerProps) {
  const toggle = (topic: WordCategoryKey) =>
    onChange(selected.includes(topic) ? selected.filter((key) => key !== topic) : [...selected, topic])
  const total =
    selected.length > 0 ? selected.reduce((sum, topic) => sum + topicSize(topic), 0) : allWords.length

  return (
    <main className="screen">
      <div className="topbar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Grįžti">
          <Icon d="M20 12H4M11 5l-7 7 7 7" />
        </button>
        <h1 className="screen-title">Pasirinkite temą</h1>
        <span className="topbar-gap" />
      </div>

      <Tile
        kind="back"
        label="Visos temos"
        count={allWords.length}
        checked={selected.length === 0}
        onToggle={() => onChange([])}
      />

      {topicSections.map((section) => (
        <section key={section.label} className="topic-section">
          <h2>{section.label}</h2>
          <div className="tiles">
            {section.topics.map((topic) => (
              <Tile
                key={topic}
                kind={topic}
                label={wordCategories[topic].label}
                count={topicSize(topic)}
                checked={selected.includes(topic)}
                onToggle={() => toggle(topic)}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="dock">
        <button type="button" className="btn" onClick={onStart}>
          Dalinti kortas
          <small>{wordCountLabel(total)}</small>
        </button>
      </div>
    </main>
  )
}

export default TopicPicker
