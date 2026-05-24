export interface Trip {
  id: string
  title: string
  sub: string | null
  cover: string
  color: string
  host: string
  start_date: string
  end_date: string
  invitees: string[]
  created_at: string
}

export interface Event {
  id: string
  trip_id: string
  day_index: number
  title: string
  time: string | null
  end_time: string | null
  location: string | null
  description: string | null
  host: string
  color: string
  cover: string
  rotation: number
  external_url: string | null
  created_at: string
}

export interface Rsvp {
  id: string
  event_id: string
  user_name: string
  status: 'going' | 'maybe' | 'no'
  updated_at: string
}

export interface Reaction {
  id: string
  event_id: string
  emoji: string
  user_name: string
  created_at: string
}

export interface Comment {
  id: string
  event_id: string
  user_name: string
  text: string
  created_at: string
}

export const COLORS: Record<string, string> = {
  coral: '#FF6B5B',
  sun:   '#FFB830',
  sky:   '#4DB8FF',
  fern:  '#5BBF7A',
  plum:  '#A86CDB',
  peach: '#FFD4A8',
}

export const COVERS = ['🎉', '🌲', '⛵', '☕', '🎵', '🍜', '🏔️', '🦅', '🌊', '🎨', '🍺', '🌸', '🎭', '🍷', '🚣', '🏙️', '🌆', '🎪', '🎸', '🌮']
