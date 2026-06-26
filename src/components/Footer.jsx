import React from 'react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-semibold text-lg">
            <span className="text-2xl">📄</span>
            <span>ResumeAI</span>
          </div>
          <p className="text-sm text-center">
            Analyze resumes, match skills, and land your dream job — all in your browser.
          </p>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} ResumeAI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
