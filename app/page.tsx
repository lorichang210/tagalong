'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useUser } from '@/hooks/useUser'
import Landing from '@/components/Landing'
import TripsHome from '@/components/TripsHome'
import { supabase } from '@/lib/supabase'
import type { Trip } from '@/lib/types'

export default function HomePage() {
  const { user, displayName, setDisplayName, signOut, loading } = useUser()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loadingTrips, setLoadingTrips] = useState(false)

  useEffect(() => {
    if (!displayName) return

    setLoadingTrips(true)
    supabase
      .from('trips')
      .select('*')
      .or(`host.eq.${displayName},invitees.cs.{${displayName}}`)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setTrips(data || [])
        setLoadingTrips(false)
      })
  }, [displayName])

  if (loading) return null

  if (!user) {
    return <Landing mode="email" />
  }

  if (!displayName) {
    return <Landing mode="name" onSetName={setDisplayName} />
  }

  return (
    <TripsHome
      trips={trips}
      userName={displayName}
      onSignOut={signOut}
    />
  )
}
