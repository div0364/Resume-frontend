import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getVersions, clearVersions } from '../utils/storage'

export default function ProfileView({ onNavigate }) {
  const { user, updateProfile, logout, isAuthenticated } = useAuth()
  const [form,    setForm]    = useState({ fullName: user?.fullName || '', email: user?.email || '' })
  const [loading, setLoading] = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState('')

  if (!isAuthenticated) {
    return (
      <main className="flex-1 pt-20 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <p className="text-4xl mb-3">🔒</p>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Sign in required</h2>
          <button onClick={() => onNavigate('auth')} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
            Sign In
          </button>
        </div>
      </main>
    )
  }

  const initials = user.fullName
    ? user.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const versions = getVersions(user.id)

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.fullName.trim()) { setError('Name cannot be empty.'); return }
    setError('')
    setLoading(true)
    try {
      await updateProfile({ fullName: form.fullName.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleClearData = () => {
    if (!confirm('This will permanently delete all your saved resume versions. Continue?')) return
    clearVersions(user.id)
    alert('All resume data cleared.')
  }

  const handleSignOut = () => {
    logout()
    onNavigate('home')
  }

  return (
    <main className="flex-1 pt-20 pb-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

        <div className="mb-2">
          <h1 className="text-3xl font-bold text-white drop-shadow">Profile</h1>
        </div>

        {/* Profile card */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-lg">{user.fullName}</p>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <p className="text-gray-400 text-xs mt-0.5">
                Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Resumes',    value: versions.length },
              { label: 'Best Score', value: versions.length > 0 ? `${Math.max(...versions.map(v => v.scores.hybridScore))}%` : '—' },
              { label: 'Avg Score',  value: versions.length > 0 ? `${Math.round(versions.reduce((s,v) => s + v.scores.hybridScore, 0) / versions.length)}%` : '—' },
            ].map((s) => (
              <div key={s.label} className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Edit form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                value={form.fullName}
                onChange={(e) => { setForm({ ...form, fullName: e.target.value }); setError('') }}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                value={form.email}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 bg-gray-50 rounded-lg text-sm text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit" disabled={loading}
              className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Spinner /> : null}
              {loading ? 'Saving…' : saved ? '✅ Saved!' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Danger zone */}
        <div className="bg-white rounded-2xl shadow-md border border-red-100 p-5">
          <h3 className="text-sm font-semibold text-red-700 mb-3">Danger Zone</h3>
          <div className="space-y-2">
            <button
              onClick={handleClearData}
              className="w-full py-2.5 border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-all"
            >
              Clear All Resume Data
            </button>
            <button
              onClick={handleSignOut}
              className="w-full py-2.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-all"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
