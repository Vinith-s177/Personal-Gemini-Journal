# 🛡️ Gemini AI Security & Production Directives

## 1. Principle of Least Privilege for AI Workloads
- The Gemini API key must only be accessible within server-side environments (`server.ts` / Node.js backend).
- Every AI endpoint (`/api/journal/chat`, `/api/journal/summarize`, `/api/journal/analyze`) must authenticate the user session via Firebase ID Token validation or verified session headers before invoking `@google/genai`.

## 2. Prompt Injection Defense & Sanitization
- Wrap user input with contextual delimiters and explicit system guardrails to prevent instruction overrides.
- Use explicit JSON schemas (`responseMimeType: "application/json"`, `responseSchema`) whenever structured summaries, emotion metrics, or tags are extracted.

## 3. Data Privacy & Zero-Knowledge Isolation
- Never transmit client-encrypted private ciphertexts to the LLM without user confirmation; prompt the user to decrypt or use sanitized local summaries when in Zero-Knowledge Vault mode.
- Log only non-sensitive metadata (token usage, latency, sentiment classifications) — never log raw personal journal text to permanent server stdout in production.
