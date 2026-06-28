# ai_feedback.py
from langchain_google_genai import ChatGoogleGenerativeAI
from rag import get_rag
import os
from typing import List

# instantiate once
_model = ChatGoogleGenerativeAI(model=os.getenv("GENAI_MODEL", "gemini-2.5-flash"))


def generate_feedback(
    jd: str,
    resume_text: str,
    matched_skills: str,
    missing_skills: List[str],
    tfidf_score: float,
    bert_score: float,
    hybrid_score: float,
) -> str:
    # RAG: retrieve the most relevant resume best-practice tips for this context.
    # hybrid_score here is in 0–1 range; build_context expects 0–100.
    rag_context = get_rag().build_context(
        jd=jd,
        missing_skills=missing_skills,
        hybrid_score_0_100=hybrid_score * 100,
    )

    prompt = f"""You are an expert AI resume reviewer.

{rag_context}

## Job Description:
{jd}

## Resume:
{resume_text}

## Matching Metrics:
Matched Skills: {matched_skills}
TF-IDF Score: {tfidf_score:.2f} | BERT Score: {bert_score:.2f} | Hybrid Score: {hybrid_score:.2f}

Using the retrieved best practices above as a guide, give feedback in 4 concise bullet points:
1. Missing Skills
2. Project Phrasing
3. Action Verbs & Metrics
4. Match Summary
"""
    result = _model.invoke(prompt)
    return result.content
