/**
 * Chat Component
 *
 * Displays the conversation history between user and Baba Vihaan.
 * Shows messages in a scrollable panel with distinct styling
 * for user and AI messages. Responsive for mobile.
 */


import React, { useEffect, useRef } from "react";
import type { ChatMessage } from "../lib/chat";

interface ChatProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export default function Chat({ messages, isLoading }: ChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div
      ref={scrollRef}
      className="flex flex-col gap-2.5 md:gap-3 overflow-y-auto p-3 md:p-4 h-full"
      style={{ scrollbarWidth: "thin", scrollbarColor: "#D97706 transparent" }}
    >
      {messages.length === 0 && (
        <div className="flex items-center justify-center h-full text-amber-300/40 text-sm italic px-4 text-center">
          ✨ Ask Baba Vihaan anything... ✨
        </div>
      )}

      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`max-w-[90%] md:max-w-[85%] px-3.5 md:px-4 py-2.5 md:py-3 rounded-2xl text-[13px] md:text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-amber-700/25 text-amber-50 rounded-br-sm border border-amber-600/20"
                : "bg-white/8 text-amber-50 rounded-bl-sm border border-amber-500/10 backdrop-blur-sm"
            }`}
          >
            {msg.role === "assistant" && (
              <span className="text-[11px] md:text-xs text-amber-400/70 block mb-0.5 md:mb-1">
                🌸 Baba Vihaan
              </span>
            )}
            {msg.content}
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-white/8 text-amber-50 px-3.5 md:px-4 py-2.5 md:py-3 rounded-2xl rounded-bl-sm border border-amber-500/10 backdrop-blur-sm">
            <span className="text-[11px] md:text-xs text-amber-400/70 block mb-0.5 md:mb-1">
              🌸 Baba Vihaan
            </span>
            <div className="flex gap-1">
              <span className="animate-bounce text-amber-300/70" style={{ animationDelay: "0ms" }}>
                ●
              </span>
              <span className="animate-bounce text-amber-300/70" style={{ animationDelay: "150ms" }}>
                ●
              </span>
              <span className="animate-bounce text-amber-300/70" style={{ animationDelay: "300ms" }}>
                ●
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
