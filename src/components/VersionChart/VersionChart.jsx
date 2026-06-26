import React from 'react'

const SECTION_LABELS = {
  content:    'Content',
  skills:     'Skills',
  experience: 'Experience',
  formatting: 'Formatting',
}

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899']

function scoreColor(v) {
  if (v >= 80) return '#22c55e'
  if (v >= 60) return '#f59e0b'
  return '#ef4444'
}

function MiniBar({ value, color }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-xs font-medium text-gray-600 w-8 text-right">{value}%</span>
    </div>
  )
}

// Simple SVG bar chart
function BarChart({ versions }) {
  if (versions.length === 0) return null
  const maxScore = 100
  const barW = 40
  const gap = 16
  const chartH = 120
  const totalW = versions.length * (barW + gap)

  return (
    <div className="overflow-x-auto">
      <svg width={Math.max(totalW, 300)} height={chartH + 40} className="block mx-auto">
        {/* Y-axis lines */}
        {[0, 25, 50, 75, 100].map((y) => (
          <g key={y}>
            <line
              x1={0} y1={chartH - (y / maxScore) * chartH}
              x2={totalW} y2={chartH - (y / maxScore) * chartH}
              stroke="#e5e7eb" strokeWidth="1"
            />
            <text x={-2} y={chartH - (y / maxScore) * chartH + 4} textAnchor="end" fontSize="10" fill="#9ca3af">{y}</text>
          </g>
        ))}
        {/* Bars */}
        {versions.map((v, i) => {
          const x = i * (barW + gap) + 10
          const h = (v.scores.hybridScore / maxScore) * chartH
          const y = chartH - h
          const color = COLORS[i % COLORS.length]
          return (
            <g key={v.id}>
              <rect x={x} y={y} width={barW} height={h} rx="4" fill={color} opacity="0.85" />
              <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="600" fill={color}>
                {v.scores.hybridScore}%
              </text>
              <text x={x + barW / 2} y={chartH + 16} textAnchor="middle" fontSize="10" fill="#6b7280">
                {v.fileName.length > 10 ? v.fileName.slice(0, 10) + '…' : v.fileName}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function VersionChart({ versions = [] }) {
  if (versions.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center text-gray-400">
        <p className="text-4xl mb-2">📊</p>
        <p>No versions yet. Upload a resume to see your score history.</p>
      </div>
    )
  }

  const best    = versions.reduce((a, b) => b.scores.hybridScore > a.scores.hybridScore ? b : a)
  const avg     = Math.round(versions.reduce((s, v) => s + v.scores.hybridScore, 0) / versions.length)
  const latest  = versions[versions.length - 1]

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Best Score',    value: `${best.scores.hybridScore}%`,    sub: best.fileName },
          { label: 'Average Score', value: `${avg}%`,                        sub: `across ${versions.length} version${versions.length > 1 ? 's' : ''}` },
          { label: 'Latest Score',  value: `${latest.scores.hybridScore}%`,  sub: latest.fileName },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-blue-600">{s.value}</p>
            <p className="text-xs font-medium text-gray-700 mt-0.5">{s.label}</p>
            <p className="text-xs text-gray-400 truncate mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h4 className="font-semibold text-gray-700 text-sm mb-4">Score History</h4>
        <BarChart versions={versions} />
      </div>

      {/* Section comparison for latest version */}
      {latest.sections && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <h4 className="font-semibold text-gray-700 text-sm mb-4">Latest Version — Section Scores</h4>
          <div className="space-y-3">
            {Object.entries(SECTION_LABELS).map(([key, label]) => {
              const val = Math.round(latest.sections[key] ?? 0)
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>{label}</span>
                  </div>
                  <MiniBar value={val} color={scoreColor(val)} />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
