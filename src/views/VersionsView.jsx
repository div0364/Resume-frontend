import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getVersions, deleteVersion } from '../utils/storage'
import VersionChart from '../components/VersionChart/VersionChart'
import ScoreBreakdown from '../components/ScoreBreakdown/ScoreBreakdown'
import SuggestionsPanel from '../components/SuggestionsPanel/SuggestionsPanel'

function scoreColor(v) {
  if (v >= 80) return 'text-green-600'
  if (v >= 60) return 'text-yellow-600'
  return 'text-red-500'
}

function scoreBadge(v) {
  if (v >= 80) return 'bg-green-100 text-green-700 border-green-200'
  if (v >= 60) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  return 'bg-red-100 text-red-700 border-red-200'
}

export default function VersionsView({ onNavigate }) {
  const { user, isAuthenticated } = useAuth()
  const [versions,  setVersions]  = useState([])
  const [selected,  setSelected]  = useState(null)
  const [tab,       setTab]       = useState('overview') // 'overview' | 'details'

  useEffect(() => {
    if (user) {
      const v = getVersions(user.id)
      setVersions(v)
      if (v.length > 0) setSelected(v[v.length - 1].id)
    }
  }, [user])

  const handleDelete = (id) => {
    if (!confirm('Delete this resume version?')) return
    deleteVersion(user.id, id)
    const updated = getVersions(user.id)
    setVersions(updated)
    if (selected === id) setSelected(updated.length > 0 ? updated[updated.length - 1].id : null)
  }

  const selectedVersion = versions.find((v) => v.id === selected)

  if (!isAuthenticated) {
    return (
      <main className="flex-1 pt-20 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <p className="text-4xl mb-3">🔒</p>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Sign in required</h2>
          <p className="text-gray-500 text-sm mb-4">Sign in to view and manage your resume versions.</p>
          <button
            onClick={() => onNavigate('auth')}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all"
          >
            Sign In
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 pt-20 pb-10 px-4">
      <div className="max-w-6xl mx-auto">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white drop-shadow">My Resumes</h1>
            <p className="text-white/80 mt-1">{versions.length} version{versions.length !== 1 ? 's' : ''} saved</p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="px-4 py-2.5 bg-white text-blue-600 font-semibold text-sm rounded-xl shadow hover:bg-blue-50 transition-all"
          >
            + Upload New
          </button>
        </div>

        {versions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <p className="text-5xl mb-4">📁</p>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No resumes yet</h2>
            <p className="text-gray-500 mb-6">Upload your first resume to start tracking your progress.</p>
            <button
              onClick={() => onNavigate('upload')}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
            >
              Upload Resume
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Left: version list */}
            <div className="lg:col-span-1 space-y-3">
              {[...versions].reverse().map((v, i) => (
                <div
                  key={v.id}
                  onClick={() => { setSelected(v.id); setTab('overview') }}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    selected === v.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 text-sm truncate">{v.fileName}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(v.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-sm font-bold px-2 py-0.5 rounded-full border ${scoreBadge(v.scores.hybridScore)}`}>
                        {v.scores.hybridScore}%
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(v.id) }}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        title="Delete"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {v.jdSnippet && (
                    <p className="text-xs text-gray-400 mt-2 line-clamp-2">{v.jdSnippet}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Right: details */}
            <div className="lg:col-span-2">
              {selectedVersion ? (
                <div className="space-y-4">
                  {/* Tabs */}
                  <div className="bg-white rounded-xl border border-gray-200 p-1 flex gap-1 shadow-sm">
                    {['overview','details','suggestions'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
                          tab === t ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {t === 'overview' ? '📊 Overview' : t === 'details' ? '🔍 Details' : '💡 Tips'}
                      </button>
                    ))}
                  </div>

                  {tab === 'overview' && (
                    <VersionChart versions={versions} />
                  )}

                  {tab === 'details' && (
                    <ScoreBreakdown analysis={{
                      hybridScore: selectedVersion.scores.hybridScore,
                      skillScore:  selectedVersion.scores.skillScore,
                      tfidfScore:  selectedVersion.scores.tfidfScore,
                      bertScore:   selectedVersion.scores.bertScore,
                      sections:    selectedVersion.sections || {},
                      matchedSkills: selectedVersion.matchedSkills || [],
                      missingSkills: selectedVersion.missingSkills || [],
                      resumeSkills:  selectedVersion.matchedSkills || [],
                      jdSkills:      [...(selectedVersion.matchedSkills || []), ...(selectedVersion.missingSkills || [])],
                      feedback:      selectedVersion.feedback || [],
                    }} />
                  )}

                  {tab === 'suggestions' && (
                    <SuggestionsPanel suggestions={selectedVersion.suggestions || []} />
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400">
                  Select a version to view details
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
