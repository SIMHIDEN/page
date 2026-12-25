import type { CSSProperties } from 'react'
import { CARD_STYLE, SCALLOP, wordScale, type CardKind } from './cardArt'

type CardProps = { kind: CardKind; text?: string; hint?: string; className?: string }

function Card({ kind, text, hint, className = '' }: CardProps) {
  const { art, fill, tone, ink, edge } = CARD_STYLE[kind]
  const style = { '--fill': fill, '--ink': ink } as CSSProperties
  return (
    <span className={`face ${className}`} style={style}>
      <svg viewBox="0 0 300 460" aria-hidden="true">
        <path d={SCALLOP} fill={edge} />
        <rect x="16" y="16" width="268" height="428" rx="20" fill={fill} />
        <g transform={hint ? 'translate(150 196)' : 'translate(150 230)'} fill="currentColor" color={tone}>
          {art}
        </g>
      </svg>
      {text && (
        <span className="word" style={{ fontSize: `${wordScale(text) * 100}cqw` }}>
          {text}
        </span>
      )}
      {hint && (
        <span className="hint">
          <small>Užuomina</small>
          {hint}
        </span>
      )}
    </span>
  )
}

export default Card
