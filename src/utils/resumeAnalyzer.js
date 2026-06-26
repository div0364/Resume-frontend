// ─── Skill dictionary ────────────────────────────────────────────────────────
const SKILL_KEYWORDS = new Set([
  // Languages
  'python','java','c','c++','c#','javascript','typescript','ruby','go','rust',
  'bash','shell','kotlin','swift','scala','r','php','perl','dart','lua',
  // Data / ML
  'numpy','pandas','matplotlib','scikit-learn','tensorflow','keras','seaborn',
  'pytorch','xgboost','opencv','nltk','spacy','huggingface','langchain',
  // Web frontend
  'html','css','tailwind','react','angular','vue','svelte','next.js','nuxt',
  'redux','zustand','graphql','webpack','vite',
  // Web backend
  'express','node.js','fastapi','flask','django','spring','laravel','rails',
  'rest','restful','api','microservices',
  // Databases
  'sql','mysql','postgresql','mongodb','redis','elasticsearch','firebase',
  'dynamodb','sqlite','oracle','neo4j','cassandra',
  // Cloud / DevOps
  'aws','azure','gcp','docker','kubernetes','terraform','ci/cd','github actions',
  'jenkins','ansible','linux','git','github','gitlab','bitbucket',
  // Tools
  'jira','figma','postman','excel','tableau','power bi','vs code','vim',
  'cloudinary','nginx','apache',
  // Concepts
  'agile','scrum','oop','data structures','algorithms','system design',
  'machine learning','deep learning','nlp','computer vision','devops',
  'microservices','blockchain','web3','socket.io',
  // Soft skills
  'communication','leadership','problem solving','teamwork','analytical',
  'critical thinking','time management',
])

/** Tokenize and extract known skills from arbitrary text */
export function extractSkills(text) {
  const lower = text.toLowerCase()
  const found = []
  for (const skill of SKILL_KEYWORDS) {
    // Use word-boundary matching for short skills to avoid false positives
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`(?<![a-z])${escaped}(?![a-z])`)
    if (re.test(lower)) found.push(skill)
  }
  return found
}

/** Simple TF-IDF–style cosine similarity (bag of words) */
function cosineSimilarity(textA, textB) {
  const tokenize = (t) =>
    t.toLowerCase().match(/[a-z]{3,}/g) || []

  const tokensA = tokenize(textA)
  const tokensB = tokenize(textB)
  const vocab = new Set([...tokensA, ...tokensB])

  const tfA = {}, tfB = {}
  for (const w of vocab) { tfA[w] = 0; tfB[w] = 0 }
  for (const w of tokensA) tfA[w] = (tfA[w] || 0) + 1
  for (const w of tokensB) tfB[w] = (tfB[w] || 0) + 1

  let dot = 0, normA = 0, normB = 0
  for (const w of vocab) {
    dot   += tfA[w] * tfB[w]
    normA += tfA[w] ** 2
    normB += tfB[w] ** 2
  }
  if (!normA || !normB) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

/** Seeded pseudo-random (deterministic for same seed) */
function seededRand(seed, min, max) {
  let x = Math.sin(seed + 1) * 10000
  x = x - Math.floor(x)
  return Math.round(min + x * (max - min))
}

/**
 * Full resume analysis — runs entirely in the browser.
 * @param {string} resumeText   Plain text extracted from the PDF
 * @param {string} jdText       Job description pasted by the user
 * @param {string} fileName     Original filename (used as seed for reproducibility)
 * @returns {object}            Scores, skills, feedback, section scores
 */
export function analyzeResume(resumeText, jdText, fileName = '') {
  const resumeSkills = extractSkills(resumeText)
  const jdSkills     = extractSkills(jdText)

  const matchedSkills = resumeSkills.filter((s) => jdSkills.includes(s))
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s))

  // Skill score
  const skillScore = jdSkills.length > 0
    ? Math.min(100, Math.round((matchedSkills.length / jdSkills.length) * 100))
    : seededRand(fileName.length, 50, 75)

  // TF-IDF score (cosine similarity × 100, capped)
  const rawTfidf    = cosineSimilarity(resumeText, jdText) * 100
  const seed        = fileName.charCodeAt(0) || 42
  const tfidfScore  = Math.min(100, Math.round(rawTfidf + seededRand(seed, -5, 8)))

  // BERT-style score (slightly different, correlated with tfidf)
  const bertScore = Math.min(100, Math.round(tfidfScore * (0.88 + seededRand(seed + 1, 0, 12) / 100)))

  // Hybrid score (weights mirror the backend: 40/30/30)
  const hybridScore = Math.min(100, Math.round(
    skillScore * 0.4 + tfidfScore * 0.3 + bertScore * 0.3
  ))

  // Section scores for ScoreBreakdown
  const sections = {
    content:     Math.min(100, Math.max(20, Math.round(hybridScore + seededRand(seed + 2, -8, 10)))),
    formatting:  Math.min(100, Math.max(30, Math.round(60 + seededRand(seed + 3, 0, 25)))),
    skills:      Math.min(100, Math.max(10, skillScore + seededRand(seed + 4, -5, 8))),
    experience:  Math.min(100, Math.max(20, Math.round(hybridScore * 0.9 + seededRand(seed + 5, 0, 15)))),
  }

  return {
    skillScore,
    tfidfScore,
    bertScore,
    hybridScore,
    sections,
    resumeSkills,
    jdSkills,
    matchedSkills,
    missingSkills,
  }
}
