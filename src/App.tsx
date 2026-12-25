import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { allWords, type WordCategoryKey, type WordEntry } from './words'
import logo from './assets/logo.png'
import cardBack from './assets/cards/back.png'
import cardImpostor from './assets/cards/impostor.png'
import cardFood from './assets/cards/food.png'
import cardPlaces from './assets/cards/places.png'
import cardCulture from './assets/cards/culture.png'
import cardNature from './assets/cards/nature.png'
import cardOther from './assets/cards/other.png'

type GamePhase = 'setup' | 'reveal' | 'done'
type Theme = 'original' | 'brat'
const HOLD_TO_REVEAL_MS = 550

const CARD_ART: Record<WordCategoryKey, string> = {
  food: cardFood,
  places: cardPlaces,
  culture: cardCulture,
  nature: cardNature,
  daily: cardOther,
  things: cardOther,
  people: cardOther,
}

function pickRandomWord(words: WordEntry[]): WordEntry {
  return words[Math.floor(Math.random() * words.length)]
}

/** Name size as a share of card width, so the longest word fits on the name plate. */
function nameScale(text: string): number {
  const longest = Math.max(...text.split(' ').map((part) => part.length))
  const maxByHeight = text.includes(' ') ? 0.125 : 0.17
  return Math.min(maxByHeight, 1.85 / longest)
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
    for (const src of [cardBack, cardImpostor, ...Object.values(CARD_ART)]) new Image().src = src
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
  const themeButton = (
    <button
      type="button"
      className="theme-btn"
      onClick={() => setTheme((prev) => (prev === 'original' ? 'brat' : 'original'))}
    >
      {theme === 'original' ? 'Brat tema' : 'Kortų tema'}
    </button>
  )

  if (phase === 'setup') {
    return (
      <main className="screen">
        <img className="logo" src={logo} alt="Apsimetėlis" width={1000} height={232} />

        <div className="panel">
          <h1 className="heading">Naujas žaidimas</h1>

          <section>
            <label htmlFor="playerName" className="label">
              Pridėti žaidėją
            </label>
            <div className="add-row">
              <input
                id="playerName"
                type="text"
                autoComplete="off"
                placeholder="Pvz. Mantas"
                value={playerInput}
                onChange={(event) => setPlayerInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') addPlayer()
                }}
                className="name-input"
              />
              <button type="button" onClick={addPlayer} className="add-btn">
                Pridėti
              </button>
            </div>
          </section>

          {players.length > 0 && (
            <section>
              <h2 className="label">Žaidėjai: {players.length}</h2>
              <ul className="players">
                {players.map((player, index) => (
                  <li key={`${player}-${index}`} className="player">
                    <span>{player}</span>
                    <button
                      type="button"
                      onClick={() => removePlayer(index)}
                      className="remove-btn"
                      aria-label={`Šalinti: ${player}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="well">
            <h2 className="label" style={{ textAlign: 'center' }}>
              Apsimetėliai
            </h2>
            <div className="stepper">
              <button
                type="button"
                aria-label="Mažiau apsimetėlių"
                className="step-btn"
                style={{ background: 'var(--bad)' }}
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
                style={{ background: 'var(--good)' }}
                disabled={impostorCount >= maxImpostors}
                onClick={() => setImpostorCount((prev) => prev + 1)}
              >
                +
              </button>
            </div>
          </section>

          <section>
            <label className="check">
              <input type="checkbox" checked={hideHints} onChange={(e) => setHideHints(e.target.checked)} />
              <span>Slėpti užuominas apsimetėliui</span>
            </label>
            {prevImpostorIndices.length > 0 && (
              <>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={keepSameImpostor}
                    onChange={(e) => setKeepSameImpostor(e.target.checked)}
                  />
                  <span>Tas pats apsimetėlis</span>
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={keepSameStarter}
                    onChange={(e) => setKeepSameStarter(e.target.checked)}
                    disabled={!prevDiscussionStarter}
                  />
                  <span>
                    Tas pats pradeda{prevDiscussionStarter && ` (${prevDiscussionStarter})`}
                  </span>
                </label>
              </>
            )}
          </section>

          <button type="button" disabled={!canStart} onClick={startGame} className="btn">
            DALINTI
          </button>
          <p className="note">
            {canStart ? `Kaladėje ${allWords.length} žodžių` : 'Reikia bent 3 žaidėjų'}
          </p>
          {themeButton}
        </div>
      </main>
    )
  }

  if (phase === 'done') {
    return (
      <main className="screen" style={{ justifyContent: 'center' }}>
        <img className="logo" src={logo} alt="Apsimetėlis" width={1000} height={232} />
        <div className="panel">
          <h1 className="heading">Diskusijos metas</h1>
          <p className="note">Sakykite užuominas ir išsiaiškinkite, kas apsimeta.</p>
          <div className="well" style={{ textAlign: 'center' }}>
            Pirmas kalba
            <strong className="starter" style={{ fontWeight: 400 }}>
              {discussionStarter}
            </strong>
          </div>
          <button type="button" onClick={resetGame} className="btn">
            NAUJAS RAUNDAS
          </button>
        </div>
      </main>
    )
  }

  const cardName = isImpostor ? 'Apsimetėlis' : (selectedWord?.word ?? '')
  const cardFront = isImpostor || !selectedWord ? cardImpostor : CARD_ART[selectedWord.category]

  return (
    <main className="screen">
      <div className="topbar">
        <p className="tag" style={{ margin: 0 }}>
          Žaidėjas {revealStep + 1} iš {players.length}
        </p>
        {themeButton}
      </div>

      <h1 className="heading" style={{ overflowWrap: 'anywhere' }}>
        {currentPlayer}
      </h1>

      <button
        type="button"
        aria-label={isRevealVisible ? cardName : 'Laikyk nuspaudęs, kad pamatytum kortą'}
        className={`card reveal-hold-button ${isRevealVisible ? 'is-open' : isHoldingReveal ? 'is-held' : ''}`}
        style={{ backgroundImage: `url("${isRevealVisible ? cardFront : cardBack}")` }}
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
        {isRevealVisible && (
          <span className="card-name" style={{ '--name-scale': nameScale(cardName) } as CSSProperties}>
            {cardName}
          </span>
        )}
      </button>

      <div className="panel message" style={{ padding: 12 }}>
        {!isRevealVisible ? (
          <>
            <strong>{isHoldingReveal ? 'Verčiama...' : 'Laikyk kortą nuspaudęs'}</strong>
            <span>{hasRevealedCurrentPlayer ? 'arba perduok telefoną kitam' : 'kad niekas kitas nematytų'}</span>
          </>
        ) : isImpostor ? (
          <>
            <span>Tu nežinai žodžio. Apsimesk, kad žinai!</span>
            {!hideHints && selectedWord && <span className="hint hint-panel">Užuomina: {selectedWord.hint}</span>}
          </>
        ) : (
          <>
            <strong>{cardName}</strong>
            <span>Duok užuominą, bet neišduok žodžio.</span>
          </>
        )}
      </div>

      <button type="button" onClick={nextPlayer} disabled={!hasRevealedCurrentPlayer} className="btn">
        {revealStep === players.length - 1 ? 'BAIGTI' : 'KITAS ŽAIDĖJAS'}
      </button>
    </main>
  )
}

export default App
