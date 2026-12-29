# Assistant API key setup

This project supports an LLM-backed `AI Field Assistant` that can be powered by OpenAI or Anthropic (Claude).

Do NOT commit your API keys. Use GitHub Secrets for CI and a local `.env` file for development.

Local development
- Create `backend/.env` (do NOT commit) with the following values (use your real key only locally):

```
ASSISTANT_PROVIDER=openai
ASSISTANT_API_KEY=<YOUR_API_KEY>
ASSISTANT_OPENAI_MODEL=gpt-3.5-turbo
```

Or for Anthropic/Claude:

```
ASSISTANT_PROVIDER=anthropic
ASSISTANT_API_KEY=<YOUR_API_KEY>
```

- Restart the backend after adding the key. Do not paste your API key in chat or public places.

Security
- Keep keys limited and rotate them regularly.
- The assistant routes need the `X-Backend-Key` header (`BACKEND_API_KEY`). The admin page adds it on the server.
