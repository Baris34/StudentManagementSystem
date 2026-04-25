import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, setAuthToken, setUnauthorizedHandler } from '../lib/api.js'

const AuthContext = createContext(null)
const STORAGE_KEY = 'sms.auth'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    setToken(null)
    setUser(null)
    setAuthToken(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        setToken(parsed.token)
        setUser(parsed.user)
        setAuthToken(parsed.token)
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setUnauthorizedHandler(clearSession)
    setLoading(false)
  }, [clearSession])

  const setSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken)
    setUser(nextUser)
    setAuthToken(nextToken)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }))
  }, [])

  const login = useCallback(
    async (payload) => {
      const result = await authApi.login(payload)
      setSession(result.token, result.user)
      return result.user
    },
    [setSession],
  )

  const register = useCallback(
    async (payload) => {
      const result = await authApi.register(payload)
      setSession(result.token, result.user)
      return result.user
    },
    [setSession],
  )

  const value = useMemo(
    () => ({ token, user, loading, isAuthenticated: Boolean(token), login, logout: clearSession, register }),
    [token, user, loading, login, clearSession, register],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
