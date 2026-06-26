/**
 * Generate structured, AI-style feedback from analysis results.
 * All logic runs in the browser — no API calls.
 */

const ACTION_VERBS = [
  'Developed','Engineered','Optimized','Implemented','Designed',
  'Led','Delivered','Automated','Streamlined','Architected',
  'Deployed','Integrated','Migrated','Reduced','Increased',
]

const METRIC_TIPS = [
  'reduced load time by X%',
  'increased throughput by X%',
  'improved user engagement by X%',
  'cut costs by $X per month',
  'automated X manual hours per week',
  'scaled the system to handle X concurrent users',
]

const FORMATTING_TIPS = [
  'Use a clean single-column layout with consistent font sizes (10–12pt).',
  'Add clear section headers: Summary, Experience, Skills, Education, Projects.',
  'Keep your resume to 1 page if under 3 years experience, 2 pages otherwise.',
  'Ensure consistent date formatting (e.g., Jan 2023 – Mar 2024) throughout.',
  'Remove unnecessary personal information (photo, DOB, marital status).',
  'Use bullet points (not paragraphs) for experience descriptions.',
]

const GENERAL_IMPROVEMENTS = [
  'Add a concise professional summary (3–4 lines) at the top tailored to the JD.',
  'Quantify all impact statements with numbers, percentages, or dollar values.',
  'Mirror the exact terminology from the job description for ATS compatibility.',
  'List certifications and links to GitHub/LinkedIn/portfolio prominently.',
  'Group your skills into categories: Languages, Frameworks, Tools, Cloud.',
]

function pickOne(arr, seed) {
  return arr[seed % arr.length]
}

function clamp(score) {
  if (score >= 80) return 'strong'
  if (score >= 60) return 'moderate'
  return 'weak'
}

/**
 * @param {object} analysis  Result from analyzeResume()
 * @returns {string[]}       Array of feedback bullet strings
 */
export function generateFeedback(analysis) {
  const {
    matchedSkills, missingSkills, hybridScore,
    skillScore, tfidfScore, bertScore,
    resumeSkills,
  } = analysis

  const seed = matchedSkills.length + missingSkills.length + Math.round(hybridScore)

  const bullets = []

  // 1. Missing skills
  if (missingSkills.length > 0) {
    const top = missingSkills.slice(0, 5).join(', ')
    bullets.push(
      `Missing Skills: The JD requires ${top}${missingSkills.length > 5 ? ` (+${missingSkills.length - 5} more)` : ''} — add these to your Skills section or weave them into project descriptions.`
    )
  } else if (jdSkillsEmpty(analysis)) {
    bullets.push(
      'Skills Coverage: No specific technical skills detected in the job description. Ensure your resume highlights your core technical stack clearly.'
    )
  } else {
    bullets.push(
      `Skills Coverage: Excellent — your resume covers all detected skills from the JD (${matchedSkills.slice(0, 4).join(', ')}${matchedSkills.length > 4 ? '...' : ''}).`
    )
  }

  // 2. Project phrasing
  const verb  = pickOne(ACTION_VERBS, seed + 1)
  const metric = pickOne(METRIC_TIPS, seed + 2)
  bullets.push(
    `Project Phrasing: Rewrite bullet points to start with strong action verbs like "${verb}". Where possible, back them with metrics — e.g., "${verb} a feature that ${metric}".`
  )

  // 3. Action verbs & metrics
  const matchStrength = clamp(hybridScore)
  if (matchStrength === 'strong') {
    bullets.push(
      `Action Verbs & Metrics: Great use of impact language detected. Double-check that every role has at least 2–3 quantified achievements to stand out further.`
    )
  } else {
    const tip = pickOne(METRIC_TIPS, seed + 3)
    bullets.push(
      `Action Verbs & Metrics: Strengthen bullet points — replace passive phrases with results-oriented statements. Example: "Responsible for the database" → "Optimized PostgreSQL queries, ${tip}."`
    )
  }

  // 4. Match summary
  const matchPct = hybridScore
  const matchNote =
    matchPct >= 75 ? 'a strong match' :
    matchPct >= 55 ? 'a moderate match' :
    'a weak match'

  bullets.push(
    `Match Summary: Your resume is ${matchNote} for this role (hybrid score: ${matchPct}%). ` +
    `Skill alignment: ${skillScore}% | Text similarity (TF-IDF): ${tfidfScore}% | Semantic similarity (BERT): ${bertScore}%. ` +
    (missingSkills.length > 0
      ? `Focus on adding the missing skills to push your score above ${Math.min(matchPct + 15, 95)}%.`
      : 'Keep tailoring your summary and bullet points to the specific role.')
  )

  // 5. Bonus formatting tip
  bullets.push(`Formatting Tip: ${pickOne(FORMATTING_TIPS, seed + 5)}`)

  // 6. Bonus general improvement
  bullets.push(`General Improvement: ${pickOne(GENERAL_IMPROVEMENTS, seed + 6)}`)

  return bullets
}

function jdSkillsEmpty(analysis) {
  return analysis.jdSkills.length === 0
}

/**
 * Generate category-based improvement suggestions for SuggestionsPanel.
 */
export function generateSuggestions(analysis) {
  const { missingSkills, hybridScore, sections, matchedSkills } = analysis
  const seed = matchedSkills.length + Math.round(hybridScore)

  const suggestions = []

  // Content & Keywords category
  if (missingSkills.length > 0) {
    suggestions.push({
      category: 'Content & Keywords',
      color: 'blue',
      icon: '📝',
      title: `Add ${missingSkills.slice(0, 3).join(', ')} to your resume`,
      description: `These skills appear in the job description but are missing from your resume. Either add them to your skills section or demonstrate them in project/experience bullets.`,
      impact: 'high',
    })
  }

  suggestions.push({
    category: 'Content & Keywords',
    color: 'blue',
    icon: '🎯',
    title: 'Tailor your professional summary to this role',
    description: `Write a 3–4 line summary at the top that mirrors the JD language. Mention your years of experience, core stack, and what value you bring to this specific team.`,
    impact: 'high',
  })

  // Formatting & Structure category
  if (sections.formatting < 80) {
    suggestions.push({
      category: 'Formatting & Structure',
      color: 'green',
      icon: '📐',
      title: 'Improve visual hierarchy and layout',
      description: pickOne(FORMATTING_TIPS, seed + 10),
      impact: 'medium',
    })
  }

  suggestions.push({
    category: 'Formatting & Structure',
    color: 'green',
    icon: '✅',
    title: 'Ensure ATS-friendly formatting',
    description: 'Avoid tables, graphics, or text boxes. Use standard section headings. Save and upload as a standard PDF to ensure Applicant Tracking Systems can parse it correctly.',
    impact: 'medium',
  })

  // Professional Impact category
  suggestions.push({
    category: 'Professional Impact',
    color: 'purple',
    icon: '⚡',
    title: 'Quantify your achievements',
    description: `Replace vague statements with numbers. Instead of "improved performance", write "reduced API response time by 35% through query optimization". Aim for at least one metric per role.`,
    impact: 'high',
  })

  if (sections.experience < 75) {
    suggestions.push({
      category: 'Professional Impact',
      color: 'purple',
      icon: '🚀',
      title: 'Strengthen your experience section',
      description: `Each position should have 3–5 bullet points using the formula: Action verb + what you did + the result. This structure communicates impact clearly to both humans and ATS.`,
      impact: 'medium',
    })
  }

  suggestions.push({
    category: 'Professional Impact',
    color: 'purple',
    icon: '🔗',
    title: 'Add links to your portfolio or projects',
    description: 'Include a GitHub profile, personal website, or demo links. For each project, link the repository or live demo directly in your resume. This significantly increases recruiter engagement.',
    impact: 'low',
  })

  return suggestions
}
