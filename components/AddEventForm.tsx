'use client'

import { useState, useEffect, useRef } from 'react'
import { COLORS, COVERS } from '@/lib/types'
import type { Event } from '@/lib/types'
import { formatDay, formatTime } from '@/lib/utils'

const TIME_SLOTS: string[] = []
for (let h = 6; h < 24; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`)
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`)
}

interface Props {
  tripDays: Date[]
  defaultDayIndex?: number
  editingEvent?: Event | null
  onClose: () => void
  onSave: (data: Partial<Event>) => void
  onDelete?: (eventId: string) => void
}

function DeleteEventLink({ onConfirm }: { onConfirm: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  return (
    <>
      <div style={{ textAlign: 'center', paddingBottom: 'var(--space-6)' }}>
        <a
          href="#"
          onClick={e => { e.preventDefault(); dialogRef.current?.showModal() }}
          style={{
            fontSize: 13,
            color: 'var(--color-ink-muted)',
            textDecoration: 'underline',
            cursor: 'pointer',
          }}
        >
          Delete event
        </a>
      </div>
      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) dialogRef.current?.close() }}
        onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation() }}
        onCancel={e => e.stopPropagation()}
      >
        <div className="confirm-dialog__body">
          <p style={{ margin: '0 0 var(--space-4)', fontSize: 15 }}>Are you sure you want to delete this event?</p>
          <div className="confirm-dialog__actions">
            <button className="btn-primary btn-danger-fill" onClick={e => { e.stopPropagation(); dialogRef.current?.close(); onConfirm() }}>Yes, delete</button>
            <button className="btn-secondary" onClick={e => { e.stopPropagation(); dialogRef.current?.close() }}>Cancel</button>
          </div>
        </div>
      </dialog>
    </>
  )
}

export default function AddEventForm({ tripDays, defaultDayIndex = 0, editingEvent, onClose, onSave, onDelete }: Props) {
  const isEditing = !!editingEvent

  const [title, setTitle] = useState(editingEvent?.title || '')
  const [dayIndex, setDayIndex] = useState(editingEvent?.day_index ?? defaultDayIndex)
  const [time, setTime] = useState(editingEvent?.time || '')
  const [endTime, setEndTime] = useState(editingEvent?.end_time || '')
  const [location, setLocation] = useState(editingEvent?.location || '')

  const endTimeSlots = time ? TIME_SLOTS.filter(slot => slot > time) : TIME_SLOTS
  const [description, setDescription] = useState(editingEvent?.description || '')
  const [color, setColor] = useState(editingEvent?.color || '#FF6B5B')
  const [cover, setCover] = useState(editingEvent?.cover || '🎉')
  const [externalUrl, setExternalUrl] = useState(editingEvent?.external_url || '')

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      day_index: dayIndex,
      title: title.trim(),
      time: time || null,
      end_time: endTime || null,
      location: location.trim() || null,
      description: description.trim() || null,
      color,
      cover,
      external_url: externalUrl.trim() || null,
    })
  }

  return (
    <div
      className="sheet-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit event' : 'Add new event'}
    >
      <div className="form-sheet">
        <div className="form-sheet__header">
          <h2 className="form-sheet__title">{isEditing ? 'Edit event' : 'Add event'}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-body">
            <div className="field">
              <label className="field__label" htmlFor="ev-title">Event name *</label>
              <input
                id="ev-title"
                className="field__input"
                type="text"
                placeholder="What's happening?"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
                autoFocus
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ev-day">Day</label>
              <select
                id="ev-day"
                className="field__select"
                value={dayIndex}
                onChange={e => setDayIndex(Number(e.target.value))}
              >
                {tripDays.map((d, i) => {
                  const { name, date } = formatDay(d)
                  return <option key={i} value={i}>{name} {date}</option>
                })}
              </select>
            </div>

            <div className="field__row">
              <div className="field">
                <label className="field__label" htmlFor="ev-time">Start time</label>
                <select
                  id="ev-time"
                  className="field__select"
                  value={time}
                  onChange={e => {
                    setTime(e.target.value)
                    if (endTime && endTime <= e.target.value) setEndTime('')
                  }}
                >
                  <option value="">—</option>
                  {TIME_SLOTS.map(slot => (
                    <option key={slot} value={slot}>{formatTime(slot)}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="ev-end-time">End time</label>
                <select
                  id="ev-end-time"
                  className="field__select"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                >
                  <option value="">—</option>
                  {endTimeSlots.map(slot => (
                    <option key={slot} value={slot}>{formatTime(slot)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ev-location">Location</label>
              <input
                id="ev-location"
                className="field__input"
                type="text"
                placeholder="Where is it?"
                value={location}
                onChange={e => setLocation(e.target.value)}
                maxLength={120}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ev-desc">Description</label>
              <textarea
                id="ev-desc"
                className="field__textarea"
                placeholder="Any details?"
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={400}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ev-url">External RSVP link (optional)</label>
              <input
                id="ev-url"
                className="field__input"
                type="text"
                placeholder="e.g. partiful.com/e/..."
                value={externalUrl}
                onChange={e => setExternalUrl(e.target.value)}
              />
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
                {COVERS.map(icon => (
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
              disabled={!title.trim()}
            >
              {isEditing ? 'Save changes' : 'Add event'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
          {isEditing && onDelete && editingEvent && (
            <DeleteEventLink onConfirm={() => onDelete(editingEvent.id)} />
          )}
        </form>
      </div>
    </div>
  )
}
