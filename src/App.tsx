import { useEffect, useRef, useState } from 'react'
import Card from './Card'
import Icon from './Icon'
import TopicPicker from './TopicPicker'
import { mask } from './cardArt'
import { wordCountLabel } from './plural'
import { allWords, type WordCategoryKey, type WordEntry } from './words'

type GamePhase = 'setup' | 'topics' | 'reveal' | 'done'
type Theme = 'original' | 'brat'
const HOLD_TO_REVEAL_MS = 550

function pickRandomWord(words: WordEntry[]): WordEntry {
  return words[Math.floor(Math.random() * words.length)]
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

function Mask() {
  return (
    <svg viewBox="-136 -184 272 356" fill="currentColor" aria-hidden="true">
      {mask}
    </svg>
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
  /** Chosen topics; empty means every topic */
  const [topics, setTopics] = useState<WordCategoryKey[]>([])
  const usedWordsRef = useRef(new Set<string>())
  const rulesRef = useRef<HTMLDialogElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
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
    nameInputRef.current?.focus()
  }

  const removePlayer = (indexToRemove: number) => {
    setPlayers((prev) => prev.filter((_, index) => index !== indexToRemove))
    setImpostorCount((prev) => Math.max(1, Math.min(prev, players.length - 2)))
  }

  const startGame = () => {
    if (!canStart) return
    const deck = topics.length > 0 ? allWords.filter((entry) => topics.includes(entry.category)) : allWords
    // No repeats until every word in the chosen topics has been played
    let unplayed = deck.filter((entry) => !usedWordsRef.current.has(entry.word))
    if (unplayed.length === 0) {
      deck.forEach((entry) => usedWordsRef.current.delete(entry.word))
      unplayed = deck
    }
    const nextWord = pickRandomWord(unplayed)
    usedWordsRef.current.add(nextWord.word)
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
        <div className="topbar">
          <button
            type="button"
            className="icon-btn"
            aria-label={theme === 'original' ? 'Įjungti Brat temą' : 'Įjungti rožinę temą'}
            onClick={() => setTheme((prev) => (prev === 'original' ? 'brat' : 'original'))}
          >
            <Icon d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.200 1.500-2.300-.7-1.600.3-2.700 1.900-2.700H18a3 3 0 0 0 3-3C21 7 17 3 12 3ZM7.500 11h.01M10 7.200h.01M15 7.500h.01" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Kaip žaisti"
            onClick={() => rulesRef.current?.showModal()}
          >
            <Icon d="M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.800h.01" />
          </button>
        </div>

        <header className={`hero ${players.length > 0 ? 'hero-small' : ''}`}>
          <Mask />
          <h1 className="wordmark">Apsimetėlis</h1>
        </header>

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
                  {player}
                  <Icon d="M5 5l14 14M19 5L5 19" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <section className="options">
          <div className="row">
            <span>Apsimetėlių kiekis</span>
            <div className="stepper">
              <span className="number" aria-live="polite">
                {impostorCount}
              </span>
              <button
                type="button"
                aria-label="Mažiau apsimetėlių"
                className="step-btn"
                disabled={impostorCount <= 1}
                onClick={() => setImpostorCount((prev) => prev - 1)}
              >
                <Icon d="M5 12h14" />
              </button>
              <button
                type="button"
                aria-label="Daugiau apsimetėlių"
                className="step-btn"
                disabled={impostorCount >= maxImpostors}
                onClick={() => setImpostorCount((prev) => prev + 1)}
              >
                <Icon d="M12 5v14M5 12h14" />
              </button>
            </div>
          </div>
          <label className="row">
            <span>Slėpti užuominas</span>
            <input type="checkbox" checked={hideHints} onChange={(e) => setHideHints(e.target.checked)} />
          </label>
          {prevImpostorIndices.length > 0 && (
            <label className="row">
              <span>Tas pats apsimetėlis</span>
              <input
                type="checkbox"
                checked={keepSameImpostor}
                onChange={(e) => setKeepSameImpostor(e.target.checked)}
              />
            </label>
          )}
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
        </section>

        <div className="add-row">
          <input
            ref={nameInputRef}
            id="playerName"
            type="text"
            autoComplete="off"
            enterKeyHint="done"
            aria-label="Žaidėjo vardas"
            placeholder="Žaidėjo vardas"
            value={playerInput}
            onChange={(event) => setPlayerInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addPlayer()
            }}
            className="name-input"
          />
          <button type="button" onClick={addPlayer} className="add-btn" aria-label="Pridėti žaidėją">
            <Icon d="M12 5v14M5 12h14" />
          </button>
        </div>

        <button type="button" disabled={!canStart} onClick={() => setPhase('topics')} className="btn start">
          {canStart ? 'Rinktis temą' : 'Reikia bent 3 žaidėjų'}
        </button>

        <dialog ref={rulesRef} className="rules" aria-labelledby="rulesTitle">
          <h2 id="rulesTitle">Kaip žaisti</h2>
          <ol>
            <li>Perduokite telefoną ratu. Kiekvienas laiko kortą nuspaudęs ir slapta pamato žodį.</li>
            <li>Apsimetėlis žodžio nemato. Jis turi apsimesti, kad žino.</li>
            <li>Paeiliui sakykite po vieną užuominą apie žodį.</li>
            <li>Balsuokite, kas apsimeta. Pagautas apsimetėlis dar gali spėti žodį.</li>
          </ol>
          <p style={{ marginBottom: 20 }}>Kaladėje {wordCountLabel(allWords.length)}.</p>
          <button type="button" className="btn" onClick={() => rulesRef.current?.close()}>
            Aišku
          </button>
        </dialog>
      </main>
    )
  }

  if (phase === 'topics') {
    return (
      <TopicPicker
        selected={topics}
        onChange={setTopics}
        onBack={() => setPhase('setup')}
        onStart={startGame}
      />
    )
  }

  if (phase === 'done') {
    return (
      <main className="screen">
        <div className="stage">
          <Mask />
          <p className="kicker">Pirmas kalba</p>
          <h1 className="starter">{discussionStarter}</h1>
          <p className="advice">Sakykite užuominas ir išsiaiškinkite, kas apsimeta.</p>
        </div>
        <button type="button" onClick={resetGame} className="btn">
          Naujas raundas
        </button>
      </main>
    )
  }

  const cardWord = isImpostor ? 'Apsimetėlis' : (selectedWord?.word ?? '')
  const cardKind = isImpostor || !selectedWord ? 'impostor' : selectedWord.category
  const cardsLeft = players.length - revealStep - 1

  return (
    <main className="screen night">
      <header className="topbar">
        <button type="button" className="icon-btn" onClick={resetGame} aria-label="Baigti raundą ir grįžti">
          <Icon d="M20 12H4M11 5l-7 7 7 7" />
        </button>
        <p className="count">
          {revealStep + 1} / {players.length}
        </p>
      </header>

      <h1 className="player-name">{currentPlayer}</h1>

      <div className="pile">
        {cardsLeft > 1 && <Card kind="back" className="under-2" />}
        {cardsLeft > 0 && <Card kind="back" className="under-1" />}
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
            <Card
              kind={cardKind}
              text={cardWord}
              hint={isImpostor && !hideHints ? selectedWord?.hint : undefined}
            />
          ) : (
            <Card kind="back" />
          )}
        </button>
      </div>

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
      <button type="button" onClick={nextPlayer} disabled={!hasRevealedCurrentPlayer} className="btn next">
        {revealStep === players.length - 1 ? 'Pradėti diskusiją' : 'Kitas žaidėjas'}
      </button>
    </main>
  )
}

export default App
