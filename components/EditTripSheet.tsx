'use client'

import { useState, useEffect } from 'react'
import { COLORS, COVERS } from '@/lib/types'
import type { Trip } from '@/lib/types'

interface Props {
  trip: Trip
  onClose: () => void
  onSave: (data: Partial<Trip>) => void
  onDelete: () => void
}

export default function EditTripSheet({ trip, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(trip.title)
  const [sub, setSub] = useState(trip.sub || '')
  const [cover, setCover] = useState(trip.cover)
  const [color, setColor] = useState(trip.color)
  const [startDate, setStartDate] = useState(trip.start_date)
  const [endDate, setEndDate] = useState(trip.end_date)
  const [confirmText, setConfirmText] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !startDate || !endDate) return
    onSave({ title: title.trim(), sub: sub.trim() || null, cover, color, start_date: startDate, end_date: endDate })
  }

  const handleDelete = () => {
    if (confirmText === trip.title) {
      onDelete()
    }
  }

  return (
    <div
      className="sheet-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit trip"
    >
      <div className="form-sheet">
        <div className="form-sheet__header">
          <h2 className="form-sheet__title">Edit trip</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-body">
            <div className="field">
              <label className="field__label" htmlFor="edit-trip-title">Trip name *</label>
              <input
                id="edit-trip-title"
                className="field__input"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
                required
                autoFocus
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="edit-trip-sub">Subtitle</label>
              <input
                id="edit-trip-sub"
                className="field__input"
                type="text"
                value={sub}
                onChange={e => setSub(e.target.value)}
                maxLength={100}
              />
            </div>

            <div className="field__row">
              <div className="field">
                <label className="field__label" htmlFor="edit-start">Start date</label>
                <input
                  id="edit-start"
                  className="field__input"
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="edit-end">End date</label>
                <input
                  id="edit-end"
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

          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={!title.trim() || !startDate || !endDate || endDate < startDate}
            >
              Save changes
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>

          {/* Delete zone */}
          <div style={{ padding: '0 var(--space-6) var(--space-6)' }}>
            {!showConfirm ? (
              <button
                type="button"
                className="btn-danger"
                onClick={() => setShowConfirm(true)}
                style={{ width: '100%' }}
              >
                Delete trip...
              </button>
            ) : (
              <div>
                <div className="field__label" style={{ color: 'var(--color-coral)', marginBottom: 'var(--space-2)' }}>
                  Type <strong>{trip.title}</strong> to confirm deletion
                </div>
                <input
                  className="confirm-input"
                  type="text"
                  placeholder={trip.title}
                  value={confirmText}
                  onChange={e => setConfirmText(e.target.value)}
                  aria-label="Confirm deletion by typing trip title"
                />
                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
                  <button type="button" className="btn-secondary" onClick={() => { setShowConfirm(false); setConfirmText('') }}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    style={{ flex: 1 }}
                    disabled={confirmText !== trip.title}
                    onClick={handleDelete}
                  >
                    Delete forever
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
