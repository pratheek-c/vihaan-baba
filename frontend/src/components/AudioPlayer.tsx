/**
 * Audio Player Component
 *
 * Invisible component that handles TTS audio playback.
 * Exposes amplitude data for lip-sync animation.
 */


import { useEffect, useRef, useCallback } from "react";
import { playBase64Audio, speakWithBrowserTTS } from "../lib/audio";

interface AudioPlayerProps {
  audioBase64: string | null;
  text?: string;
  onPlaybackStart: () => void;
  onPlaybackEnd: () => void;
  onAmplitudeGetter: (getter: (() => number) | null) => void;
}

export default function AudioPlayer({
  audioBase64,
  text,
  onPlaybackStart,
  onPlaybackEnd,
  onAmplitudeGetter,
}: AudioPlayerProps) {
  const getAmplitudeRef = useRef<(() => number) | null>(null);

  useEffect(() => {
    if (!audioBase64 && !text) return;

    const playAudio = async () => {
      onPlaybackStart();

      if (audioBase64) {
        try {
          const { getAmplitude, promise } = playBase64Audio(audioBase64);
          getAmplitudeRef.current = getAmplitude;
          onAmplitudeGetter(getAmplitude);
          await promise;
        } catch (err) {
          console.error("Audio playback failed, falling back to browser TTS:", err);
          if (text) {
            await speakWithBrowserTTS(text);
          }
        }
      } else if (text) {
        // Fallback to browser TTS
        await speakWithBrowserTTS(text);
      }

      getAmplitudeRef.current = null;
      onAmplitudeGetter(null);
      onPlaybackEnd();
    };

    playAudio();
  }, [audioBase64, text, onPlaybackStart, onPlaybackEnd, onAmplitudeGetter]);

  // This component renders nothing visible
  return null;
}
