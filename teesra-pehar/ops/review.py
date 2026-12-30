"""Local review rules. These run even when no AI provider is configured."""

import re

OPEN_BEATS = ("कौन", "क्यों", "नाम", "मत ", "?", "…", "...")
PART = re.compile(r"भाग\s*[0-9०-९]+")


def review(draft, lessons):
    text = (draft or "").strip()
    first = text.splitlines()[0].strip() if text else ""
    problems = []

    if not text:
        problems.append("मसौदा खाली है।")
    if first and not any(beat in first for beat in OPEN_BEATS):
        problems.append("हुक सवाल खुला नहीं छोड़ता। पहली पंक्ति डर बता देती है।")
    if not PART.search(text):
        problems.append("भाग नंबर नहीं लिखा।")
    if "फ़ॉलो" not in text and "फॉलो" not in text:
        problems.append("आखिर में फ़ॉलो की वजह नहीं है।")
    if "कुएँ की आवाज़" in text and "भाग 4" not in text and "भाग 5" not in text and "भाग 1" not in text:
        problems.append("कुएँ वाली सीरीज़ का भाग साफ़ नहीं है।")

    for lesson in lessons:
        rule = lesson.get("rule", "")
        if rule == "hook-must-stay-open" and first and not any(beat in first for beat in OPEN_BEATS):
            if "पिछली गलती दोहराई: हुक बंद है।" not in problems:
                problems.append("पिछली गलती दोहराई: हुक बंद है।")
        if rule == "need-follow-card" and "फ़ॉलो" not in text and "फॉलो" not in text:
            if "पिछली गलती दोहराई: फ़ॉलो कार्ड नहीं है।" not in problems:
                problems.append("पिछली गलती दोहराई: फ़ॉलो कार्ड नहीं है।")

    return {
        "ok": not problems,
        "hook": first,
        "problems": problems,
    }


def correct(draft):
    text = (draft or "").strip()
    lines = [line for line in text.splitlines() if line.strip()]
    first = lines[0] if lines else "रात 3 बजे"
    if not any(beat in first for beat in OPEN_BEATS):
        lines[0] = first.rstrip("।.") + "। फिर नाम किसका था?"
    body = "\n".join(lines)
    if not PART.search(body):
        body += "\nभाग 1 से देखो। अगला भाग तैयार है।"
    if "फ़ॉलो" not in body and "फॉलो" not in body:
        body += "\nअगला भाग कल रात 10 बजे। फ़ॉलो करो।"
    return body
