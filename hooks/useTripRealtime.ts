'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Trip, Event, Rsvp, Comment } from '@/lib/types'

interface TripState {
  trip: Trip | null
  events: Event[]
  rsvps: Rsvp[]
  comments: Comment[]
}

export function useTripRealtime(
  tripId: string,
  initial: TripState
) {
  const [state, setState] = useState<TripState>(initial)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  useEffect(() => {
    setState(initial)
  }, [tripId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!tripId) return

    const channel = supabase.channel(`trip:${tripId}`)

    // Events
    channel.on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'events',
      filter: `trip_id=eq.${tripId}`,
    }, (payload) => {
      setState(prev => {
        if (payload.eventType === 'INSERT') {
          return { ...prev, events: [...prev.events, payload.new as Event] }
        }
        if (payload.eventType === 'UPDATE') {
          return { ...prev, events: prev.events.map(e => e.id === payload.new.id ? payload.new as Event : e) }
        }
        if (payload.eventType === 'DELETE') {
          return { ...prev, events: prev.events.filter(e => e.id !== payload.old.id) }
        }
        return prev
      })
    })

    // RSVPs
    channel.on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'rsvps',
    }, (payload) => {
      setState(prev => {
        const eventIds = new Set(prev.events.map(e => e.id))
        if (payload.eventType === 'INSERT') {
          const rsvp = payload.new as Rsvp
          if (!eventIds.has(rsvp.event_id)) return prev
          return { ...prev, rsvps: [...prev.rsvps, rsvp] }
        }
        if (payload.eventType === 'UPDATE') {
          const rsvp = payload.new as Rsvp
          return { ...prev, rsvps: prev.rsvps.map(r => r.id === rsvp.id ? rsvp : r) }
        }
        if (payload.eventType === 'DELETE') {
          return { ...prev, rsvps: prev.rsvps.filter(r => r.id !== payload.old.id) }
        }
        return prev
      })
    })

    // Comments
    channel.on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'comments',
    }, (payload) => {
      setState(prev => {
        const eventIds = new Set(prev.events.map(e => e.id))
        if (payload.eventType === 'INSERT') {
          const comment = payload.new as Comment
          if (!eventIds.has(comment.event_id)) return prev
          return { ...prev, comments: [...prev.comments, comment] }
        }
        if (payload.eventType === 'DELETE') {
          return { ...prev, comments: prev.comments.filter(c => c.id !== payload.old.id) }
        }
        return prev
      })
    })

    // Trip updates (e.g. invitees change)
    channel.on('postgres_changes', {
      event: 'UPDATE',
      schema: 'public',
      table: 'trips',
      filter: `id=eq.${tripId}`,
    }, (payload) => {
      setState(prev => ({ ...prev, trip: payload.new as Trip }))
    })

    channel.subscribe()
    channelRef.current = channel

    return () => {
      supabase.removeChannel(channel)
    }
  }, [tripId])

  return state
}
