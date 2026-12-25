import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { allWords, type WordCategoryKey, type WordEntry } from './words'
import logo from './assets/logo.png'
import cardBack from './assets/cards/back.png'
import artImpostor from './assets/art/impostor.png'
import artFood from './assets/art/food.png'
import artPlaces from './assets/art/places.png'
import artCulture from './assets/art/culture.png'
import artNature from './assets/art/nature.png'
import artDaily from './assets/art/daily.png'
import artThings from './assets/art/things.png'
import artPeople from './assets/art/people.png'
import artSlang from './assets/art/slang.png'

type GamePhase = 'setup' | 'reveal' | 'done'
type Theme = 'original' | 'brat'
const HOLD_TO_REVEAL_MS = 550

const CARD_STYLE: Record<WordCategoryKey | 'impostor', { art: string; fill: string; edge: string }> = {
  impostor: { art: artImpostor, fill: '#e73f55', edge: '#edaf0b' },
  food: { art: artFood, fill: '#edaf0b', edge: '#f7f1f3' },
  places: { art: artPlaces, fill: '#21d5b1', edge: '#edaf0b' },
  culture: { art: artCulture, fill: '#b47bff', edge: '#edaf0b' },
  nature: { art: artNature, fill: '#7dd327', edge: '#f7f1f3' },
  daily: { art: artDaily, fill: '#ff9440', edge: '#21d5b1' },
  things: { art: artThings, fill: '#6fb7ff', edge: '#edaf0b' },
  people: { art: artPeople, fill: '#ff8fc7', edge: '#21d5b1' },
  slang: { art: artSlang, fill: '#e6f04a', edge: '#e73f55' },
}

function pickRandomWord(words: WordEntry[]): WordEntry {
  return words[Math.floor(Math.random() * words.length)]
}

const measureContext = document.createElement('canvas').getContext('2d')

/** Word size as a share of card width: the longest part spans the card, up to a cap. */
function wordScale(text: string): number {
  if (!measureContext) return 0.14
  measureContext.font = "100px 'Jersey LT', monospace"
  const parts = text.split(' ')
  const widest = Math.max(1, ...parts.map((part) => measureContext.measureText(part).width / 100))
  return Math.min(parts.length > 2 ? 0.26 : 0.36, 0.86 / widest)
}

/** Lithuanian plural: 1 žodis, 2 žodžiai, 10 žodžių, 21 žodis */
function wordCountLabel(n: number): string {
  const tens = n % 100
  if (n % 10 === 0 || (tens > 10 && tens < 20)) return `${n} žodžių`
  return n % 10 === 1 ? `${n} žodis` : `${n} žodžiai`
}

function shuffleIndices(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickRandomImpostorIndices(playerCount: number, impostorCount: number): number[] {
  return shuffleIndices(playerCount).slice(0, impostorCount)
}

type FaceProps = { kind: keyof typeof CARD_STYLE; text: string; hint?: string }

function Face({ kind, text, hint }: FaceProps) {
  const { art, fill, edge } = CARD_STYLE[kind]
  const style = { '--fill': fill, '--edge': edge, '--word-scale': wordScale(text) } as CSSProperties
  return (
    <span className={`face face-${kind}`} style={style}>
      <span className="face-inner">
        <span className="face-art" style={{ backgroundImage: `url("${art}")` }} />
        <span className="word">{text}</span>
        {hint && <span className="hint">Užuomina: {hint}</span>}
      </span>
    </span>
  )
}

function App() {
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [playerInput, setPlayerInput] = useState('')
  const [players, setPlayers] = useState<string[]>([])
  const [impostorCount, setImpostorCount] = useState(1)
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null)
  const [impostorIndices, setImpostorIndices] = useState<number[]>([])
  const [revealOrder, setRevealOrder] = useState<number[]>([])
  const [revealStep, setRevealStep] = useState(0)
  const [theme, setTheme] = useState<Theme>('original')
  const [isHoldingReveal, setIsHoldingReveal] = useState(false)
  const [isRevealVisible, setIsRevealVisible] = useState(false)
  const [hasRevealedCurrentPlayer, setHasRevealedCurrentPlayer] = useState(false)
  const [discussionStarter, setDiscussionStarter] = useState('')
  const [keepSameImpostor, setKeepSameImpostor] = useState(false)
  const [hideHints, setHideHints] = useState(false)
  const [keepSameStarter, setKeepSameStarter] = useState(false)
  const [prevImpostorIndices, setPrevImpostorIndices] = useState<number[]>([])
  const [prevDiscussionStarter, setPrevDiscussionStarter] = useState('')
  const holdTimerRef = useRef<number | null>(null)

  const canStart = players.length >= 3 && impostorCount >= 1 && impostorCount < players.length
  const currentPlayerIndex = revealOrder[revealStep] ?? 0
  const currentPlayer = players[currentPlayerIndex]

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearHoldTimer()
    }
  }, [])

  useEffect(() => {
    // Preload the cards so the first reveal doesn't flash empty
    for (const src of [cardBack, ...Object.values(CARD_STYLE).map((style) => style.art)]) new Image().src = src
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const addPlayer = () => {
    const name = playerInput.trim()
    if (!name) return
    setPlayers((prev) => [...prev, name])
    setPlayerInput('')
  }

  const removePlayer = (indexToRemove: number) => {
    setPlayers((prev) => prev.filter((_, index) => index !== indexToRemove))
    setImpostorCount((prev) => Math.max(1, Math.min(prev, players.length - 2)))
  }

  const startGame = () => {
    if (!canStart) return
    const nextWord = pickRandomWord(allWords)
    const validPrevImpostors =
      prevImpostorIndices.length > 0 && prevImpostorIndices.every((i) => i < players.length)
    const nextImpostors =
      keepSameImpostor && validPrevImpostors
        ? prevImpostorIndices
        : pickRandomImpostorIndices(players.length, impostorCount)
    setSelectedWord(nextWord)
    setImpostorIndices(nextImpostors)
    setRevealOrder(shuffleIndices(players.length))
    setRevealStep(0)
    setIsHoldingReveal(false)
    setIsRevealVisible(false)
    setHasRevealedCurrentPlayer(false)
    setDiscussionStarter('')
    clearHoldTimer()
    setPhase('reveal')
  }

  const nextPlayer = () => {
    if (revealStep === players.length - 1) {
      const starter =
        keepSameStarter && prevDiscussionStarter
          ? prevDiscussionStarter
          : (players[Math.floor(Math.random() * players.length)] ?? '')
      setDiscussionStarter(starter)
      setIsHoldingReveal(false)
      setIsRevealVisible(false)
      setHasRevealedCurrentPlayer(false)
      clearHoldTimer()
      setPhase('done')
      return
    }
    setRevealStep((prev) => prev + 1)
    setIsHoldingReveal(false)
    setIsRevealVisible(false)
    setHasRevealedCurrentPlayer(false)
    clearHoldTimer()
  }

  const resetGame = () => {
    setPrevImpostorIndices(impostorIndices)
    setPrevDiscussionStarter(discussionStarter)
    setPhase('setup')
    setSelectedWord(null)
    setImpostorIndices([])
    setRevealOrder([])
    setRevealStep(0)
    setIsHoldingReveal(false)
    setIsRevealVisible(false)
    setHasRevealedCurrentPlayer(false)
    setDiscussionStarter('')
    clearHoldTimer()
  }

  const startRevealHold = () => {
    if (isHoldingReveal) return
    clearHoldTimer()
    setIsHoldingReveal(true)
    setIsRevealVisible(false)
    holdTimerRef.current = window.setTimeout(() => {
      setIsRevealVisible(true)
      setHasRevealedCurrentPlayer(true)
      holdTimerRef.current = null
    }, HOLD_TO_REVEAL_MS)
  }

  const cancelRevealHold = () => {
    clearHoldTimer()
    setIsHoldingReveal(false)
    setIsRevealVisible(false)
  }

  const isImpostor = impostorIndices.includes(currentPlayerIndex)
  const maxImpostors = Math.max(1, players.length - 1)

  if (phase === 'setup') {
    return (
      <main className="screen">
        <header className="hero">
          <img className="logo" src={logo} alt="Apsimetėlis" width={1000} height={232} />
          {players.length === 0 && <div className="fan" aria-hidden="true">
            {(['food', 'places', 'impostor', 'nature', 'slang'] as const).map((key) => (
              <Face key={key} kind={key} text={key === 'impostor' ? '?' : ''} />
            ))}
          </div>}
        </header>

        <section>
          <label htmlFor="playerName" className="label">
            Kas žaidžia?
          </label>
          <div className="add-row">
            <input
              id="playerName"
              type="text"
              autoComplete="off"
              placeholder="Vardas"
              value={playerInput}
              onChange={(event) => setPlayerInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') addPlayer()
              }}
              className="name-input"
            />
            <button type="button" onClick={addPlayer} className="add-btn" aria-label="Pridėti žaidėją">
              +
            </button>
          </div>
          {players.length > 0 && (
            <ul className="players">
              {players.map((player, index) => (
                <li key={`${player}-${index}`}>
                  <button
                    type="button"
                    onClick={() => removePlayer(index)}
                    className="chip"
                    aria-label={`Šalinti: ${player}`}
                  >
                    <span>{player}</span>
                    <b aria-hidden="true">×</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="options">
          <div className="row">
            <span>Apsimetėliai</span>
            <div className="stepper">
              <button
                type="button"
                aria-label="Mažiau apsimetėlių"
                className="step-btn"
                disabled={impostorCount <= 1}
                onClick={() => setImpostorCount((prev) => prev - 1)}
              >
                -
              </button>
              <span className="number" aria-live="polite">
                {impostorCount}
              </span>
              <button
                type="button"
                aria-label="Daugiau apsimetėlių"
                className="step-btn"
                disabled={impostorCount >= maxImpostors}
                onClick={() => setImpostorCount((prev) => prev + 1)}
              >
                +
              </button>
            </div>
          </div>
          <label className="row">
            <span>Slėpti užuominas</span>
            <input type="checkbox" checked={hideHints} onChange={(e) => setHideHints(e.target.checked)} />
          </label>
          {prevImpostorIndices.length > 0 && (
            <>
              <label className="row">
                <span>Tas pats apsimetėlis</span>
                <input
                  type="checkbox"
                  checked={keepSameImpostor}
                  onChange={(e) => setKeepSameImpostor(e.target.checked)}
                />
              </label>
              {prevDiscussionStarter && (
                <label className="row">
                  <span>Vėl pradeda {prevDiscussionStarter}</span>
                  <input
                    type="checkbox"
                    checked={keepSameStarter}
                    onChange={(e) => setKeepSameStarter(e.target.checked)}
                  />
                </label>
              )}
            </>
          )}
          <button
            type="button"
            className="row"
            onClick={() => setTheme((prev) => (prev === 'original' ? 'brat' : 'original'))}
          >
            <span>Tema</span>
            <span className="value">{theme === 'original' ? 'Kortos' : 'Brat'}</span>
          </button>
        </section>

        <footer className="bottom">
          <button type="button" disabled={!canStart} onClick={startGame} className="btn">
            {canStart ? 'Dalinti kortas' : 'Reikia bent 3 žaidėjų'}
          </button>
          <p className="note">Kaladėje {wordCountLabel(allWords.length)}</p>
        </footer>
      </main>
    )
  }

  if (phase === 'done') {
    return (
      <main className="screen">
        <div className="stage">
          <p className="kicker">Pirmas kalba</p>
          <h1 className="starter">{discussionStarter}</h1>
          <div className="fan fan-back" aria-hidden="true">
            {players.slice(0, 5).map((player, index) => (
              <span key={`${player}-${index}`} className="mini-back" style={{ backgroundImage: `url("${cardBack}")` }} />
            ))}
          </div>
          <p className="note">Sakykite užuominas ir išsiaiškinkite, kas apsimeta.</p>
        </div>
        <footer className="bottom">
          <button type="button" onClick={resetGame} className="btn">
            Naujas raundas
          </button>
        </footer>
      </main>
    )
  }

  const cardWord = isImpostor ? 'Apsimetėlis' : (selectedWord?.word ?? '')
  const cardKind = isImpostor || !selectedWord ? 'impostor' : selectedWord.category
  const cardsLeft = players.length - revealStep - 1

  return (
    <main className="screen screen-reveal">
      <header className="topbar">
        <button type="button" className="icon-btn" onClick={resetGame} aria-label="Baigti raundą ir grįžti">
          ←
        </button>
        <p className="count">
          {revealStep + 1} / {players.length}
        </p>
      </header>

      <h1 className="player-name">{currentPlayer}</h1>

      <div className="pile">
        {cardsLeft > 1 && <span className="under under-2" style={{ backgroundImage: `url("${cardBack}")` }} />}
        {cardsLeft > 0 && <span className="under under-1" style={{ backgroundImage: `url("${cardBack}")` }} />}
        <button
          key={revealStep}
          type="button"
          aria-label={isRevealVisible ? cardWord : 'Laikyk nuspaudęs, kad pamatytum kortą'}
          className={`card ${isRevealVisible ? 'is-open' : isHoldingReveal ? 'is-held' : ''}`}
          onPointerDown={(event) => {
            event.preventDefault()
            startRevealHold()
          }}
          onMouseDown={(event) => event.preventDefault()}
          onContextMenu={(event) => event.preventDefault()}
          onPointerUp={cancelRevealHold}
          onPointerLeave={cancelRevealHold}
          onPointerCancel={cancelRevealHold}
          onBlur={cancelRevealHold}
          draggable={false}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              startRevealHold()
            }
          }}
          onKeyUp={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              cancelRevealHold()
            }
          }}
        >
          {isRevealVisible ? (
            <Face
              kind={cardKind}
              text={cardWord}
              hint={isImpostor && !hideHints ? selectedWord?.hint : undefined}
            />
          ) : (
            <span className="back" style={{ backgroundImage: `url("${cardBack}")` }} />
          )}
        </button>
      </div>

      <footer className="bottom">
        <p className="note">
          {isRevealVisible
            ? isImpostor
              ? 'Tu nežinai žodžio. Apsimesk!'
              : 'Neišduok žodžio.'
            : isHoldingReveal
              ? 'Verčiama...'
              : hasRevealedCurrentPlayer
                ? 'Perduok telefoną kitam'
                : 'Laikyk kortą nuspaudęs'}
        </p>
        <button type="button" onClick={nextPlayer} disabled={!hasRevealedCurrentPlayer} className="btn">
          {revealStep === players.length - 1 ? 'Pradėti diskusiją' : 'Kitas žaidėjas'}
        </button>
      </footer>
    </main>
  )
}

export default App
