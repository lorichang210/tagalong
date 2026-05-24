'use client'

import { useState, useEffect } from 'react'
import { COLORS, COVERS } from '@/lib/types'

interface TripFormData {
  title: string
  sub: string
  cover: string
  color: string
  start_date: string
  end_date: string
  invitees: string[]
}

interface Props {
  userName: string
  onClose: () => void
  onSave: (data: TripFormData) => void
}

export default function CreateTripSheet({ userName, onClose, onSave }: Props) {
  const [title, setTitle] = useState('')
  const [sub, setSub] = useState('')
  const [cover, setCover] = useState('🎉')
  const [color, setColor] = useState('#FF6B5B')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [inviteeInput, setInviteeInput] = useState('')
  const [invitees, setInvitees] = useState<string[]>([])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const addInvitee = (name: string) => {
    const trimmed = name.trim()
    if (trimmed && !invitees.includes(trimmed) && trimmed !== userName) {
      setInvitees(prev => [...prev, trimmed])
    }
    setInviteeInput('')
  }

  const handleInviteeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addInvitee(inviteeInput)
    } else if (e.key === 'Backspace' && !inviteeInput && invitees.length > 0) {
      setInvitees(prev => prev.slice(0, -1))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !startDate || !endDate) return
    onSave({
      title: title.trim(),
      sub: sub.trim(),
      cover,
      color,
      start_date: startDate,
      end_date: endDate,
      invitees,
    })
  }

  const isValid = title.trim() && startDate && endDate && endDate >= startDate

  return (
    <div
      className="sheet-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Plan a new trip"
    >
      <div className="form-sheet">
        <div className="form-sheet__header">
          <h2 className="form-sheet__title">Plan a new trip</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-body">
            <div className="field">
              <label className="field__label" htmlFor="trip-title">Trip name *</label>
              <input
                id="trip-title"
                className="field__input"
                type="text"
                placeholder="e.g. A Weekend in Seattle"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
                autoFocus
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="trip-sub">Subtitle (optional)</label>
              <input
                id="trip-sub"
                className="field__input"
                type="text"
                placeholder="e.g. The crew's summer getaway"
                value={sub}
                onChange={e => setSub(e.target.value)}
                maxLength={100}
              />
            </div>

            <div className="field__row">
              <div className="field">
                <label className="field__label" htmlFor="trip-start">Start date *</label>
                <input
                  id="trip-start"
                  className="field__input"
                  type="date"
                  value={startDate}
                  onChange={e => {
                    setStartDate(e.target.value)
                    if (!endDate || e.target.value > endDate) setEndDate(e.target.value)
                  }}
                  required
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="trip-end">End date *</label>
                <input
                  id="trip-end"
                  className="field__input"
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={e => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <div className="field__label">Color</div>
              <div className="color-picker">
                {Object.entries(COLORS).map(([name, hex]) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch${color === hex ? ' selected' : ''}`}
                    style={{ background: hex }}
                    onClick={() => setColor(hex)}
                    title={name}
                    aria-label={`${name} color`}
                    aria-pressed={color === hex}
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <div className="field__label">Icon</div>
              <div className="icon-picker">
                {COVERS.slice(0, 12).map(icon => (
                  <button
                    key={icon}
                    type="button"
                    className={`icon-option${cover === icon ? ' selected' : ''}`}
                    onClick={() => setCover(icon)}
                    aria-label={icon}
                    aria-pressed={cover === icon}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="field__label">Invite friends (optional)</div>
              <div
                className="invitee-chips"
                onClick={(e) => {
                  const input = (e.currentTarget as HTMLDivElement).querySelector('input')
                  input?.focus()
                }}
              >
                {invitees.map(name => (
                  <div key={name} className="invitee-chip">
                    <span>{name}</span>
                    <button
                      type="button"
                      className="invitee-chip__remove"
                      onClick={() => setInvitees(prev => prev.filter(n => n !== name))}
                      aria-label={`Remove ${name}`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  placeholder={invitees.length === 0 ? "Type a name and press Enter" : "Add more..."}
                  value={inviteeInput}
                  onChange={e => setInviteeInput(e.target.value)}
                  onKeyDown={handleInviteeKeyDown}
                  onBlur={() => { if (inviteeInput.trim()) addInvitee(inviteeInput) }}
                  aria-label="Add invitee"
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={!isValid}>
              Create trip
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
