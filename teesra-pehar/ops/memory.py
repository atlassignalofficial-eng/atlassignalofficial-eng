import json
import os
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.abspath(__file__))
MEMORY = os.path.join(ROOT, "memory", "lessons.json")


def load():
    if not os.path.exists(MEMORY):
        return {"runs": 0, "lessons": []}
    with open(MEMORY, encoding="utf-8") as handle:
        return json.load(handle)


def save(store):
    os.makedirs(os.path.dirname(MEMORY), exist_ok=True)
    with open(MEMORY, "w", encoding="utf-8") as handle:
        json.dump(store, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def remember(store, rule, detail):
    if any(item.get("rule") == rule for item in store["lessons"]):
        return
    store["lessons"].append({
        "rule": rule,
        "detail": detail,
        "learnedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    })
