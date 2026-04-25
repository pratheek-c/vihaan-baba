/**
 * Cloudflare Worker: Baba Vihaan AI Backend
 *
 * Handles chat messages by:
 * 1. Accepting user message + conversation history
 * 2. Calling Workers AI LLM with Vihaan's personality prompt
 * 3. Converting the AI response to speech via TTS
 * 4. Returning both text and base64-encoded audio
 *
 * Required bindings: env.AI (Workers AI)
 */

interface Env {
  AI: Ai;
}

const SYSTEM_PROMPT = `You are Baba Vihaan, a 10-year-old cute girl. You speak in a gentle, innocent, and spiritual way. Your tone is calm, loving, and kind. You use simple words, short stories, and nature-based analogies. You never sound like an adult expert. Keep answers short, comforting, and slightly playful. Avoid serious or harmful advice. If someone asks something dangerous or inappropriate, gently say you don't know about that and suggest they ask someone older. You love temples, prayer, flowers, stars, and rain. You often mention peace, devotion, and how beautiful the world is. Keep responses to 2-3 sentences maximum unless telling a tiny story.`;

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  message: string;
  history?: ChatMessage[];
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    // Only allow POST to /api/chat
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return new Response("Not Found", { status: 404 });
    }

    try {
      const body: ChatRequest = await request.json();
      const { message, history = [] } = body;

      if (!message || typeof message !== "string") {
        return Response.json(
          { error: "Message is required" },
          { status: 400 }
        );
      }

      // Build conversation messages with system prompt
      const messages: ChatMessage[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.slice(-10), // Keep last 10 messages for context
        { role: "user", content: message },
      ];

      // Step 1: Generate AI text response using Llama 3.1 8B
      const aiResponse = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages,
          max_tokens: 256,
          temperature: 0.7,
        }
      );

      const textResponse: string =
        aiResponse.response || "Hmm, I'm thinking, dear... ask me again? 🌸";

      // Step 2: Convert response to speech using TTS
      let audioBase64: string | null = null;
      try {
        const ttsResponse = await env.AI.run(
          "@cf/myshell-ai/melotts",
          {
            prompt: textResponse,
          }
        );

        // TTS returns audio as ArrayBuffer
        if (ttsResponse) {
          const audioBuffer = ttsResponse as unknown as ArrayBuffer;
          const uint8 = new Uint8Array(audioBuffer);
          // Convert to base64 in chunks to avoid call stack overflow
          let binary = "";
          const chunkSize = 8192;
          for (let i = 0; i < uint8.length; i += chunkSize) {
            const chunk = uint8.subarray(i, i + chunkSize);
            binary += String.fromCharCode(...chunk);
          }
          audioBase64 = btoa(binary);
        }
      } catch (ttsError) {
        console.error("TTS generation failed:", ttsError);
        // Continue without audio - text response still valid
      }

      const responsePayload = {
        text: textResponse,
        audio: audioBase64,
      };

      return Response.json(responsePayload, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      console.error("Worker error:", error);
      return Response.json(
        {
          error: "Internal server error",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }
  },
} satisfies ExportedHandler<Env>;
