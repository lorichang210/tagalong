import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tagalong — Multi-event RSVP',
  description: 'Plan trips, RSVP to events, tag along with your crew.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
