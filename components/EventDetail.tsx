'use client'

import { useState, useEffect } from 'react'
import Avatar from './Avatar'
import { getDomain, formatTime } from '@/lib/utils'
import type { Event, Rsvp, Comment, Trip } from '@/lib/types'

interface Props {
  event: Event
  trip: Trip
  userName: string
  rsvps: Rsvp[]
  comments: Comment[]
  onClose: () => void
  onRsvp: (eventId: string, status: 'going' | 'maybe' | 'no') => void
  onComment: (eventId: string, text: string) => void
  onEdit: (event: Event) => void
}

const RSVP_OPTIONS = [
  { key: 'going' as const,  label: 'Going',    icon: '✓',  cls: 'active-yes'   },
  { key: 'maybe' as const,  label: 'Maybe',    icon: '?',  cls: 'active-maybe' },
  { key: 'no' as const,     label: "Can't go", icon: '✕', cls: 'active-no'   },
]

export default function EventDetail({
  event, trip, userName, rsvps, comments,
  onClose, onRsvp, onComment, onEdit,
}: Props) {
  const [commentText, setCommentText] = useState('')

  const myRsvp = rsvps.find(r => r.event_id === event.id && r.user_name === userName)?.status
  const eventRsvps = rsvps.filter(r => r.event_id === event.id)
  const eventComments = comments.filter(c => c.event_id === event.id)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

  const canEdit = userName === event.host || userName === trip.host

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault()
    const text = commentText.trim()
    if (!text) return
    onComment(event.id, text)
    setCommentText('')
  }

  return (
    <div
      className="sheet-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
    >
      <div className="sheet" style={{ '--accent': event.color } as React.CSSProperties}>
        <div className="sheet__close">
          <div style={{ flex: 1 }} />
          {canEdit && (
            <button
              className="icon-btn"
              style={{ borderRadius: '50%', fontSize: 14 }}
              onClick={() => onEdit(event)}
              aria-label="Edit event"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 2l3 3-8 8H3v-3l8-8z" />
                <line x1="2" y1="15" x2="14" y2="15" />
              </svg>
            </button>
          )}
          <button className="icon-btn" onClick={onClose} aria-label="Close" style={{ borderRadius: '50%', fontSize: 14, fontWeight: 700 }}>✕</button>
        </div>


        <div className="sheet__header">
          <div className="sheet__eyebrow">
            {event.time && `${formatTime(event.time)} · `}{event.cover && <span>{event.cover}</span>}
          </div>
          <h2 className="sheet__title">{event.title}</h2>
          <div className="sheet__meta">
            {event.location && <span>📍 {event.location}</span>}
            {event.end_time && <span>Ends {formatTime(event.end_time)}</span>}
          </div>
          {event.description && (
            <p style={{ marginTop: 12, fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.6 }}>
              {event.description}
            </p>
          )}
        </div>

        {/* RSVP */}
        <div className="sheet__section">
          <div className="sheet__section-label">Your RSVP</div>
          <div className="rsvp-row">
            {RSVP_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`rsvp-btn${myRsvp === opt.key ? ` ${opt.cls}` : ''}`}
                onClick={() => onRsvp(event.id, opt.key)}
                aria-pressed={myRsvp === opt.key}
              >
                <span className="rsvp-icon">{opt.icon}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* External RSVP */}
        {event.external_url && (
          <div className="sheet__section">
            <a
              href={event.external_url.startsWith('http') ? event.external_url : `https://${event.external_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="external-rsvp-link"
            >
              <span>Also RSVP on {getDomain(event.external_url)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}

        <div className="sheet__divider" />

        {/* Attendees */}
        {eventRsvps.length > 0 && (
          <>
            <div className="sheet__section">
              <div className="sheet__section-label">
                Attendees ({eventRsvps.filter(r => r.status === 'going').length} going)
              </div>
              <div className="attendees-list">
                {eventRsvps.map(r => (
                  <div key={r.user_name} className="attendee-row">
                    <Avatar name={r.user_name} size={32} />
                    <span className="attendee-row__name">
                      {r.user_name}{r.user_name === userName ? ' (you)' : ''}
                    </span>
                    <span className={`attendee-row__status ${r.status}`}>
                      {r.status === 'going' ? 'Going' : r.status === 'maybe' ? 'Maybe' : "Can't go"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="sheet__divider" />
          </>
        )}

        {/* Comments */}
        <div className="sheet__section">
          <div className="sheet__section-label">
            Comments{eventComments.length > 0 ? ` (${eventComments.length})` : ''}
          </div>

          {eventComments.length > 0 && (
            <div className="comments-list" style={{ marginBottom: 12 }}>
              {eventComments.map(c => (
                <div key={c.id} className="comment">
                  <Avatar name={c.user_name} size={28} />
                  <div className="comment__bubble">
                    <div className="comment__author">{c.user_name}</div>
                    <div className="comment__text">{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form className="comment-input-row" onSubmit={handleComment}>
            <Avatar name={userName} size={28} />
            <input
              className="comment-input"
              placeholder="Add a comment..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              aria-label="Add a comment"
            />
            <button
              className="send-btn"
              type="submit"
              disabled={!commentText.trim()}
              aria-label="Send comment"
            >
              ↑
            </button>
          </form>
        </div>

        <div style={{ height: 24 }} />
      </div>
    </div>
  )
}
