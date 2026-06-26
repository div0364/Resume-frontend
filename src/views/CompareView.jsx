import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getVersions } from '../utils/storage'

const SECTIONS = ['content','skills','experience','formatting']
const SECTION_LABELS = { content: 'Content', skills: 'Skills Match', experience: 'Experience', formatting: 'Formatting' }

function scoreColor(v) {
  if (v >= 80) return 'text-green-600'
  if (v >= 60) return 'text-yellow-600'
  return 'text-red-500'
}

function barColor(v) {
  if (v >= 80) return 'bg-green-500'
  if (v >= 60) return 'bg-yellow-400'
  return 'bg-red-400'
}

function CompareBar({ labelA, valueA, labelB, valueB }) {
  return (
    <div className="space-y-1">
      {/* A */}
      <div className="flex items-center gap-2">
        <div className="w-32 text-right text-xs text-gray-500 truncate">{labelA}</div>
        <div className="flex-1 flex items-center gap-1">
          <div className="h-3 flex-1 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${barColor(valueA)}`} style={{ width: `${valueA}%` }} />
          </div>
          <span className={`text-xs font-bold w-8 ${scoreColor(valueA)}`}>{valueA}%</span>
        </div>
      </div>
      {/* B */}
      <div className="flex items-center gap-2">
        <div className="w-32 text-right text-xs text-gray-500 truncate">{labelB}</div>
        <div className="flex-1 flex items-center gap-1">
          <div className="h-3 flex-1 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${barColor(valueB)}`} style={{ width: `${valueB}%` }} />
          </div>
          <span className={`text-xs font-bold w-8 ${scoreColor(valueB)}`}>{valueB}%</span>
        </div>
      </div>
    </div>
  )
}

export default function CompareView({ onNavigate }) {
  const { user, isAuthenticated } = useAuth()
  const [versions, setVersions] = useState([])
  const [idA, setIdA] = useState('')
  const [idB, setIdB] = useState('')

  useEffect(() => {
    if (user) {
      const v = getVersions(user.id)
      setVersions(v)
      if (v.length >= 2) { setIdA(v[v.length - 2].id); setIdB(v[v.length - 1].id) }
      else if (v.length === 1) { setIdA(v[0].id) }
    }
  }, [user])

  if (!isAuthenticated) {
    return (
      <main className="flex-1 pt-20 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <p className="text-4xl mb-3">🔒</p>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Sign in required</h2>
          <p className="text-gray-500 text-sm mb-4">Sign in to compare your resume versions.</p>
          <button onClick={() => onNavigate('auth')} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all">
            Sign In
          </button>
        </div>
      </main>
    )
  }

  const vA = versions.find((v) => v.id === idA)
  const vB = versions.find((v) => v.id === idB)
  const canCompare = vA && vB && idA !== idB

  const winner = (a, b) => {
    if (a > b) return 'A'
    if (b > a) return 'B'
    return 'tie'
  }

  return (
    <main className="flex-1 pt-20 pb-10 px-4">
      <div className="max-w-5xl mx-auto">

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white drop-shadow">Compare Versions</h1>
          <p className="text-white/80 mt-1">Select two resume versions to see how they stack up.</p>
        </div>

        {versions.length < 2 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <p className="text-5xl mb-4">📊</p>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Need at least 2 versions</h2>
            <p className="text-gray-500 mb-6">Upload more resumes to compare them side-by-side.</p>
            <button onClick={() => onNavigate('upload')} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
              Upload Resume
            </button>
          </div>
        ) : (
          <div className="space-y-6">

            {/* Selectors */}
            <div className="bg-white rounded-2xl shadow-md p-5 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Version A</label>
                <select
                  value={idA}
                  onChange={(e) => setIdA(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select version</option>
                  {versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fileName} — {v.scores.hybridScore}%
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Version B</label>
                <select
                  value={idB}
                  onChange={(e) => setIdB(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select version</option>
                  {versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fileName} — {v.scores.hybridScore}%
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {canCompare ? (
              <>
                {/* Overall score cards */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {[{v: vA, label: 'A'}, {v: vB, label: 'B'}].map(({ v, label }) => (
                    <div key={label} className={`bg-white rounded-2xl shadow-md border-2 p-6 text-center ${
                      winner(vA.scores.hybridScore, vB.scores.hybridScore) === label
                        ? 'border-green-400'
                        : 'border-gray-200'
                    }`}>
                      {winner(vA.scores.hybridScore, vB.scores.hybridScore) === label && (
                        <p className="text-xs font-semibold text-green-600 mb-1">🏆 Higher Score</p>
                      )}
                      <p className="text-xs font-semibold text-gray-500 mb-1">Version {label}</p>
                      <p className="text-lg font-semibold text-gray-700 truncate">{v.fileName}</p>
                      <p className={`text-4xl font-bold mt-2 ${scoreColor(v.scores.hybridScore)}`}>
                        {v.scores.hybridScore}%
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(v.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Section comparison */}
                <div className="bg-white rounded-2xl shadow-md p-6">
                  <h3 className="font-semibold text-gray-800 mb-5">Section Comparison</h3>
                  <div className="space-y-5">
                    {SECTIONS.map((key) => {
                      const valA = Math.round(vA.sections?.[key] ?? vA.scores.hybridScore)
                      const valB = Math.round(vB.sections?.[key] ?? vB.scores.hybridScore)
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">{SECTION_LABELS[key]}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              winner(valA, valB) === 'A' ? 'bg-blue-100 text-blue-700' :
                              winner(valA, valB) === 'B' ? 'bg-green-100 text-green-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {winner(valA, valB) === 'tie' ? 'Tie' : `Version ${winner(valA, valB)} wins`}
                            </span>
                          </div>
                          <CompareBar
                            labelA={`A: ${vA.fileName.slice(0, 14)}`}
                            valueA={valA}
                            labelB={`B: ${vB.fileName.slice(0, 14)}`}
                            valueB={valB}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Skills diff */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {[{v: vA, label: 'A', color: 'blue'}, {v: vB, label: 'B', color: 'green'}].map(({ v, label, color }) => {
                    const cls = color === 'blue'
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-green-50 border-green-200 text-green-700'
                    const badge = color === 'blue' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                    return (
                      <div key={label} className={`rounded-2xl border p-5 ${cls.split(' ').slice(0,2).join(' ')}`}>
                        <h4 className={`text-sm font-semibold mb-3 ${cls.split(' ')[2]}`}>Version {label} — Matched Skills ({v.matchedSkills?.length ?? 0})</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {(v.matchedSkills || []).slice(0, 12).map((s) => (
                            <span key={s} className={`px-2 py-0.5 rounded-full text-xs font-medium ${badge}`}>{s}</span>
                          ))}
                          {!v.matchedSkills?.length && <p className="text-xs text-gray-400">No skills data</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-md p-10 text-center text-gray-400">
                <p className="text-3xl mb-2">↕️</p>
                <p>Select two different versions above to compare them.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
