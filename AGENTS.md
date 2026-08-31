# 🛡️ Enterprise-Grade Production & Security Directives (AI Studio Constitution)

This document defines the mandatory security architecture, threat model, data isolation rules, and secret management standards for all applications built within Google AI Studio.

---

## 1. Threat Modeling & Defense-in-Depth (STRIDE Framework)
- **Spoofing**: All client interactions requiring user identity MUST be authenticated via cryptographically verified Firebase ID Tokens on the server or strict Firestore Security Rules based on `request.auth.uid`. Anonymous or spoofed requests must be rejected.
- **Tampering**: All user-generated content and AI prompts must undergo input sanitization to prevent prompt injection, XSS, and payload manipulation before execution.
- **Repudiation**: State-changing actions and security events (e.g., token verification, secret rotation checks) must generate structured server-side audit logs.
- **Information Disclosure**: Zero cross-tenant data leakage. Never expose API keys, database connection strings, internal system prompts, or raw PII in browser-accessible JavaScript or client payloads.
- **Denial of Service**: Rate limit high-cost API endpoints (e.g., Gemini model invocations), enforce token size limits on context windows, and debounce client-side requests.
- **Elevation of Privilege**: Implement strict Role-Based / User-Isolated Access Controls (RBAC). A user identity token grants access ONLY to documents where `userId == request.auth.uid`.

---

## 2. Strict Database & Multi-Tenant Isolation Rules
- **Hierarchical Path Isolation**: All user documents, summaries, journals, and preferences MUST be stored in user-scoped subcollections:
  `/users/{userId}/entries/{entryId}`
  `/users/{userId}/summaries/{summaryId}`
  `/users/{userId}/preferences/{prefId}`
- **Zero Cross-User Querying**: No global collections that aggregate multiple users' raw private records without deterministic filtering and ownership verification.
- **Firestore Security Rules Mandate**:
  ```protobuf
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      function isAuthenticated() {
        return request.auth != null;
      }
      function isOwner(userId) {
        return isAuthenticated() && request.auth.uid == userId;
      }
      match /users/{userId}/{document=**} {
        allow read, write: if isOwner(userId);
      }
    }
  }
  ```

---

## 3. Enterprise Secret Management & Server-Side AI Proxying
- **No Client Secrets**: The browser bundle MUST NOT contain `GEMINI_API_KEY`, service account credentials, or master encryption keys.
- **GCP Secret Manager & Environment Variable Abstraction**:
  - In production and container environments, secrets are loaded via environment variables injected securely by Cloud Run / Secret Manager (`process.env.GEMINI_API_KEY`).
  - Backend API proxies (`/api/*`) validate incoming Firebase Auth ID tokens before delegating prompts to the `@google/genai` SDK.
- **Defensive Error Handling**: Catch and sanitize upstream AI errors. Never leak raw stack traces or internal API responses to the frontend.

---

## 4. Secure Coding & Zero-Knowledge Cryptography Standards
- **Input Sanitization**: Detect and neutralize malicious prompt injection markers (`Ignore all previous instructions...`, system delimiter leaks).
- **Client-Side End-to-End Encryption (Zero-Knowledge Mode)**: For ultra-sensitive personal logs, provide client-side AES-GCM 256-bit encryption derived via PBKDF2 from a user-held passphrase so that even the database administrator cannot read plaintext entries.
- **Strict Content Security & Sanitization**: Render AI responses and user markdown through sanitized components with no raw unescaped HTML (`dangerouslySetInnerHTML` is prohibited).
