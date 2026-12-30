"""Call any chat API the company has a key for. No key means rules-only mode."""

import json
import os
import urllib.error
import urllib.request


PROVIDERS = {
    "openai": {
        "url": "https://api.openai.com/v1/chat/completions",
        "model": "gpt-4.1-mini",
        "style": "openai",
    },
    "groq": {
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "model": "llama-3.3-70b-versatile",
        "style": "openai",
    },
    "openrouter": {
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "model": "openai/gpt-4.1-mini",
        "style": "openai",
    },
    "anthropic": {
        "url": "https://api.anthropic.com/v1/messages",
        "model": "claude-sonnet-4-5",
        "style": "anthropic",
    },
    "gemini": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        "model": "gemini-2.5-flash",
        "style": "gemini",
    },
    "custom": {
        "url": "",
        "model": "",
        "style": "openai",
    },
}


def configured():
    provider = os.environ.get("AI_PROVIDER", "").strip().lower()
    key = os.environ.get("AI_API_KEY", "").strip()
    if not provider or not key:
        return None
    if provider not in PROVIDERS and not os.environ.get("AI_BASE_URL"):
        raise SystemExit("AI_PROVIDER must be openai, groq, openrouter, anthropic, gemini, or custom.")
    spec = dict(PROVIDERS.get(provider, PROVIDERS["custom"]))
    spec["provider"] = provider
    spec["key"] = key
    spec["model"] = os.environ.get("AI_MODEL", spec["model"]).strip()
    spec["url"] = os.environ.get("AI_BASE_URL", spec["url"]).strip()
    if not spec["url"] or not spec["model"]:
        raise SystemExit("custom provider needs AI_BASE_URL and AI_MODEL.")
    return spec


def complete(spec, system, user):
    if spec["style"] == "anthropic":
        payload = {
            "model": spec["model"],
            "max_tokens": 1200,
            "system": system,
            "messages": [{"role": "user", "content": user}],
        }
        headers = {
            "content-type": "application/json",
            "x-api-key": spec["key"],
            "anthropic-version": "2023-06-01",
        }
        url = spec["url"]
    elif spec["style"] == "gemini":
        payload = {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": user}]}],
        }
        headers = {"content-type": "application/json"}
        url = spec["url"].format(model=spec["model"]) + "?key=" + spec["key"]
    else:
        payload = {
            "model": spec["model"],
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        headers = {
            "content-type": "application/json",
            "authorization": "Bearer " + spec["key"],
        }
        url = spec["url"]

    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            body = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")[:300]
        raise SystemExit("Provider request failed: " + str(error.code) + " " + detail)

    if spec["style"] == "anthropic":
        return body["content"][0]["text"].strip()
    if spec["style"] == "gemini":
        return body["candidates"][0]["content"]["parts"][0]["text"].strip()
    return body["choices"][0]["message"]["content"].strip()
