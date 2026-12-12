// The chat widget sends the whole conversation with every request, so the
// server must not trust it as-is:
// - Only "user" and "assistant" turns with plain-text content are kept.
//   Anything else (a forged "system" or "developer" message trying to
//   override the clinic's instructions, or non-text content) is dropped.
// - Each message and the conversation as a whole are capped, so nobody can
//   stuff huge amounts of text into a request and run up the OpenAI bill.
export type ChatMessage = { role: "user" | "assistant"; content: string };

export const MAX_MESSAGES = 20;
export const MAX_MESSAGE_CHARS = 2000;
export const MAX_TOTAL_CHARS = 12000;

export function sanitizeChatMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw)) return null;

  const cleaned: ChatMessage[] = [];
  for (const item of raw.slice(-MAX_MESSAGES * 2)) {
    if (!item || typeof item !== "object") continue;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;
    const text = content.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) continue;
    cleaned.push({ role, content: text });
  }

  // Keep the most recent messages that fit the overall budget.
  const recent: ChatMessage[] = [];
  let total = 0;
  for (let i = cleaned.length - 1; i >= 0 && recent.length < MAX_MESSAGES; i--) {
    total += cleaned[i].content.length;
    if (total > MAX_TOTAL_CHARS) break;
    recent.unshift(cleaned[i]);
  }

  // The request only makes sense if the patient spoke last.
  if (recent.length === 0 || recent[recent.length - 1].role !== "user") return null;
  return recent;
}
