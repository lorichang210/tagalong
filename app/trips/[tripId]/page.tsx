import { notFound } from 'next/navigation'
import TripPage from './TripPage'
import { createServerClient } from '@/lib/supabase-server'
import type { Event, Rsvp, Comment } from '@/lib/types'

interface Props {
  params: Promise<{ tripId: string }>
}

export default async function Page({ params }: Props) {
  const { tripId } = await params
  const supabase = createServerClient()

  const { data: trip } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .single()

  if (!trip) notFound()

  const { data: events } = await supabase
    .from('events')
    .select('*')
    .eq('trip_id', tripId)
    .order('created_at')

  const eventIds = (events || []).map((e: Event) => e.id)

  const [{ data: rsvps }, { data: comments }] = await Promise.all([
    eventIds.length > 0
      ? supabase.from('rsvps').select('*').in('event_id', eventIds)
      : Promise.resolve({ data: [] }),
    eventIds.length > 0
      ? supabase.from('comments').select('*').in('event_id', eventIds).order('created_at')
      : Promise.resolve({ data: [] }),
  ])

  return (
    <TripPage
      initialTrip={trip}
      initialEvents={(events || []) as Event[]}
      initialRsvps={(rsvps || []) as Rsvp[]}
      initialComments={(comments || []) as Comment[]}
    />
  )
}
