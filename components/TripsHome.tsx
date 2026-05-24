'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Avatar from './Avatar'
import CreateTripSheet from './CreateTripSheet'
import ShareModal from './ShareModal'
import ToastContainer, { useToast } from './Toast'
import { supabase } from '@/lib/supabase'
import { formatDateRange } from '@/lib/utils'
import type { Trip } from '@/lib/types'

interface Props {
  trips: Trip[]
  userName: string
  onSignOut: () => void
}

export default function TripsHome({ trips, userName, onSignOut }: Props) {
  const router = useRouter()
  const { toasts, addToast } = useToast()
  const [showCreate, setShowCreate] = useState(false)
  const [shareData, setShareData] = useState<{ url: string; tripId: string; title: string } | null>(null)

  const handleCreateTrip = async (data: {
    title: string; sub: string; cover: string; color: string
    start_date: string; end_date: string; invitees: string[]
  }) => {
    const { data: trip, error } = await supabase
      .from('trips')
      .insert({ ...data, host: userName })
      .select()
      .single()

    if (error || !trip) {
      addToast('⚠️', 'Failed to create trip')
      return
    }

    setShowCreate(false)
    const url = `${window.location.origin}/trips/${trip.id}`
    setShareData({ url, tripId: trip.id, title: trip.title })
    addToast('✨', `"${trip.title}" created!`)
  }

  return (
    <>
      <div className="home-header">
        <div className="home-header__logo">Tagalong</div>
        <div className="home-header__right">
          <button
            onClick={onSignOut}
            aria-label="Sign out"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-ink)', textDecoration: 'underline', padding: 0 }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
              <polyline points="10 11 13 8 10 5" />
              <line x1="13" y1="8" x2="5" y2="8" />
            </svg>
            Log out
          </button>
        </div>
      </div>

      <main className="home-main">
        <div className="home-section-label">Your trips</div>
        <div className="trips-grid">
          {trips.map(trip => (
            <Link key={trip.id} href={`/trips/${trip.id}`} className="trip-card">
              <div className="trip-card__accent" style={{ background: trip.color }} />
              <div className="trip-card__body">
                <div className="trip-card__heading">
                  <span className="trip-card__cover">{trip.cover}</span>
                  <div className="trip-card__title">{trip.title}</div>
                </div>
                {trip.sub && <div className="trip-card__sub">{trip.sub}</div>}
                <div className="trip-card__meta">
                  <div className="trip-card__dates">
                    {formatDateRange(trip.start_date, trip.end_date)}
                  </div>
                  <div className="trip-card__attendees">
                    {[trip.host, ...trip.invitees].slice(0, 4).map(name => (
                      <Avatar key={name} name={name} size={22} />
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          ))}

          <button
            className="new-trip-tile"
            onClick={() => setShowCreate(true)}
            style={{ textAlign: 'center' }}
          >
            <div className="new-trip-tile__icon">+</div>
            <div className="new-trip-tile__label">Plan a new trip</div>
          </button>
        </div>
      </main>

      {showCreate && (
        <CreateTripSheet
          userName={userName}
          onClose={() => setShowCreate(false)}
          onSave={handleCreateTrip}
        />
      )}

      {shareData && (
        <ShareModal
          url={shareData.url}
          tripTitle={shareData.title}
          onClose={() => setShareData(null)}
          onGoToTrip={() => router.push(`/trips/${shareData.tripId}`)}
        />
      )}

      <ToastContainer toasts={toasts} />
    </>
  )
}
