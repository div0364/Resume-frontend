import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar    from './components/Navbar'
import Footer    from './components/Footer'
import AuthView     from './views/AuthView'
import UploadView   from './views/UploadView'
import CompareView  from './views/CompareView'
import VersionsView from './views/VersionsView'
import ProfileView  from './views/ProfileView'

const FEATURES = [
  { icon: '🎯', title: 'Skill Matching',      desc: 'Automatically extract and match skills from your resume against the job description.' },
  { icon: '📊', title: 'Multi-Score Analysis', desc: 'Get TF-IDF, semantic, and hybrid match scores — similar to enterprise ATS systems.' },
  { icon: '💡', title: 'Smart Suggestions',    desc: 'Receive actionable, prioritized tips to improve your resume for each specific role.' },
  { icon: '📁', title: 'Version Tracking',     desc: 'Save unlimited resume versions and track your score improvement over time.' },
  { icon: '🔒', title: 'Privacy First',         desc: 'Everything runs in your browser. No data is sent to any server.' },
  { icon: '⚡', title: 'Instant Results',       desc: 'PDF parsed and analyzed in seconds, right inside your browser.' },
]

function HomeView({ onNavigate }) {
  return (
    <main className="flex-1 pt-20 pb-10 px-4">
      {/* Hero */}
      <section className="max-w-4xl mx-auto text-center py-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium mb-6 border border-white/30">
          ✨ 100% Client-Side · No Backend Required
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
          Land Your Dream Job<br />
          <span className="text-yellow-300">with a Better Resume</span>
        </h1>
        <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed">
          Upload your resume and paste a job description. Get instant skill matching, ATS scores, and actionable feedback — all in your browser.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => onNavigate('upload')}
            className="px-8 py-4 bg-white text-blue-700 font-bold rounded-xl text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
          >
            🚀 Analyze My Resume
          </button>
          <button
            onClick={() => onNavigate('auth')}
            className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl text-lg border border-white/40 hover:bg-white/30 transition-all duration-200"
          >
            Create Free Account
          </button>
        </div>
        <p className="text-white/50 text-sm mt-4">No sign-up required to analyze · Sign up to save your results</p>
      </section>

      {/* Features grid */}
      <section className="max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-white text-center mb-8 drop-shadow">Everything you need to optimize your resume</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-white/50 hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <section className="max-w-3xl mx-auto mt-12">
        <div className="bg-white/95 rounded-2xl p-8 shadow-xl text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Ready to optimize?</h2>
          <p className="text-gray-500 mb-6">Upload your PDF resume and a job description — get results in under 10 seconds.</p>
          <button
            onClick={() => onNavigate('upload')}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Get Started — It's Free
          </button>
        </div>
      </section>
    </main>
  )
}

function AppContent() {
  const [view, setView] = useState('home')
  const { loading }     = useAuth()

  const navigate = (v) => setView(v)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 flex items-center justify-center">
        <svg className="animate-spin h-10 w-10 text-white" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  const renderView = () => {
    switch (view) {
      case 'auth':     return <AuthView     onAuthSuccess={() => navigate('home')} />
      case 'upload':   return <UploadView   onNavigate={navigate} />
      case 'compare':  return <CompareView  onNavigate={navigate} />
      case 'versions': return <VersionsView onNavigate={navigate} />
      case 'profile':  return <ProfileView  onNavigate={navigate} />
      default:         return <HomeView     onNavigate={navigate} />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 flex flex-col">
      <Navbar onNavigate={navigate} currentView={view} />
      {renderView()}
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
