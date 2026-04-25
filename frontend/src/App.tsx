/**
 * Baba Vihaan - Interactive AI Avatar Application
 *
 * Pure React + Vite app. No Next.js.
 * Responsive: mobile (avatar + slide-up chat sheet), desktop (side-by-side).
 */

import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  Suspense,
  lazy,
} from "react";
import Chat from "./components/Chat";
import MicInput from "./components/MicInput";
import AudioPlayer from "./components/AudioPlayer";
import { sendMessage, GREETING_TEXT, type ChatMessage } from "./lib/chat";

// Lazy load the heavy 3D avatar (replaces next/dynamic)
const Avatar = lazy(() => import("./components/Avatar"));

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<{
    audio: string | null;
    text?: string;
  } | null>(null);
  const [greetingPlayed, setGreetingPlayed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const getAmplitudeRef = useRef<(() => number) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Greeting on first load
  useEffect(() => {
    if (!mounted || greetingPlayed) return;
    const timer = setTimeout(() => {
      setGreetingPlayed(true);
      setMessages([{ role: "assistant", content: GREETING_TEXT }]);
      setCurrentAudio({ audio: null, text: GREETING_TEXT });
    }, 1500);
    return () => clearTimeout(timer);
  }, [mounted, greetingPlayed]);

  // Focus input when chat opens
  useEffect(() => {
    if (chatOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [chatOpen]);

  const handlePlaybackStart = useCallback(() => setIsTalking(true), []);
  const handlePlaybackEnd = useCallback(() => {
    setIsTalking(false);
    setCurrentAudio(null);
  }, []);
  const handleAmplitudeGetter = useCallback(
    (getter: (() => number) | null) => {
      getAmplitudeRef.current = getter;
    },
    []
  );

  const handleSend = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;
      setInputText("");
      const userMessage: ChatMessage = { role: "user", content: trimmed };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setIsLoading(true);
      try {
        const response = await sendMessage(trimmed, newMessages);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: response.text, audio: response.audio },
        ]);
        setCurrentAudio({ audio: response.audio, text: response.text });
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Oh dear, something went wrong... 🌸 Please try again, sweetie!",
          },
        ]);
      } finally {
        setIsLoading(false);
        inputRef.current?.focus();
      }
    },
    [messages, isLoading]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend(inputText);
      }
    },
    [inputText, handleSend]
  );

  const handleMicTranscript = useCallback(
    (t: string) => handleSend(t),
    [handleSend]
  );

  if (!mounted) {
    return (
      <div className="flex h-dvh w-screen items-center justify-center bg-gradient-to-br from-[#1a0808] via-[#2a1508] to-[#0d1525]">
        <div className="text-amber-300/60 animate-pulse text-sm">
          ✨ Loading Baba Vihaan... ✨
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-gradient-to-br from-[#1a0808] via-[#2a1508] to-[#0d1525]">
      <AudioPlayer
        audioBase64={currentAudio?.audio ?? null}
        text={currentAudio?.text}
        onPlaybackStart={handlePlaybackStart}
        onPlaybackEnd={handlePlaybackEnd}
        onAmplitudeGetter={handleAmplitudeGetter}
      />

      {/* ─── Avatar Section ─── */}
      <div className="flex-1 relative flex items-center justify-center min-w-0">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-64 md:w-96 h-64 md:h-96 bg-orange-500/8 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/3 right-1/4 w-48 md:w-80 h-48 md:h-80 bg-amber-600/6 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 md:w-72 h-48 md:h-72 bg-yellow-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
        </div>

        {/* Title */}
        <div className="absolute top-3 md:top-6 left-0 right-0 text-center z-10">
          <h1 className="text-lg md:text-2xl font-light text-amber-200/80 tracking-wider">
            ✨ Baba Vihaan ✨
          </h1>
          <p className="text-[10px] md:text-xs text-amber-400/40 mt-0.5 md:mt-1 tracking-widest uppercase">
            Your spiritual companion
          </p>
        </div>

        {/* 3D Avatar */}
        <div className="w-full h-full max-w-3xl max-h-[85vh] mx-auto mt-2 md:mt-4">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full text-amber-300/40 text-sm">
                Loading 3D scene...
              </div>
            }
          >
            <Avatar
              isTalking={isTalking}
              getAmplitude={getAmplitudeRef.current || (() => 0)}
            />
          </Suspense>
        </div>

        {isTalking && (
          <div className="absolute bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-amber-300/60 text-xs">
            <span className="animate-pulse">🔊</span> Speaking...
          </div>
        )}

        {/* Mobile chat button */}
        <button
          onClick={() => setChatOpen(true)}
          className="md:hidden absolute bottom-4 right-4 z-20 w-14 h-14 rounded-full bg-amber-600/40 border border-amber-400/40 flex items-center justify-center shadow-lg shadow-amber-900/30 active:scale-95 transition-transform cursor-pointer"
          aria-label="Open chat"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-200">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {messages.length > 0 && !chatOpen && (
            <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
          )}
        </button>
      </div>

      {/* ═══ DESKTOP: Side panel ═══ */}
      <div className="hidden md:flex w-[340px] lg:w-[380px] flex-col border-l border-amber-700/20 bg-[#1a0f05]/70 backdrop-blur-md">
        <div className="px-4 py-3 border-b border-amber-700/20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-sm text-amber-200/70">Conversation</span>
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <Chat messages={messages} isLoading={isLoading} />
        </div>
        <div className="px-4 py-4 border-t border-amber-700/20">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Baba Vihaan anything..."
              disabled={isLoading}
              className="flex-1 min-w-0 bg-white/5 border border-amber-600/20 rounded-full px-4 py-3 text-sm text-amber-50 placeholder-amber-400/30 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 transition-all disabled:opacity-50"
            />
            <MicInput onTranscript={handleMicTranscript} disabled={isLoading} />
            <button
              onClick={() => handleSend(inputText)}
              disabled={isLoading || !inputText.trim()}
              className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-600/25 border border-amber-500/25 flex items-center justify-center hover:bg-amber-600/35 hover:border-amber-500/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-300">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-amber-500/25 mt-2 text-center">
            Press Enter to send · Tap 🎤 for voice
          </p>
        </div>
      </div>

      {/* ═══ MOBILE: Slide-up sheet ═══ */}
      <div
        className={`md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          chatOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setChatOpen(false)}
      />
      <div
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 flex flex-col bg-[#1a0f05]/95 backdrop-blur-lg rounded-t-2xl border-t border-amber-700/25 transition-transform duration-300 ease-out ${
          chatOpen ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ height: "75dvh" }}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-amber-600/30" />
        </div>
        <div className="px-4 py-2 border-b border-amber-700/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-sm text-amber-200/70">Conversation</span>
          </div>
          <button onClick={() => setChatOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-amber-700/20 transition-colors cursor-pointer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-300/60">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <Chat messages={messages} isLoading={isLoading} />
        </div>
        <div className="px-3 py-3 border-t border-amber-700/15 safe-bottom">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Baba Vihaan anything..."
              disabled={isLoading}
              className="flex-1 min-w-0 bg-white/5 border border-amber-600/20 rounded-full px-3 py-2.5 text-sm text-amber-50 placeholder-amber-400/30 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 transition-all disabled:opacity-50"
            />
            <MicInput onTranscript={handleMicTranscript} disabled={isLoading} />
            <button
              onClick={() => handleSend(inputText)}
              disabled={isLoading || !inputText.trim()}
              className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-600/25 border border-amber-500/25 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-300">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
