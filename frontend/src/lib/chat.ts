/**
 * AI Chat Service
 *
 * Calls the Cloudflare Worker backend directly for AI responses.
 * The worker is already deployed at the configured URL.
 */

const WORKER_URL =
  process.env.NEXT_PUBLIC_WORKER_URL ||
  "https://baba-vihaan-worker.pratheekchriz.workers.dev";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  audio?: string | null;
}

export interface ChatResponse {
  text: string;
  audio: string | null;
}

/**
 * Send a message to the AI and receive text + audio response
 */
export async function sendMessage(
  message: string,
  history: ChatMessage[]
): Promise<ChatResponse> {
  const response = await fetch(`${WORKER_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history: history.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error || `Chat API error: ${response.status}`);
  }

  return response.json();
}

/**
 * Greeting message spoken on first load
 */
export const GREETING_TEXT =
  "I am Vihaan Baba, a 10-year-old cute girl. You can ask me anything, and I will try to help you with love and calmness.";
