import React, { useState } from 'react'
import LoginForm from '../components/Auth/LoginForm'
import SignupForm from '../components/Auth/SignupForm'

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState('login')

  return (
    <main className="flex-1 pt-20 pb-10 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          {mode === 'login' ? (
            <LoginForm onSwitch={() => setMode('signup')} onSuccess={onAuthSuccess} />
          ) : (
            <SignupForm onSwitch={() => setMode('login')} onSuccess={onAuthSuccess} />
          )}
        </div>

        <p className="text-center text-xs text-white/70 mt-4">
          Your data is stored locally in your browser. No backend required.
        </p>
      </div>
    </main>
  )
}
