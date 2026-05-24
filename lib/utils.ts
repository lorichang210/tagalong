/**
 * Returns an array of Date objects for each day in [startDate, endDate] inclusive.
 */
export function tripDays(startDate: string, endDate: string): Date[] {
  const days: Date[] = []
  const current = new Date(startDate + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  while (current <= end) {
    days.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }
  return days
}

/**
 * Formats a date range like "May 16–18" or "May 30 – Jun 2"
 */
export function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  const startMonth = start.toLocaleString('en-US', { month: 'short' })
  const endMonth = end.toLocaleString('en-US', { month: 'short' })
  const startDay = start.getDate()
  const endDay = end.getDate()
  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}–${endDay}`
  }
  return `${startMonth} ${startDay} – ${endMonth} ${endDay}`
}

/**
 * Formats a single date as "Fri May 16"
 */
export function formatDay(date: Date): { name: string; date: string } {
  return {
    name: date.toLocaleString('en-US', { weekday: 'short' }),
    date: date.toLocaleString('en-US', { month: 'short', day: 'numeric' }),
  }
}

/**
 * Deterministic color from name for Avatar backgrounds
 */
export function nameToColor(name: string): string {
  const palette = ['#FFB830', '#4DB8FF', '#FF6B5B', '#5BBF7A', '#A86CDB', '#FFD4A8']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff
  }
  return palette[Math.abs(hash) % palette.length]
}

/**
 * Formats a "HH:MM" 24-hour string to 12-hour display like "9:00 AM"
 */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const period = h < 12 ? 'AM' : 'PM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

/**
 * Returns the domain from a URL for display
 */
export function getDomain(url: string): string {
  try {
    return new URL(url.startsWith('http') ? url : 'https://' + url).hostname.replace('www.', '')
  } catch {
    return url
  }
}
