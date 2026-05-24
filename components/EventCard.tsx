'use client'

import Avatar from './Avatar'
import { getDomain, formatTime } from '@/lib/utils'
import type { Event, Rsvp } from '@/lib/types'

interface Props {
  event: Event
  userName: string
  rsvps: Rsvp[]
  onOpen: (event: Event) => void
  onQuickRsvp: (eventId: string, status: 'going' | 'maybe' | 'no') => void
  index: number
}

const ROT_VALS = [-1.5, -0.8, 0, 0.8, 1.2, -1.2, 0.5, -0.5]

export default function EventCard({ event, userName, rsvps, onOpen, onQuickRsvp, index }: Props) {
  const myRsvp = rsvps.find(r => r.event_id === event.id && r.user_name === userName)?.status
  const goingRsvps = rsvps.filter(r => r.event_id === event.id && r.status === 'going')
  const rot = event.rotation || ROT_VALS[index % ROT_VALS.length]

  const handlePill = (e: React.MouseEvent, status: 'going' | 'maybe' | 'no') => {
    e.stopPropagation()
    onQuickRsvp(event.id, status)
  }

  return (
    <div
      className="event-card"
      style={{ '--accent': event.color, '--card-rot': `${rot}deg` } as React.CSSProperties}
      onClick={() => onOpen(event)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onOpen(event)}
      aria-label={`${event.title}${event.time ? ` at ${formatTime(event.time)}` : ''}`}
    >
      <div className="event-card__accent" />
      <div className="event-card__body">
        <div className="event-card__meta">
          {event.time && <span className="event-card__time">{formatTime(event.time)}</span>}
          {event.cover && <span className="event-card__cover-icon" aria-hidden="true">{event.cover}</span>}
          {event.external_url && (
            <span className="event-card__external-badge">
              ↗ {getDomain(event.external_url)}
            </span>
          )}
        </div>

        <div className="event-card__title">{event.title}</div>

        {event.location && (
          <div className="event-card__location">
            <span aria-hidden="true">📍</span>
            <span>{event.location}</span>
          </div>
        )}

        <div className="event-card__footer">
          <div className="attendee-stack">
            {goingRsvps.slice(0, 4).map(r => (
              <Avatar key={r.user_name} name={r.user_name} size={24} />
            ))}
            {goingRsvps.length > 0 && (
              <span className="attendee-stack__count">{goingRsvps.length} going</span>
            )}
          </div>

          <div className="rsvp-pills" onClick={e => e.stopPropagation()}>
            {(['going', 'maybe', 'no'] as const).map((status, i) => (
              <button
                key={status}
                className={`rsvp-pill${myRsvp === status ? ` active-${status === 'going' ? 'yes' : status}` : ''}`}
                onClick={e => handlePill(e, status)}
                title={status === 'going' ? 'Going' : status === 'maybe' ? 'Maybe' : "Can't go"}
                aria-label={`RSVP ${status}`}
                aria-pressed={myRsvp === status}
              >
                {['✓', '?', '✕'][i]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
