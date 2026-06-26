"""
rag.py — Retrieval-Augmented Generation for resume feedback.

How it works:
  1. RESUME_KNOWLEDGE_BASE holds curated resume best-practice tips.
  2. On first use, ResumeRAG embeds every tip with the same
     all-MiniLM-L6-v2 model already used in calculation.py.
  3. build_context() encodes a query (JD + missing skills + score level),
     computes cosine similarities, and returns the top-k most relevant tips.
  4. Those tips are injected into the Gemini prompt in ai_feedback.py so
     the model's output is grounded in concrete, specific guidance rather
     than relying solely on its pre-training knowledge.
"""

from typing import List, Optional
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

RESUME_KNOWLEDGE_BASE: List[str] = [
    # --- ATS compatibility ---
    "Use standard section headings like Experience, Education, and Skills so ATS parsers can locate them.",
    "Weave keywords from the job description naturally into bullet points and your summary.",
    "Avoid tables, multi-column layouts, graphics, and text boxes — ATS engines often skip them.",
    "Spell out acronyms at least once: Natural Language Processing (NLP).",

    # --- Action verbs ---
    "Open each bullet point with a strong action verb: Developed, Implemented, Optimized, Led, Built, Designed.",
    "Use past tense for previous roles and present tense for your current role.",
    "Replace weak openers like 'helped', 'assisted', or 'worked on' with 'collaborated', 'contributed', or 'engineered'.",

    # --- Quantification ---
    "Quantify every achievement: 'Reduced API latency by 40%', 'Onboarded 12 enterprise clients'.",
    "Use concrete metrics — percentages, dollar amounts, user counts, time saved — to demonstrate impact.",
    "Replace vague claims with outcomes: 'Improved performance' → 'Cut page load time from 4 s to 1.8 s'.",

    # --- Skills section ---
    "Add a dedicated Skills section so ATS can parse your capabilities without reading full bullets.",
    "Group skills by category: Languages, Frameworks, Databases, Cloud & DevOps.",
    "Only list skills you can defend in a technical interview.",

    # --- Experience bullets ---
    "Apply the STAR pattern (Situation, Task, Action, Result) to every bullet point.",
    "Include 3–5 bullets per role that highlight impact, not just responsibilities.",
    "Mirror the exact phrasing of the job description in your bullets to boost ATS keyword density.",
    "Show progression: promotions, scope increases, or team-size growth signal career growth.",

    # --- Projects ---
    "Link GitHub repos or live demos for every project; reviewers should be one click away from your code.",
    "State the tech stack, the problem solved, and the measurable outcome for each project.",
    "Open-source contributions, hackathon wins, or side projects with real users stand out strongly.",

    # --- Summary ---
    "Write a 2–3 sentence summary tailored to the specific role, not a generic career objective.",
    "Include years of experience, top-three skills, and what you bring to this particular team.",

    # --- Formatting ---
    "Keep the resume to 1 page for fewer than 10 years of experience; 2 pages for senior or principal roles.",
    "Use one consistent font and size (10–12 pt for body text) throughout the document.",
    "Always include email, LinkedIn, and GitHub in the contact header.",

    # --- Common mistakes ---
    "Remove 'References available upon request' — it is implied and wastes valuable real estate.",
    "Never include personal details like age, photo, or marital status.",
    "Proofread for spelling and grammar; a single typo signals carelessness to many recruiters.",
    "Omit first-person pronouns in bullets — write 'Built a REST API' not 'I built a REST API'.",

    # --- Software Engineering specific ---
    "For full-stack roles, call out both frontend and backend contributions explicitly.",
    "Mention agile/scrum cadence, code-review practices, and CI/CD involvement.",
    "Cloud certifications (AWS, GCP, Azure) should appear prominently for infrastructure roles.",
    "Backend roles: emphasise REST/gRPC APIs, microservices, database design, and system-design experience.",
    "Frontend roles: highlight responsive design, Core Web Vitals improvements, and accessibility compliance.",

    # --- Data Science / ML specific ---
    "For ML roles, include dataset sizes, training duration, and final model performance metrics.",
    "Name the specific frameworks used: TensorFlow, PyTorch, JAX, scikit-learn, XGBoost.",
    "Describe the full pipeline: data collection → preprocessing → feature engineering → training → deployment.",

    # --- DevOps / Platform specific ---
    "For DevOps roles, highlight CI/CD pipeline design, IaC tools (Terraform, Pulumi, CDK).",
    "Call out containerisation and orchestration experience: Docker, Kubernetes, Helm.",
    "List observability stack: Prometheus, Grafana, Datadog, ELK, or OpenTelemetry.",

    # --- Low-score recovery ---
    "A low hybrid score means the resume and JD share few common terms — rewrite bullets using the JD's exact language.",
    "When skill score is low, add a targeted Skills section that mirrors the required skills listed in the JD.",
    "A low TF-IDF score signals low keyword overlap — weave missing JD terms naturally into existing bullet points.",

    # --- Mid-score improvement ---
    "A medium score often means relevant experience exists but is buried — move top achievements higher in each section.",
    "Reorder bullets within each role so the most JD-aligned accomplishment appears first.",

    # --- High-score polish ---
    "A high match score is strong; differentiate further with quantified achievements and concrete business impact.",
    "With a strong keyword match, ensure visual clarity: clean layout, consistent spacing, easy to skim in 6 seconds.",
]


class ResumeRAG:
    """Lightweight in-process RAG using sentence-transformer embeddings."""

    def __init__(self) -> None:
        # Reuse the same model that calculation.py already loads.
        self._model = SentenceTransformer("all-MiniLM-L6-v2")
        self._kb_embeddings: Optional[np.ndarray] = None

    def _get_kb_embeddings(self) -> np.ndarray:
        """Embed the knowledge base lazily (once, then cached)."""
        if self._kb_embeddings is None:
            self._kb_embeddings = self._model.encode(
                RESUME_KNOWLEDGE_BASE, convert_to_numpy=True
            )
        return self._kb_embeddings

    def retrieve(self, query: str, top_k: int = 6) -> List[str]:
        """Return the top_k most relevant tips for the given query."""
        q_emb = self._model.encode([query], convert_to_numpy=True)
        sims = cosine_similarity(q_emb, self._get_kb_embeddings())[0]
        top_indices = np.argsort(sims)[::-1][:top_k]
        return [RESUME_KNOWLEDGE_BASE[i] for i in top_indices]

    def build_context(
        self,
        jd: str,
        missing_skills: List[str],
        hybrid_score_0_100: float,
    ) -> str:
        """
        Build a context block to inject into the Gemini prompt.

        The query combines:
          - a score-level descriptor (low / medium / high)
          - the first 8 missing skills
          - the first 300 characters of the JD

        This targets retrieval toward tips that are most useful for
        *this specific* resume situation.
        """
        score_label = (
            "low" if hybrid_score_0_100 < 50
            else "medium" if hybrid_score_0_100 < 75
            else "high"
        )
        query = (
            f"resume improvement {score_label} match score "
            f"missing skills: {' '.join(missing_skills[:8])} "
            f"job description: {jd[:300]}"
        )
        tips = self.retrieve(query, top_k=6)
        lines = ["## Retrieved Resume Best Practices (ground your feedback in these):"]
        lines += [f"- {tip}" for tip in tips]
        return "\n".join(lines)


# --- Singleton ---
_rag_instance: Optional[ResumeRAG] = None


def get_rag() -> ResumeRAG:
    global _rag_instance
    if _rag_instance is None:
        _rag_instance = ResumeRAG()
    return _rag_instance
