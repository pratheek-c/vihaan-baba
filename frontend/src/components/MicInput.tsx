/**
 * Microphone Input Component
 *
 * Provides a voice input button using the Web Speech API.
 * Shows recording state with visual feedback (pulsing animation).
 */


import React, { useState, useCallback } from "react";
import {
  startSpeechRecognition,
  isSpeechRecognitionSupported,
} from "../lib/speech";

interface MicInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export default function MicInput({ onTranscript, disabled }: MicInputProps) {
  const [isListening, setIsListening] = useState(false);

  const handleMicClick = useCallback(async () => {
    if (isListening || disabled) return;

    setIsListening(true);
    try {
      const transcript = await startSpeechRecognition();
      if (transcript) {
        onTranscript(transcript);
      }
    } catch (err) {
      console.error("Speech recognition error:", err);
    } finally {
      setIsListening(false);
    }
  }, [isListening, disabled, onTranscript]);

  if (!isSpeechRecognitionSupported()) {
    return null;
  }

  return (
    <button
      onClick={handleMicClick}
      disabled={disabled || isListening}
      className={`
        relative flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center
        transition-all duration-300 border-2 cursor-pointer
        ${
          isListening
            ? "bg-red-500/30 border-red-400 animate-pulse"
            : "bg-amber-700/20 border-amber-500/30 hover:bg-amber-700/30 hover:border-amber-500/40"
        }
        disabled:opacity-40 disabled:cursor-not-allowed
      `}
      title={isListening ? "Listening..." : "Click to speak"}
    >
      {/* Microphone SVG icon */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={isListening ? "text-red-300" : "text-amber-300"}
      >
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>

      {/* Recording ring animation */}
      {isListening && (
        <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-30" />
      )}
    </button>
  );
}
