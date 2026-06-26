import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

const USERS_KEY   = 'resumeApp_users'
const SESSION_KEY = 'resumeApp_session'

function getStoredUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') }
  catch { return [] }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Very simple hash (not cryptographic — this is a client-only demo app)
function simpleHash(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  }
  return h.toString(36)
}

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    try {
      const session = localStorage.getItem(SESSION_KEY)
      if (session) setUser(JSON.parse(session))
    } catch {
      localStorage.removeItem(SESSION_KEY)
    } finally {
      setLoading(false)
    }
  }, [])

  const login = async ({ email, password }) => {
    setAuthError(null)
    await delay(600)

    // Built-in demo account
    if (email === 'demo@example.com' && password === 'password123') {
      const demoUser = { id: 'demo', fullName: 'Demo User', email, createdAt: new Date().toISOString() }
      localStorage.setItem(SESSION_KEY, JSON.stringify(demoUser))
      setUser(demoUser)
      return demoUser
    }

    const users = getStoredUsers()
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase())

    if (!found || found.passwordHash !== simpleHash(password)) {
      const err = 'Invalid email or password.'
      setAuthError(err)
      throw new Error(err)
    }

    const sessionUser = { id: found.id, fullName: found.fullName, email: found.email, createdAt: found.createdAt }
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
    return sessionUser
  }

  const signup = async ({ fullName, email, password }) => {
    setAuthError(null)
    await delay(800)

    const users = getStoredUsers()
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      const err = 'An account with this email already exists.'
      setAuthError(err)
      throw new Error(err)
    }

    const newUser = {
      id: Date.now().toString(),
      fullName,
      email,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
    }
    saveUsers([...users, newUser])

    const sessionUser = { id: newUser.id, fullName, email, createdAt: newUser.createdAt }
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
    return sessionUser
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
    setAuthError(null)
  }

  const updateProfile = async (updates) => {
    await delay(500)
    const updated = { ...user, ...updates }

    // Also update in users array
    const users = getStoredUsers()
    const idx   = users.findIndex((u) => u.id === user.id)
    if (idx !== -1) {
      users[idx] = { ...users[idx], fullName: updates.fullName ?? users[idx].fullName }
      saveUsers(users)
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    setUser(updated)
    return updated
  }

  return (
    <AuthContext.Provider value={{
      user, loading, authError,
      login, signup, logout, updateProfile,
      clearError: () => setAuthError(null),
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))
