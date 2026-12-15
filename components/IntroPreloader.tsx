'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const wordmark = '0xmohsaar'
const command = '0x01 · init 0xmohsaar'
const seenKey = '0xmohsaar-intro-seen'
const revealEnd = 420
const holdEnd = 720
const eraseEnd = 1140
const exitDuration = 200
const matrixColumns = 106
const lastMatrixColumn = matrixColumns - 1

type IntroPhase = 'revealing' | 'holding' | 'erasing' | 'exiting'

const glyphs: Record<string, string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  x: ['10001', '01010', '00100', '00100', '00100', '00100', '00100', '01010', '10001'],
  m: ['00000', '00000', '11011', '10101', '10101', '10101', '10101', '10101', '10101'],
  o: ['01110', '10001', '10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  h: ['10000', '10000', '10000', '11110', '10001', '10001', '10001', '10001', '10001'],
  s: ['01111', '10000', '10000', '01110', '00001', '00001', '00001', '00001', '11110'],
  a: ['01110', '10001', '10001', '10001', '11111', '10001', '10001', '10001', '10001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000', '10000', '10000'],
}

const glyphRows = Array.from({ length: 9 }, (_, row) =>
  wordmark.split('').map((character) => glyphs[character][row]).join('0'),
)
const boldGlyphRows = glyphRows.flatMap((row) => {
  const thickRow = row.split('').map((pixel) => pixel.repeat(2)).join('')
  return [thickRow, thickRow]
})

export default function IntroPreloader() {
  const [visible, setVisible] = useState(true)
  const [phase, setPhase] = useState<IntroPhase>('revealing')
  const cursorRef = useRef<HTMLSpanElement>(null)
  const glyphLayerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)
  const shouldPlayIntro = useRef<boolean | null>(null)
  const skipRequested = useRef(false)

  useEffect(() => {
    if (shouldPlayIntro.current === null) {
      let hasSeenIntro = false
      if (process.env.NODE_ENV === 'production') {
        try {
          hasSeenIntro = sessionStorage.getItem(seenKey) === '1'
          if (!hasSeenIntro) sessionStorage.setItem(seenKey, '1')
        } catch (error) {
          console.error('Unable to access session storage for the intro preloader.', error)
        }
      }

      shouldPlayIntro.current =
        !hasSeenIntro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }

    if (!shouldPlayIntro.current) {
      setVisible(false)
      return
    }
    if (!visible || skipRequested.current) return

    const startedAt = performance.now()
    let activeThroughColumn = -1
    let currentPhase: IntroPhase = 'revealing'

    const setActiveThroughColumn = (lastColumn: number) => {
      const layer = glyphLayerRef.current
      if (!layer) return

      while (activeThroughColumn < lastColumn) {
        activeThroughColumn += 1
        layer.querySelectorAll<HTMLElement>(`.intro-binary-cell.is-glyph[data-column="${activeThroughColumn}"]`)
          .forEach((cell) => cell.classList.add('is-active'))
      }
      while (activeThroughColumn > lastColumn) {
        layer.querySelectorAll<HTMLElement>(`.intro-binary-cell.is-glyph[data-column="${activeThroughColumn}"]`)
          .forEach((cell) => cell.classList.remove('is-active'))
        activeThroughColumn -= 1
      }
    }

    const updateTimeline = (now: number) => {
      const elapsed = now - startedAt
      let progress: number
      let nextPhase: IntroPhase

      if (elapsed < revealEnd) {
        progress = elapsed / revealEnd
        nextPhase = 'revealing'
      } else if (elapsed < holdEnd) {
        progress = 1
        nextPhase = 'holding'
      } else if (elapsed < eraseEnd) {
        progress = 1 - (elapsed - holdEnd) / (eraseEnd - holdEnd)
        nextPhase = 'erasing'
      } else {
        progress = 0
        nextPhase = 'exiting'
      }

      progress = Math.max(0, Math.min(progress, 1))
      if (cursorRef.current) cursorRef.current.style.left = `${progress * 100}%`
      setActiveThroughColumn(nextPhase === 'exiting' ? -1 : Math.floor(progress * lastMatrixColumn))
      if (currentPhase !== nextPhase) {
        currentPhase = nextPhase
        setPhase(nextPhase)
      }

      if (nextPhase === 'exiting') {
        frameRef.current = null
        exitTimerRef.current = window.setTimeout(() => setVisible(false), exitDuration)
        return
      }

      frameRef.current = window.requestAnimationFrame(updateTimeline)
    }

    updateTimeline(startedAt)
    return () => {
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
    }
  }, [visible])

  const clearActiveGlyphs = useCallback(() => {
    glyphLayerRef.current?.querySelectorAll('.intro-binary-cell.is-glyph.is-active')
      .forEach((cell) => cell.classList.remove('is-active'))
  }, [])

  const startExit = useCallback(() => {
    skipRequested.current = true
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
    frameRef.current = null
    clearActiveGlyphs()
    setPhase('exiting')
    exitTimerRef.current = window.setTimeout(() => setVisible(false), exitDuration)
  }, [clearActiveGlyphs])

  if (!visible) return null

  return (
    <div
      className={`intro-preloader phase-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site introduction"
    >
      <div className="intro-preloader-frame">
        <span className="intro-preloader-coordinate">0x00 / INITIALIZING</span>
        <div className="intro-preloader-content">
          <div className="intro-terminal-cue" aria-hidden="true">
            <span>{command}</span>
          </div>
          <div className="intro-binary-stage" role="img" aria-label="0xmohsaar formed from binary digits">
            <div className="intro-binary-matrix" aria-hidden="true">
              <div className="intro-binary-noise-layer">
                {Array.from({ length: 22 }, (_, matrixRow) => (
                  <div className="intro-binary-row" key={matrixRow}>
                    {Array.from({ length: matrixColumns }, (_, column) => {
                      const isNoise = (column * 17 + matrixRow * 11 + 3) % 13 < 2
                      return (
                        <span className={`intro-binary-cell${isNoise ? ' is-noise' : ' is-empty'}`} key={column}>
                          {isNoise ? ((column + matrixRow) % 2 ? '1' : '0') : ''}
                        </span>
                      )
                    })}
                  </div>
                ))}
              </div>
              <div ref={glyphLayerRef} className="intro-binary-glyph-layer">
                {Array.from({ length: 22 }, (_, matrixRow) => (
                  <div className="intro-binary-row" key={matrixRow}>
                    {Array.from({ length: matrixColumns }, (_, column) => {
                      const glyphRow = matrixRow >= 2 && matrixRow < 20 ? boldGlyphRows[matrixRow - 2] : ''
                      const isGlyph = glyphRow[column] === '1'

                      return (
                        <span
                          className={`intro-binary-cell${isGlyph ? ' is-glyph' : ' is-empty'}`}
                          data-column={isGlyph ? column : undefined}
                          key={column}
                        >
                          {isGlyph ? ((column + matrixRow) % 2 ? '1' : '0') : ''}
                        </span>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
            <span
              ref={cursorRef}
              className="intro-binary-cursor"
              aria-hidden="true"
              style={{ left: '0%' }}
            />
          </div>
        </div>
        <span className="intro-preloader-caption" aria-hidden="true">SECURE SYSTEMS · SOFTWARE · RESEARCH</span>
        <button className="intro-preloader-skip" type="button" onClick={startExit}>
          SKIP INTRO <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  )
}
