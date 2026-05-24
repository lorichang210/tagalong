'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import EventCard from './EventCard'
import EventDetail from './EventDetail'
import AddEventForm from './AddEventForm'
import EditTripSheet from './EditTripSheet'
import ToastContainer, { useToast } from './Toast'
import { useTripRealtime } from '@/hooks/useTripRealtime'
import { supabase } from '@/lib/supabase'
import { tripDays, formatDateRange } from '@/lib/utils'
import type { Trip, Event, Rsvp, Comment } from '@/lib/types'

interface Props {
  initialTrip: Trip
  initialEvents: Event[]
  initialRsvps: Rsvp[]
  initialComments: Comment[]
  userName: string
  onSignOut: () => void
}

export default function TripView({
  initialTrip, initialEvents, initialRsvps, initialComments,
  userName, onSignOut,
}: Props) {
  const router = useRouter()
  const { toasts, addToast } = useToast()

  const { trip, events, rsvps, comments } = useTripRealtime(
    initialTrip.id,
    { trip: initialTrip, events: initialEvents, rsvps: initialRsvps, comments: initialComments }
  )

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [addFormDayIndex, setAddFormDayIndex] = useState<number | null>(null)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [showEditTrip, setShowEditTrip] = useState(false)
  const [showSettingsMenu, setShowSettingsMenu] = useState(false)

  const days = trip ? tripDays(trip.start_date, trip.end_date) : []

  const handleRsvp = useCallback(async (eventId: string, status: 'going' | 'maybe' | 'no') => {
    const existing = rsvps.find(r => r.event_id === eventId && r.user_name === userName)

    if (existing?.status === status) {
      // Toggle off
      await supabase.from('rsvps').delete().eq('id', existing.id)
      addToast('', 'RSVP removed')
    } else {
      await supabase.from('rsvps').upsert({
        event_id: eventId,
        user_name: userName,
        status,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'event_id,user_name' })
      const labels = { going: 'Going ✓', maybe: 'Maybe ?', no: "Can't go ✕" }
      addToast('', labels[status])
    }
  }, [rsvps, userName, addToast])

  const handleComment = useCallback(async (eventId: string, text: string) => {
    const { error } = await supabase.from('comments').insert({
      event_id: eventId,
      user_name: userName,
      text,
    })
    if (!error) addToast('💬', 'Comment added')
  }, [userName, addToast])

  const handleAddEvent = useCallback(async (data: Partial<Event>) => {
    if (!trip) return
    const { data: ev, error } = await supabase.from('events').insert({
      ...data,
      trip_id: trip.id,
      host: userName,
      rotation: (Math.random() - 0.5) * 3,
    }).select().single()

    if (error) { addToast('⚠️', 'Failed to add event'); return }
    setAddFormDayIndex(null)
    setEditingEvent(null)
    addToast('✨', `"${ev.title}" added`)
  }, [trip, userName, addToast])

  const handleEditEvent = useCallback(async (data: Partial<Event>) => {
    if (!editingEvent) return
    const { error } = await supabase.from('events').update(data).eq('id', editingEvent.id)
    if (error) { addToast('⚠️', 'Failed to update event'); return }
    setEditingEvent(null)
    setAddFormDayIndex(null)
    setSelectedEvent(null)
    addToast('✏️', 'Event updated')
  }, [editingEvent, addToast])

  const handleDeleteEvent = useCallback(async (eventId: string) => {
    const { error } = await supabase.from('events').delete().eq('id', eventId)
    if (error) { addToast('⚠️', 'Failed to delete event'); return }
    setSelectedEvent(null)
    addToast('🗑️', 'Event deleted')
  }, [addToast])

  const handleEditTrip = async (data: Partial<Trip>) => {
    if (!trip) return
    const { error } = await supabase.from('trips').update(data).eq('id', trip.id)
    if (error) { addToast('⚠️', 'Failed to update trip'); return }
    setShowEditTrip(false)
    addToast('✏️', 'Trip updated')
  }

  const handleLeaveTrip = useCallback(async () => {
    const tripEventIds = events.map(e => e.id)
    if (tripEventIds.length > 0) {
      await supabase.from('rsvps').delete().eq('user_name', userName).in('event_id', tripEventIds)
    }
    addToast('👋', "You've left this trip")
  }, [events, userName, addToast])

  const handleDeleteTrip = async () => {
    if (!trip) return
    const { error } = await supabase.from('trips').delete().eq('id', trip.id)
    if (error) { addToast('⚠️', 'Failed to delete trip'); return }
    router.push('/')
  }

  if (!trip) return null

  const isHost = userName === trip.host

  return (
    <>
      {/* Header */}
      <div
        className="trip-header"
        style={{ '--accent': trip.color } as React.CSSProperties}
      >
        <div className="trip-header__banner" />
        <div className="trip-header__content">
          <div className="trip-header__left">
            <Link href="/" className="icon-btn" aria-label="Back to home" style={{ fontSize: 18, borderRadius: '50%', textDecoration: 'none' }}>
              ←
            </Link>
            <div className="trip-header__info">
              <div className="trip-header__title">{trip.title}</div>
              <div className="trip-header__dates">{formatDateRange(trip.start_date, trip.end_date)}</div>
            </div>
          </div>

          <div className="trip-header__right">
            <div className="settings-menu-wrapper">
              <button
                className="icon-btn"
                onClick={() => setShowSettingsMenu(v => !v)}
                aria-label="Settings"
                style={{ borderRadius: '50%' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>
              {showSettingsMenu && (
                <>
                  <div className="settings-menu-backdrop" onClick={() => setShowSettingsMenu(false)} />
                  <div className="settings-menu">
                    {isHost && (
                      <button
                        className="settings-menu__item"
                        onClick={() => { setShowSettingsMenu(false); setShowEditTrip(true) }}
                      >
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 2l3 3-8 8H3v-3l8-8z" />
                          <line x1="2" y1="15" x2="14" y2="15" />
                        </svg>
                        Edit trip
                      </button>
                    )}
                    <button
                      className="settings-menu__item"
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href)
                        setShowSettingsMenu(false)
                        addToast('🔗', 'Link copied!')
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 1v9M5 4l3-3 3 3" />
                        <path d="M3 8v6h10V8" />
                      </svg>
                      Share trip
                    </button>
                    <button
                      className="settings-menu__item"
                      onClick={() => { setShowSettingsMenu(false); handleLeaveTrip() }}
                    >
                      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 2H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                        <polyline points="10 11 13 8 10 5" />
                        <line x1="13" y1="8" x2="5" y2="8" />
                      </svg>
                      Leave trip
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Day columns */}
      <div
        className="columns-layout"
        style={{ '--day-count': days.length } as React.CSSProperties}
      >
        {days.map((day, dayIndex) => {
          const dayEvents = events
            .filter(e => e.day_index === dayIndex)
            .sort((a, b) => {
              if (!a.time && !b.time) return 0
              if (!a.time) return 1
              if (!b.time) return -1
              return a.time.localeCompare(b.time)
            })

          const dayName = day.toLocaleString('en-US', { weekday: 'short' })
          const dayDate = day.toLocaleString('en-US', { month: 'short', day: 'numeric' })

          return (
            <div key={dayIndex} className="day-column">
              <div className="day-header">
                <div>
                  <div className="day-header__name">{dayName}</div>
                  <div className="day-header__date">{dayDate}</div>
                </div>
                <button
                  className="add-event-btn"
                  onClick={() => { setEditingEvent(null); setAddFormDayIndex(dayIndex) }}
                  aria-label={`Add event on ${dayName}`}
                >
                  <span>+</span>
                  <span>Add</span>
                </button>
              </div>

              <div className="day-column__events">
                {dayEvents.length === 0 && (
                  <div className="day-column__empty">Nothing yet — add something!</div>
                )}
                {dayEvents.map((ev, i) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    userName={userName}
                    rsvps={rsvps}
                    onOpen={setSelectedEvent}
                    onQuickRsvp={handleRsvp}
                    index={i}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>


      {/* Event detail sheet */}
      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          trip={trip}
          userName={userName}
          rsvps={rsvps}
          comments={comments}
          onClose={() => setSelectedEvent(null)}
          onRsvp={handleRsvp}
          onComment={handleComment}
          onEdit={(ev) => { setEditingEvent(ev); setSelectedEvent(null); setAddFormDayIndex(ev.day_index) }}
        />
      )}

      {/* Add / Edit event form */}
      {addFormDayIndex !== null && (
        <AddEventForm
          tripDays={days}
          defaultDayIndex={addFormDayIndex}
          editingEvent={editingEvent}
          onClose={() => { setAddFormDayIndex(null); setEditingEvent(null) }}
          onSave={editingEvent ? handleEditEvent : handleAddEvent}
          onDelete={editingEvent ? (id) => { handleDeleteEvent(id); setAddFormDayIndex(null); setEditingEvent(null) } : undefined}
        />
      )}

      {/* Edit trip sheet */}
      {showEditTrip && (
        <EditTripSheet
          trip={trip}
          onClose={() => setShowEditTrip(false)}
          onSave={handleEditTrip}
          onDelete={handleDeleteTrip}
        />
      )}

      <ToastContainer toasts={toasts} />
    </>
  )
}
