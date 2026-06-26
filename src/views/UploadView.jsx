import React, { useState } from 'react'
import FileUpload from '../components/FileUpload/FileUpload'
import ScoreBreakdown from '../components/ScoreBreakdown/ScoreBreakdown'
import SuggestionsPanel from '../components/SuggestionsPanel/SuggestionsPanel'
import { extractTextFromPDF } from '../utils/pdfParser'
import { analyzeResume } from '../utils/resumeAnalyzer'
import { generateFeedback, generateSuggestions } from '../utils/feedbackGenerator'
import { useAuth } from '../context/AuthContext'
import { saveVersion } from '../utils/storage'

export default function UploadView({ onNavigate }) {
  const { user, isAuthenticated } = useAuth()
  const [file,     setFile]     = useState(null)
  const [jd,       setJd]       = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [step,     setStep]     = useState('input') // 'input' | 'results'

  const handleAnalyze = async () => {
    if (!file) { setError('Please upload a resume file.'); return }
    if (!jd.trim()) { setError('Please paste a job description.'); return }
    setError('')
    setLoading(true)

    try {
      let resumeText = ''

      if (file.name.toLowerCase().endsWith('.pdf')) {
        resumeText = await extractTextFromPDF(file)
      } else if (file.name.toLowerCase().endsWith('.txt')) {
        resumeText = await file.text()
      } else {
        // For .doc/.docx we can't parse in browser without extra libs;
        // fall back to filename-based seed analysis
        resumeText = `Resume file: ${file.name}`
      }

      const result      = analyzeResume(resumeText, jd, file.name)
      const feedback    = generateFeedback(result)
      const suggestions = generateSuggestions(result)

      const fullResult = { ...result, feedback, suggestions }
      setAnalysis(fullResult)
      setStep('results')

      // Save version to localStorage if authenticated
      if (isAuthenticated && user) {
        saveVersion(user.id, {
          fileName: file.name,
          fileSize: file.size,
          jdSnippet: jd.slice(0, 150),
          scores: {
            hybridScore: result.hybridScore,
            skillScore:  result.skillScore,
            tfidfScore:  result.tfidfScore,
            bertScore:   result.bertScore,
          },
          sections:      result.sections,
          matchedSkills: result.matchedSkills,
          missingSkills: result.missingSkills,
          feedback,
          suggestions,
        })
      }
    } catch (err) {
      console.error(err)
      setError('Failed to analyze the resume. Please try again.')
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
              disabled={loading || !file || !jd.trim()}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing…
                </>
              ) : (
                '🚀 Analyze Resume'
              )}
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </main>
  )
}
