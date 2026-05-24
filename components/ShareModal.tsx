'use client'

import { useState } from 'react'

interface Props {
  url: string
  tripTitle: string
  onClose: () => void
  onGoToTrip: () => void
}

export default function ShareModal({ url, tripTitle, onClose, onGoToTrip }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: select input
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Share trip"
    >
      <div className="modal">
        <div className="modal__title">🎉 Trip created!</div>
        <div className="modal__subtitle">
          Share this link with your crew so they can RSVP and add events.
        </div>

        <div className="share-url-box">
          <input
            className="share-url-input"
            type="text"
            value={url}
            readOnly
            aria-label="Trip URL"
            onClick={e => (e.target as HTMLInputElement).select()}
          />
          <button className="copy-btn" onClick={handleCopy} aria-label="Copy link">
            {copied ? '✓ Copied!' : 'Copy link'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button className="btn-secondary" onClick={onClose}>
            Later
          </button>
          <button className="btn-primary" onClick={onGoToTrip}>
            Go to trip →
          </button>
        </div>
      </div>
    </div>
  )
}
