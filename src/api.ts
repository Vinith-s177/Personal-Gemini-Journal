import { auth } from "./firebase";
import { AISynthesis, SecurityStatusReport } from "./types";

async function getAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser;
  let token = "anonymous-guest-token";
  if (user) {
    try {
      token = await user.getIdToken();
    } catch (e) {
      console.warn("Could not retrieve Firebase ID token, using fallback session token", e);
    }
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function chatWithGemini(params: {
  messages: { role: string; content: string }[];
  entryContext?: string;
  tone?: string;
  isEncrypted?: boolean;
}): Promise<{ reply: string; securityMeta?: { sanitized: boolean; flags: string[] } }> {
  const headers = await getAuthHeaders();
  const res = await fetch("/api/journal/chat", {
    method: "POST",
    headers,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `AI Chat request failed with status ${res.status}`);
  }

  return res.json();
}

export async function summarizeEntryWithGemini(params: {
  title: string;
  content: string;
}): Promise<{ summary: AISynthesis; securityMeta?: { sanitized: boolean; flags: string[] } }> {
  const headers = await getAuthHeaders();
  const res = await fetch("/api/journal/summarize", {
    method: "POST",
    headers,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Summarization failed with status ${res.status}`);
  }

  return res.json();
}

export async function fetchSecurityStatus(): Promise<SecurityStatusReport> {
  const res = await fetch("/api/security/status");
  if (!res.ok) {
    throw new Error("Failed to fetch security status");
  }
  return res.json();
}

export async function runSecurityTest(testType: string, payload?: any): Promise<any> {
  const headers = await getAuthHeaders();
  const res = await fetch("/api/security/test", {
    method: "POST",
    headers,
    body: JSON.stringify({ testType, payload }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Security test failed");
  }
  return res.json();
}
