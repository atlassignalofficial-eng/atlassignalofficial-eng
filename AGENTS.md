# Content agent notes

For content work, read `content-stack/README.md` first.

- Skills live in `.cursor/skills/`.
- Agents live in `.cursor/agents/`.
- Full downloaded plugins live in `content-stack/plugins/`.
- Horror scripts use `.cursor/skills/horror-script-master/SKILL.md`.
- After each content task, use `write-weekly-report` and `avoid-ai-writing`.

ElevenLabs voice tools need the ElevenLabs plugin connected on the account. The vendored plugin files alone do not sign in.

Each company seat is an agent. Run one review cycle with:

```bash
python3 teesra-pehar/ops/run.py --draft "रात 3 बजे कुएँ से आवाज़ आई" --job well
```

Set `AI_PROVIDER` and `AI_API_KEY` to use openai, groq, openrouter, deepseek, mistral, together, xai, anthropic, gemini, ollama, or any other API. For an unlisted provider, also set `AI_BASE_URL` and `AI_MODEL`. Ollama can run with only `AI_PROVIDER=ollama`.

Start the studio bridge with `python3 teesra-pehar/ops/server.py`. The सुधार tab then sends weak drafts to that provider. The key stays in the server environment and is not shown on the page.

Without a key, the cycle still reviews and corrects with local rules, then saves the lesson in `teesra-pehar/ops/memory/lessons.json`.
