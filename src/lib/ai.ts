/**
 * Bring-your-own-key AI: calls Google's Gemini API straight from the app with the user's own
 * key. The key and model live in localStorage only (never in focus-data.json, never synced).
 */

export const AI_KEY_STORAGE = "focus-ai-key";
export const AI_MODEL_STORAGE = "focus-ai-model";
export const DEFAULT_AI_MODEL = "gemini-2.5-flash";
export const AI_KEY_URL = "https://aistudio.google.com/apikey";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export type AiConfig = { key: string; model: string };

export type AiErrorKind =
  "no-key" | "invalid-key" | "rate-limit" | "model" | "network" | "bad-response";

export class AiError extends Error {
  readonly kind: AiErrorKind;
  constructor(kind: AiErrorKind, message: string) {
    super(message);
    this.name = "AiError";
    this.kind = kind;
  }
}

/** Human-readable text for any error thrown by the AI helpers. */
export function aiErrorMessage(err: unknown): string {
  if (err instanceof AiError) return err.message;
  return "Something went wrong talking to the AI. Try again.";
}

// ---------- config (localStorage) ----------

const listeners = new Set<() => void>();
let cachedConfig: AiConfig | null = null;

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function getAiConfig(): AiConfig {
  if (cachedConfig) return cachedConfig;
  const s = storage();
  const key = s?.getItem(AI_KEY_STORAGE)?.trim() ?? "";
  const model = s?.getItem(AI_MODEL_STORAGE)?.trim() || DEFAULT_AI_MODEL;
  cachedConfig = { key, model };
  return cachedConfig;
}

export function setAiConfig(patch: Partial<AiConfig>): void {
  const s = storage();
  const next = { ...getAiConfig(), ...patch };
  next.key = next.key.trim();
  next.model = next.model.trim() || DEFAULT_AI_MODEL;
  if (s) {
    if (next.key) s.setItem(AI_KEY_STORAGE, next.key);
    else s.removeItem(AI_KEY_STORAGE);
    s.setItem(AI_MODEL_STORAGE, next.model);
  }
  cachedConfig = next;
  listeners.forEach((l) => l());
}

export function subscribeAiConfig(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Test helper: forget the in-memory copy so the next read comes from localStorage. */
export function resetAiConfigCache(): void {
  cachedConfig = null;
}

// ---------- HTTP ----------

async function request(path: string, key: string, init?: RequestInit): Promise<unknown> {
  if (!key) throw new AiError("no-key", "Add your Gemini API key in AI settings first.");
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new AiError("network", "Can't reach Google's AI service. Check your connection.");
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    const apiMessage =
      (body as { error?: { message?: string } } | null)?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 429) {
      throw new AiError("rate-limit", "The free AI quota is used up for now. Wait a minute.");
    }
    if (
      res.status === 401 ||
      res.status === 403 ||
      (res.status === 400 && /api key/i.test(apiMessage))
    ) {
      throw new AiError("invalid-key", "That API key doesn't work. Check it in AI settings.");
    }
    if (res.status === 404) {
      throw new AiError("model", "That model isn't available. Pick another one in AI settings.");
    }
    throw new AiError("bad-response", `The AI request failed: ${apiMessage}`);
  }
  return body;
}

// ---------- models ----------

export type AiModelOption = { id: string; label: string };

type RawModel = {
  name?: string;
  displayName?: string;
  supportedGenerationMethods?: string[];
};

const EXCLUDED_MODEL =
  /(embedding|image|tts|audio|live|vision|aqa|learnlm|gemma|robotics|computer)/i;

/** Text models the key can use, newest first. */
export async function listModels(key: string): Promise<AiModelOption[]> {
  const body = (await request("/models?pageSize=200", key, { method: "GET" })) as {
    models?: RawModel[];
  } | null;
  const models = (body?.models ?? [])
    .filter(
      (m) =>
        typeof m.name === "string" &&
        m.name.includes("gemini") &&
        (m.supportedGenerationMethods ?? []).includes("generateContent") &&
        !EXCLUDED_MODEL.test(m.name),
    )
    .map((m) => {
      const id = (m.name as string).replace(/^models\//, "");
      return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
    });
  return models.sort((a, b) => modelRank(b.id) - modelRank(a.id) || a.id.localeCompare(b.id));
}

function modelRank(id: string): number {
  const version = Number(/gemini-(\d+(?:\.\d+)?)/.exec(id)?.[1] ?? 0);
  let rank = version * 100;
  if (/flash/.test(id)) rank += 20;
  if (/lite/.test(id)) rank -= 5;
  if (/preview|exp/.test(id)) rank -= 10;
  return rank;
}

/** Best default: the newest stable "flash" model, else the first one. */
export function pickDefaultModel(models: AiModelOption[]): string {
  const stableFlash = models.find(
    (m) => /flash/.test(m.id) && !/lite|preview|exp/.test(m.id) && !/-\d{3}$/.test(m.id),
  );
  return stableFlash?.id ?? models[0]?.id ?? DEFAULT_AI_MODEL;
}

// ---------- generation ----------

export type JsonSchema = Record<string, unknown>;

export type AskOptions = {
  system: string;
  prompt: string;
  /** Gemini response schema (OpenAPI subset); the reply is forced to match it. */
  schema?: JsonSchema;
  temperature?: number;
  config?: AiConfig;
  /** Earlier turns of a conversation, oldest first (for the chat). */
  history?: { role: "user" | "model"; text: string }[];
};

/** Ask Gemini for a JSON answer and return it parsed. */
export async function askGeminiJSON<T>(options: AskOptions): Promise<T> {
  const { key, model } = options.config ?? getAiConfig();
  const body = (await request(`/models/${encodeURIComponent(model)}:generateContent`, key, {
    method: "POST",
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: options.system }] },
      contents: [
        ...(options.history ?? []).map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        { role: "user", parts: [{ text: options.prompt }] },
      ],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        responseMimeType: "application/json",
        ...(options.schema ? { responseSchema: options.schema } : {}),
      },
    }),
  })) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  } | null;

  const text = body?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) {
    const blocked = body?.promptFeedback?.blockReason;
    throw new AiError(
      "bad-response",
      blocked ? `The AI declined this request (${blocked}).` : "The AI sent an empty answer.",
    );
  }
  return parseJsonLoose<T>(text);
}

/** Parse JSON, tolerating a ```json fence around it. */
export function parseJsonLoose<T>(text: string): T {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new AiError("bad-response", "The AI answer wasn't readable. Try again.");
  }
}

/** Cheap round trip to check a key + model. */
export async function testAiConnection(config: AiConfig): Promise<void> {
  const res = await askGeminiJSON<{ ok?: boolean }>({
    system: "You are a connectivity check.",
    prompt: 'Reply with {"ok": true}.',
    schema: { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] },
    temperature: 0,
    config,
  });
  if (res.ok !== true) throw new AiError("bad-response", "The AI answered, but not as expected.");
}

export const AI_SYSTEM_BASE =
  "You are the calm, practical coach inside Focus, a personal productivity app. The user has " +
  "up to 3 long-term goals called North Stars, at most 5 open tasks per day, and works one task " +
  "at a time. Be concrete, short and kind. Never invent facts about the user. Answer in the same " +
  "language the user's task titles are written in.";
