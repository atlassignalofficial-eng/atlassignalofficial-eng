#!/usr/bin/env python3
"""Run one company cycle: review, correct, remember."""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import memory
import providers
import review
from employees import SEATS, prompt


def chairman_blocks(job, well_finished):
    return job == "kothri" and not well_finished


def maybe_rewrite(spec, draft, problems, lessons):
    if not spec:
        return review.correct(draft), "rules"
    lesson_text = "\n".join("- " + item["detail"] for item in lessons) or "- none yet"
    system = (
        "You are the script writer for Teesra Pehar, a Hindi horror page. "
        + prompt("script-writer")
        + " Return only the corrected Hindi draft."
    )
    user = "Problems:\n- " + "\n- ".join(problems) + "\n\nLessons:\n" + lesson_text + "\n\nDraft:\n" + draft
    try:
        return providers.complete(spec, system, user), spec["provider"]
    except RuntimeError:
        return review.correct(draft), "rules-after-provider-error"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--draft", required=True)
    parser.add_argument("--job", default="well", choices=["growth", "well", "kothri"])
    parser.add_argument("--well-finished", action="store_true")
    args = parser.parse_args()

    store = memory.load()
    log = []
    for seat, duty in SEATS:
        log.append({"seat": seat, "duty": duty})

    if chairman_blocks(args.job, args.well_finished):
        result = {
            "status": "blocked",
            "by": "chairman",
            "reason": "कुएँ की आवाज़ अधूरी है। बंद कोठरी अभी पोस्ट नहीं होगी।",
            "employees": log,
        }
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    checked = review.review(args.draft, store["lessons"])
    draft = args.draft
    mode = "none"
    rounds = 0
    spec = providers.configured()
    while not checked["ok"] and rounds < 3:
        draft, mode = maybe_rewrite(spec, draft, checked["problems"], store["lessons"])
        checked = review.review(draft, store["lessons"])
        rounds += 1

    if any("हुक" in problem for problem in review.review(args.draft, [])["problems"]):
        memory.remember(store, "hook-must-stay-open", "पहली पंक्ति में सवाल खुला रखो। डर पूरा मत बताओ।")
    if any("फ़ॉलो" in problem for problem in review.review(args.draft, [])["problems"]):
        memory.remember(store, "need-follow-card", "हर भाग के आखिर में फ़ॉलो और अगले भाग का समय लिखो।")

    store["runs"] = store.get("runs", 0) + 1
    memory.save(store)

    print(json.dumps({
        "status": "ready" if checked["ok"] else "needs-human",
        "mode": mode if rounds else "review-only",
        "rounds": rounds,
        "draft": draft,
        "review": checked,
        "lessons": store["lessons"],
        "employees": [seat for seat, _duty in SEATS],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
