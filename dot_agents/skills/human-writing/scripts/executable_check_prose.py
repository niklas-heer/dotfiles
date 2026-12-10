#!/usr/bin/env python3
"""Deterministic prose checker for AI writing tells and readability basics.

Fast, zero-dependency check designed for an agent feedback loop. Flags surface
tells (em-dashes, excess AI vocabulary, contrast formulas, throat-clearing,
chatbot residue, bold-label chat walls) and basic sentence metrics (overlong
sentences, flat sentence-length burstiness).

Usage:
  python3 check_prose.py [--medium doc|chat|reply] [--json] [--warn-only] [FILE]
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path

EXCESS_EN = [
    "delve", "delves", "delving", "tapestry", "testament", "pivotal",
    "underscore", "underscores", "underscoring", "showcase", "showcases",
    "showcasing", "meticulous", "meticulously", "intricate", "intricacies",
    "vibrant", "seamless", "seamlessly", "paradigm", "synergy", "beacon",
    "cornerstone", "transformative", "revolutionize", "revolutionizing",
    "bolster", "catalyze", "fostering", "invariants", "invariant",
]

EXCESS_DE = [
    "entscheidende rolle",
    "nahtlose integration",
    "ganzheitlicher ansatz",
    "ganzheitlichen ansatz",
    "nachhaltig optimieren",
    "vielzahl von möglichkeiten",
    "stellt einen meilenstein dar",
]

PHRASE_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    ("contrast_formula", "Staged 'not just X, it's Y' contrast", re.compile(
        r"\b(?:it['’]s|is|are|was|were)\s+not\s+(?:just|only|merely)\b[^.!?\n]{1,90}[,;:]\s*(?:it['’]s|but|they['’]re)",
        re.IGNORECASE,
    )),
    ("contrast_formula_de", "Staged German 'nicht nur X, sondern Y' contrast", re.compile(
        r"\bnicht\s+nur\b[^.!?\n]{1,90},\s*sondern\b",
        re.IGNORECASE,
    )),
    ("throat_clearing", "Throat-clearing opener or filler", re.compile(
        r"\b(?:here['’]s the thing|it['’]s worth noting|it is worth noting|at its core|in today['’]s fast-paced|let['’]s delve|in conclusion|es ist wichtig zu beachten|zusammenfassend lässt sich sagen|tauchen wir ein)\b",
        re.IGNORECASE,
    )),
    ("chatbot_residue", "Chatbot wrapper or residue", re.compile(
        r"\b(?:sure,\s+here\s+is|great question!|i['’]d be happy to help|let me know if you['’]d like me to expand)\b",
        re.IGNORECASE,
    )),
    ("cute_heading", "Cute/evasive heading instead of a normal one", re.compile(
        r"^(?:#{1,6}\s+|\*\*)(?:the short version|files worth knowing|under the hood)\b",
        re.IGNORECASE | re.MULTILINE,
    )),
    ("folksy_idiom", "Folksy native-English idiom (use plain international English)", re.compile(
        r"\b(?:jot(?:ted|ting)?\s+down|swing\s+it|rock[\s-]solid)\b",
        re.IGNORECASE,
    )),
]


def strip_code(text: str) -> str:
    text = re.sub(r"```.*?```", "\n", text, flags=re.DOTALL)
    text = re.sub(r"`[^`\n]+`", "CODE", text)
    return text


def split_sentences(text: str) -> list[str]:
    cleaned = re.sub(r"^#{1,6}\s+.*$", "", text, flags=re.MULTILINE)
    cleaned = re.sub(r"^\|.*\|$", "", cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r"^>\s?", "", cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r"https?://\S+", "URL", cleaned)
    parts = re.split(r"(?<=[.!?])\s+|\n{2,}", cleaned)
    sentences = []
    for p in parts:
        p = re.sub(r"^[\-\*\d\.)]+\s+", "", p.strip())
        words = re.findall(r"[A-Za-zÄÖÜäöüß0-9]+(?:['’\-][A-Za-zÄÖÜäöüß0-9]+)*", p)
        if len(words) >= 3:
            sentences.append(p)
    return sentences


def word_count(sentence: str) -> int:
    return len(re.findall(r"[A-Za-zÄÖÜäöüß0-9]+(?:['’\-][A-Za-zÄÖÜäöüß0-9]+)*", sentence))


def analyze(raw_text: str, medium: str) -> dict:
    text = strip_code(raw_text)
    findings: list[dict] = []

    # 1. Em-dashes
    em_dashes = [m.start() for m in re.finditer("—", text)]
    if em_dashes:
        findings.append({
            "rule": "em_dash",
            "severity": "error",
            "count": len(em_dashes),
            "message": f"Found {len(em_dashes)} em-dash(es) ('—'). Replace with periods, commas, colons, or parentheses.",
        })

    # 2. Excess AI vocabulary (English)
    en_hits: dict[str, int] = {}
    for w in EXCESS_EN:
        matches = re.findall(rf"\b{re.escape(w)}\b", text, flags=re.IGNORECASE)
        if matches:
            en_hits[w] = len(matches)
    if en_hits:
        summary = ", ".join(f"{k} ({v})" for k, v in sorted(en_hits.items()))
        findings.append({
            "rule": "excess_vocab_en",
            "severity": "warn",
            "hits": en_hits,
            "message": f"High-frequency AI vocabulary: {summary}. Replace with plain words unless technically required.",
        })

    # 3. Excess AI phrases (German)
    de_hits: list[str] = []
    lower = text.lower()
    for phrase in EXCESS_DE:
        if phrase in lower:
            de_hits.append(phrase)
    if de_hits:
        findings.append({
            "rule": "excess_vocab_de",
            "severity": "warn",
            "hits": de_hits,
            "message": f"German AI cliché phrase(s): {', '.join(de_hits)}.",
        })

    # 4. Structural & rhetorical phrase patterns
    for rule_id, desc, pat in PHRASE_PATTERNS:
        matches = [m.group(0).strip() for m in pat.finditer(text)]
        if matches:
            findings.append({
                "rule": rule_id,
                "severity": "warn",
                "count": len(matches),
                "samples": matches[:3],
                "message": f"{desc}: {matches[0]!r}",
            })

    # 5. Bold-header / Markdown heading spam in casual chat messages
    if medium == "chat":
        bold_leadins = re.findall(r"(?m)^\*\*[^*\n]{2,50}:\*\*", text)
        md_headings = re.findall(r"(?m)^#{1,6}\s+\S+", text)
        if bold_leadins or md_headings:
            findings.append({
                "rule": "chat_markdown_headers",
                "severity": "warn",
                "count": len(bold_leadins) + len(md_headings),
                "message": "Casual chat message contains bold labels or Markdown headings. Use plain topic lead-ins ('On X:') instead.",
            })

    # 6. Sentence length & burstiness
    sentences = split_sentences(text)
    lengths = [word_count(s) for s in sentences]
    max_len = 25 if medium == "doc" else 30
    long_sentences = [(i + 1, n, sentences[i][:90]) for i, n in enumerate(lengths) if n > max_len]
    if long_sentences:
        findings.append({
            "rule": "long_sentences",
            "severity": "warn",
            "count": len(long_sentences),
            "threshold": max_len,
            "samples": [{"sentence": idx, "words": n, "preview": prev} for idx, n, prev in long_sentences[:3]],
            "message": f"{len(long_sentences)} sentence(s) exceed {max_len} words (longest: {max(lengths)}). Split stacked clauses.",
        })

    burstiness_cv: float | None = None
    if len(lengths) >= 6:
        mean = sum(lengths) / len(lengths)
        variance = sum((x - mean) ** 2 for x in lengths) / len(lengths)
        burstiness_cv = round(math.sqrt(variance) / mean, 3) if mean > 0 else 0.0
        if burstiness_cv < 0.30:
            findings.append({
                "rule": "low_burstiness",
                "severity": "info",
                "cv": burstiness_cv,
                "message": f"Sentence lengths look uniform (CV={burstiness_cv:.2f} < 0.30). Vary short and longer sentences naturally.",
            })

    return {
        "medium": medium,
        "sentences": len(lengths),
        "avg_words": round(sum(lengths) / len(lengths), 1) if lengths else 0.0,
        "burstiness_cv": burstiness_cv,
        "findings": findings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic prose check for AI tells and clarity.")
    parser.add_argument("file", nargs="?", help="Path to Markdown or text file (defaults to stdin)")
    parser.add_argument("--medium", choices=["doc", "chat", "reply"], default="doc")
    parser.add_argument("--json", action="store_true", dest="as_json")
    parser.add_argument("--warn-only", action="store_true")
    args = parser.parse_args()

    if args.file:
        raw = Path(args.file).read_text(encoding="utf-8")
    else:
        raw = sys.stdin.read()

    result = analyze(raw, args.medium)
    if args.as_json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        cv_str = f"{result['burstiness_cv']:.2f}" if result["burstiness_cv"] is not None else "n/a"
        print(f"Prose check ({result['medium']}): {result['sentences']} sentences, avg {result['avg_words']} words, burstiness CV={cv_str}")
        if not result["findings"]:
            print("OK: no surface tells flagged.")
        else:
            for f in result["findings"]:
                print(f"- [{f['severity']}] {f['rule']}: {f['message']}")

    has_actionable = any(f["severity"] in ("error", "warn") for f in result["findings"])
    return 0 if (args.warn_only or not has_actionable) else 1


if __name__ == "__main__":
    raise SystemExit(main())
