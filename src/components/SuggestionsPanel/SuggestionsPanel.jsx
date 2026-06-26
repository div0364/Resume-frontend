import React, { useState } from 'react'

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-50',   border: 'border-blue-200',   badge: 'bg-blue-100 text-blue-700',   icon: 'text-blue-500'   },
  green:  { bg: 'bg-green-50',  border: 'border-green-200',  badge: 'bg-green-100 text-green-700',  icon: 'text-green-500'  },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-700', icon: 'text-purple-500' },
}

const IMPACT_BADGE = {
  high:   'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low:    'bg-gray-100 text-gray-600',
}

export default function SuggestionsPanel({ suggestions = [] }) {
  const [expanded, setExpanded] = useState({})
  const toggle = (i) => setExpanded((p) => ({ ...p, [i]: !p[i] }))

  if (!suggestions.length) return null

  // Group by category
  const grouped = suggestions.reduce((acc, s) => {
    acc[s.category] = acc[s.category] || []
    acc[s.category].push(s)
    return acc
  }, {})

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-800 text-lg">💡 Improvement Suggestions</h3>
        <span className="text-xs text-gray-400">{suggestions.length} suggestions</span>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).map(([category, items]) => {
          const firstColor = items[0]?.color || 'blue'
          const cls = COLOR_MAP[firstColor] || COLOR_MAP.blue

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${cls.badge}`}>{category}</span>
              </div>
              <div className="space-y-2">
                {items.map((item, i) => {
                  const globalIdx = suggestions.indexOf(item)
                  const isOpen = expanded[globalIdx]
                  const c = COLOR_MAP[item.color] || COLOR_MAP.blue

                  return (
                    <div key={i} className={`rounded-xl border ${c.border} overflow-hidden`}>
                      <button
                        onClick={() => toggle(globalIdx)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:opacity-90 transition-opacity ${c.bg}`}
                      >
                        <span className={`text-lg ${c.icon}`}>{item.icon}</span>
                        <span className="flex-1 text-sm font-medium text-gray-800">{item.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${IMPACT_BADGE[item.impact]}`}>
                          {item.impact}
                        </span>
                        <svg
                          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      {isOpen && (
                        <div className={`px-4 py-3 text-sm text-gray-700 leading-relaxed border-t ${c.border} bg-white`}>
                          {item.description}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
