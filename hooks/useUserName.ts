'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'tagalong-user'

export function useUserName() {
  const [userName, setUserNameState] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    setUserNameState(stored || null)
    setLoaded(true)
  }, [])

  const setUserName = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name)
    setUserNameState(name)
  }, [])

  const clearUserName = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUserNameState(null)
  }, [])

  return { userName, setUserName, clearUserName, loaded }
}
