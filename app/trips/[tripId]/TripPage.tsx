'use client'

import { useEffect } from 'react'
import { useUser } from '@/hooks/useUser'
import Landing from '@/components/Landing'
import TripView from '@/components/TripView'
import { supabase } from '@/lib/supabase'
import { formatDateRange } from '@/lib/utils'
import type { Trip, Event, Rsvp, Comment } from '@/lib/types'

interface Props {
  initialTrip: Trip
  initialEvents: Event[]
  initialRsvps: Rsvp[]
  initialComments: Comment[]
}

export default function TripPage({
  initialTrip, initialEvents, initialRsvps, initialComments,
}: Props) {
  const { user, displayName, setDisplayName, signOut, loading } = useUser()

  // Auto-add user to invitees when they first open this trip
  useEffect(() => {
    if (!displayName || loading) return
    const alreadyIn = initialTrip.invitees.includes(displayName) || initialTrip.host === displayName
    if (!alreadyIn) {
      supabase
        .from('trips')
        .update({ invitees: [...initialTrip.invitees, displayName] })
        .eq('id', initialTrip.id)
        .then(() => {})
    }
  }, [displayName, loading, initialTrip])

  if (loading) return null

  if (!user) {
    const dateRange = formatDateRange(initialTrip.start_date, initialTrip.end_date)
    return (
      <Landing
        mode="email"
        tripTitle={initialTrip.title}
        tripDateRange={dateRange}
      />
    )
  }

  if (!displayName) {
    const dateRange = formatDateRange(initialTrip.start_date, initialTrip.end_date)
    return (
      <Landing
        mode="name"
        tripTitle={initialTrip.title}
        tripDateRange={dateRange}
        onSetName={setDisplayName}
      />
    )
  }

  return (
    <TripView
      initialTrip={initialTrip}
      initialEvents={initialEvents}
      initialRsvps={initialRsvps}
      initialComments={initialComments}
      userName={displayName}
      onSignOut={signOut}
    />
  )
}
