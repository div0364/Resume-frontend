import React, { useState, useEffect, useRef } from 'react'
import FileUpload from '../components/FileUpload/FileUpload'
import ScoreBreakdown from '../components/ScoreBreakdown/ScoreBreakdown'
import SuggestionsPanel from '../components/SuggestionsPanel/SuggestionsPanel'
import { extractTextFromPDF } from '../utils/pdfParser'
import { analyzeResume } from '../utils/resumeAnalyzer'
import { generateFeedback, generateSuggestions } from '../utils/feedbackGenerator'
import { useAuth } from '../context/AuthContext'
import { saveVersion } from '../utils/storage'

const STAGES = [
  { label: 'Parsing resume PDF…',            duration: 900  },
  { label: 'Extracting skills & keywords…',  duration: 1000 },
  { label: 'Running TF-IDF similarity…',     duration: 900  },
  { label: 'Computing semantic match…',      duration: 1000 },
  { label: 'Calculating hybrid score…',      duration: 700  },
  { label: 'Generating AI feedback…',        duration: 1200 },
  { label: 'Finalising results…',            duration: 500  },
]

function AnalyzingScreen({ fileName }) {
  const [stageIdx,  setStageIdx]  = useState(0)
  const [progress,  setProgress]  = useState(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    let stage = 0
    let elapsed = 0
    const total = STAGES.reduce((s, st) => s + st.duration, 0)

    const tick = () => {
      elapsed += 50
      setProgress(Math.min(98, Math.round((elapsed / total) * 100)))

      let cumulative = 0
      for (let i = 0; i < STAGES.length; i++) {
        cumulative += STAGES[i].duration
        if (elapsed < cumulative) { setStageIdx(i); break }
      }
    }

    intervalRef.current = setInterval(tick, 50)
    return () => clearInterval(intervalRef.current)
  }, [])

  const currentStage = STAGES[Math.min(stageIdx, STAGES.length - 1)]

  return (
    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center text-center">
      {/* Animated icon */}
      <div className="relative w-20 h-20 mb-6">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" stroke="#e5e7eb" strokeWidth="6" fill="none" />
          <circle
            cx="40" cy="40" r="34"
            stroke="url(#grad)" strokeWidth="6" fill="none"
            strokeLinecap="round"
            strokeDasharray={`${(progress / 100) * 2 * Math.PI * 34} ${2 * Math.PI * 34}`}
            style={{ transition: 'stroke-dasharray 0.15s linear' }}
          />
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-blue-600">
          {progress}%
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-1">Analyzing your resume</h2>
      <p className="text-sm text-gray-400 mb-6 truncate max-w-xs">{fileName}</p>

      {/* Stage list */}
      <div className="w-full max-w-sm space-y-2 text-left">
        {STAGES.map((s, i) => {
          const done    = i < stageIdx
          const active  = i === stageIdx
          return (
            <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${active ? 'bg-blue-50' : ''}`}>
              <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                {done ? (
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : active ? (
                  <svg className="animate-spin w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <div className="w-3 h-3 rounded-full bg-gray-200" />
                )}
              </div>
              <span className={`text-sm ${done ? 'text-gray-400 line-through' : active ? 'text-blue-700 font-medium' : 'text-gray-400'}`}>
                {s.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-sm mt-6 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

export default function UploadView({ onNavigate }) {
  const { user, isAuthenticated } = useAuth()
  const [file,     setFile]     = useState(null)
  const [jd,       setJd]       = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [step,     setStep]     = useState('input') // 'input' | 'analyzing' | 'results'

  const TOTAL_ANIMATION_MS = STAGES.reduce((s, st) => s + st.duration, 0)

  const handleAnalyze = async () => {
    if (!file) { setError('Please upload a resume file.'); return }
    if (!jd.trim()) { setError('Please paste a job description.'); return }
    setError('')
    setLoading(true)
    setStep('analyzing')

    try {
      // Run actual work + animation in parallel, wait for both
      const workPromise = (async () => {
        let resumeText = ''
        if (file.name.toLowerCase().endsWith('.pdf')) {
          resumeText = await extractTextFromPDF(file)
        } else if (file.name.toLowerCase().endsWith('.txt')) {
          resumeText = await file.text()
        } else {
          resumeText = `Resume file: ${file.name}`
        }
        const result      = analyzeResume(resumeText, jd, file.name)
        const feedback    = generateFeedback(result)
        const suggestions = generateSuggestions(result)
        return { ...result, feedback, suggestions }
      })()

      const animationPromise = new Promise((r) => setTimeout(r, TOTAL_ANIMATION_MS))

      const [fullResult] = await Promise.all([workPromise, animationPromise])

      setAnalysis(fullResult)

      if (isAuthenticated && user) {
        saveVersion(user.id, {
          fileName: file.name,
          fileSize: file.size,
          jdSnippet: jd.slice(0, 150),
          scores: {
            hybridScore: fullResult.hybridScore,
            skillScore:  fullResult.skillScore,
            tfidfScore:  fullResult.tfidfScore,
            bertScore:   fullResult.bertScore,
          },
          sections:      fullResult.sections,
          matchedSkills: fullResult.matchedSkills,
          missingSkills: fullResult.missingSkills,
          feedback:      fullResult.feedback,
          suggestions:   fullResult.suggestions,
        })
      }

      setStep('results')
    } catch (err) {
      console.error(err)
      setError('Failed to analyze the resume. Please try again.')
      setStep('input')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFile(null)
    setJd('')
    setAnalysis(null)
    setStep('input')
    setError('')
  }

  return (
    <main className="flex-1 pt-20 pb-10 px-4">
      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white drop-shadow">Analyze Your Resume</h1>
          <p className="text-white/80 mt-1">Upload your resume and paste a job description to get an instant match score.</p>
        </div>

        {step === 'analyzing' && <AnalyzingScreen fileName={file?.name} />}

        {step === 'input' ? (
          <div className="bg-white rounded-2xl shadow-xl p-6 space-y-6">

            {/* Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">1. Upload Resume</label>
              <FileUpload file={file} onFileChange={setFile} label="Drop your resume here" />
            </div>

            {/* JD */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">2. Paste Job Description</label>
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                rows={8}
                placeholder="Paste the full job description here…"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              />
              <p className="text-xs text-gray-400 mt-1">{jd.length} characters</p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
            )}

            {!isAuthenticated && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
                💡 Sign in to save your results and track progress over time.
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!file || !jd.trim()}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2"
            >
              🚀 Analyze Resume
            </button>
          </div>
        ) : step === 'results' ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Header bar */}
            <div className="bg-white/95 rounded-2xl shadow-md p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">📄 {file?.name}</p>
                <p className="text-xs text-gray-500">{new Date().toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={reset}
                  className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-all"
                >
                  ← New Analysis
                </button>
                {isAuthenticated && (
                  <button
                    onClick={() => onNavigate('versions')}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all"
                  >
                    View History
                  </button>
                )}
              </div>
            </div>

            <ScoreBreakdown analysis={analysis} />
            <SuggestionsPanel suggestions={analysis.suggestions} />
          </div>
        ) : null}
      </div>
    </main>
  )
}
