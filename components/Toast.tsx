'use client'

import { useState, useCallback } from 'react'

interface ToastItem {
  id: number
  icon: string
  message: string
  exiting: boolean
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const addToast = useCallback((icon: string, message: string) => {
    const id = Date.now() + Math.random()
    setToasts(ts => [...ts, { id, icon, message, exiting: false }])
    setTimeout(() => {
      setToasts(ts => ts.map(t => t.id === id ? { ...t, exiting: true } : t))
      setTimeout(() => {
        setToasts(ts => ts.filter(t => t.id !== id))
      }, 200)
    }, 2200)
  }, [])

  return { toasts, addToast }
}

interface Props {
  toasts: ToastItem[]
}

export default function ToastContainer({ toasts }: Props) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast${t.exiting ? ' exiting' : ''}`}>
          <span className="toast__icon">{t.icon}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
