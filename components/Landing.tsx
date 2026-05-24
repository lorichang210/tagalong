'use client'

import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface Props {
  tripTitle?: string
  tripDateRange?: string
  mode: 'email' | 'name'
  onSetName?: (name: string) => void
}

const STICKERS = [
  { emoji: '🎉', top: '8%',  left: '5%',  r: '-12deg', dur: '4.2s', delay: '0s'   },
  { emoji: '✈️', top: '15%', left: '80%', r: '8deg',   dur: '5s',   delay: '0.3s' },
  { emoji: '🗺️', top: '72%', left: '8%',  r: '15deg',  dur: '3.8s', delay: '0.6s' },
  { emoji: '🌟', top: '78%', left: '78%', r: '-8deg',  dur: '4.5s', delay: '0.9s' },
  { emoji: '🏖️', top: '45%', left: '3%',  r: '5deg',   dur: '6s',   delay: '0.2s' },
  { emoji: '🎸', top: '40%', left: '88%', r: '-5deg',  dur: '4s',   delay: '0.7s' },
  { emoji: '🍕', top: '88%', left: '45%', r: '10deg',  dur: '5.5s', delay: '0.4s' },
  { emoji: '🌊', top: '5%',  left: '40%', r: '-6deg',  dur: '4.8s', delay: '1s'   },
]

function StickerBg() {
  return (
    <div className="landing__sticker-bg" aria-hidden="true">
      {STICKERS.map((s, i) => (
        <span
          key={i}
          className="sticker"
          style={{
            top: s.top,
            left: s.left,
            '--r': s.r,
            '--float-dur': s.dur,
            '--float-delay': s.delay,
          } as React.CSSProperties}
        >
          {s.emoji}
        </span>
      ))}
    </div>
  )
}

export default function Landing({ tripTitle, tripDateRange, mode, onSetName }: Props) {
  const [name, setName] = useState('')
  const [signing, setSigning] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [mode])

  const handleGoogleSignIn = async () => {
    setSigning(true)
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(window.location.pathname)}`,
      },
    })
    setSigning(false)
  }

  const handleSetName = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed && onSetName) onSetName(trimmed)
  }

  if (mode === 'name') {
    return (
      <div className="landing">
        <StickerBg />
        <div className="landing__card">
          {tripDateRange && <div className="landing__eyebrow">{tripDateRange}</div>}
          <h1 className="landing__title" style={{ fontFamily: 'var(--font-display)' }}>
            {tripTitle ? (
              <>
                {tripTitle.split(' ').slice(0, Math.ceil(tripTitle.split(' ').length / 2)).join(' ')}<br />
                {tripTitle.split(' ').slice(Math.ceil(tripTitle.split(' ').length / 2)).join(' ')}
              </>
            ) : (
              <>One last<br />thing</>
            )}
          </h1>
          <p className="landing__subtitle">What should we call you?</p>
          <form className="landing__form" onSubmit={handleSetName}>
            <input
              ref={inputRef}
              className="landing__input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={40}
              autoComplete="given-name"
              aria-label="Enter your display name"
            />
            <button
              className="landing__btn"
              type="submit"
              disabled={!name.trim()}
            >
              <span>Let's go</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="landing">
      <StickerBg />
      <div className="landing__card">
        {tripDateRange && (
          <div className="landing__eyebrow">{tripDateRange}</div>
        )}
        <h1 className="landing__title" style={{ fontFamily: 'var(--font-display)' }}>
          {tripTitle ? (
            <>
              {tripTitle.split(' ').slice(0, Math.ceil(tripTitle.split(' ').length / 2)).join(' ')}<br />
              {tripTitle.split(' ').slice(Math.ceil(tripTitle.split(' ').length / 2)).join(' ')}
            </>
          ) : (
            <>Welcome to<br />Tagalong</>
          )}
        </h1>
        <p className="landing__subtitle">
          {tripTitle ? "Sign in to join the crew." : "Plan trips. RSVP to events. Tag along."}
        </p>

        <div className="landing__form">
          <button
            className="landing__btn"
            onClick={handleGoogleSignIn}
            disabled={signing}
          >
            <span>{signing ? 'Redirecting…' : 'Sign in with Google'}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}
