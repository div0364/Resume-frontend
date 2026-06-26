import React from 'react'

const SECTIONS = [
  { key: 'content',    label: 'Content Quality', icon: '📝' },
  { key: 'skills',     label: 'Skills Match',    icon: '⚡' },
  { key: 'experience', label: 'Experience',       icon: '💼' },
  { key: 'formatting', label: 'Formatting',       icon: '📐' },
]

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

function scoreLabel(v) {
  if (v >= 80) return 'Excellent'
  if (v >= 65) return 'Good'
  if (v >= 50) return 'Fair'
  return 'Needs Work'
}

function CircleScore({ value }) {
  const r = 42
  const circ = 2 * Math.PI * r
  const dash = (value / 100) * circ
  const color = value >= 80 ? '#22c55e' : value >= 60 ? '#f59e0b' : '#ef4444'

  return (
    <svg width="110" height="110" viewBox="0 0 110 110" className="transform -rotate-90">
      <circle cx="55" cy="55" r={r} stroke="#e5e7eb" strokeWidth="10" fill="none" />
      <circle
        cx="55" cy="55" r={r}
        stroke={color} strokeWidth="10" fill="none"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.8s ease' }}
      />
    </svg>
  )
}

export default function ScoreBreakdown({ analysis }) {
  const {
    hybridScore, skillScore, tfidfScore, bertScore,
    sections, matchedSkills, missingSkills, resumeSkills, jdSkills,
    feedback,
  } = analysis

  return (
    <div className="space-y-6 animate-fadeIn">

      {/* Overall score */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 text-lg mb-4">Overall Match Score</h3>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative flex-shrink-0">
            <CircleScore value={hybridScore} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold ${scoreColor(hybridScore)}`}>{hybridScore}%</span>
              <span className="text-xs text-gray-500">{scoreLabel(hybridScore)}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 flex-1 w-full">
            {[
              { label: 'Skill Match',     value: skillScore,  info: 'Keyword skill overlap' },
              { label: 'Text Similarity', value: tfidfScore,  info: 'TF-IDF cosine score' },
              { label: 'Semantic Match',  value: bertScore,   info: 'Contextual alignment' },
            ].map((item) => (
              <div key={item.label} className="text-center p-3 bg-gray-50 rounded-xl">
                <p className={`text-2xl font-bold ${scoreColor(item.value)}`}>{item.value}%</p>
                <p className="text-xs font-medium text-gray-700 mt-0.5">{item.label}</p>
                <p className="text-xs text-gray-400">{item.info}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section breakdown */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 text-lg mb-4">Section Breakdown</h3>
        <div className="space-y-4">
          {SECTIONS.map(({ key, label, icon }) => {
            const val = Math.round(sections[key] ?? 0)
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700">{icon} {label}</span>
                  <span className={`text-sm font-bold ${scoreColor(val)}`}>{val}%</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${barColor(val)}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Skills breakdown */}
      <div className="grid sm:grid-cols-2 gap-4">
        <SkillCard
          title="Matched Skills"
          skills={matchedSkills}
          color="green"
          emptyMsg="No common skills detected. Ensure your skills section mentions terms from the JD."
        />
        <SkillCard
          title="Missing Skills"
          skills={missingSkills}
          color="red"
          emptyMsg={jdSkills.length === 0 ? 'No JD skills detected — paste a more detailed job description.' : 'Great! Your resume covers all detected JD skills.'}
        />
      </div>

      {/* AI Feedback */}
      {feedback && feedback.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 text-lg mb-4">
            🤖 AI-Style Feedback
          </h3>
          <ul className="space-y-3">
            {feedback.map((line, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-700 leading-relaxed">
                <span className="text-blue-500 mt-0.5 flex-shrink-0">•</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function SkillCard({ title, skills, color, emptyMsg }) {
  const cls = {
    green: { bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-800', title: 'text-green-700' },
    red:   { bg: 'bg-red-50',   border: 'border-red-200',   badge: 'bg-red-100   text-red-800',   title: 'text-red-700'   },
  }[color]

  return (
    <div className={`rounded-2xl border p-5 ${cls.bg} ${cls.border}`}>
      <h4 className={`font-semibold mb-3 text-sm ${cls.title}`}>
        {color === 'green' ? '✅' : '❌'} {title} ({skills.length})
      </h4>
      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((s) => (
            <span key={s} className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls.badge}`}>{s}</span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">{emptyMsg}</p>
      )}
    </div>
  )
}
