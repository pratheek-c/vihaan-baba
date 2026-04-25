/**
 * Audio Player Utility
 *
 * Manages TTS audio playback with amplitude analysis
 * for lip-sync animation. Uses Web Audio API to:
 * - Play base64-encoded audio from the Worker
 * - Analyze real-time amplitude for avatar mouth movement
 */

let audioContext: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let currentSource: AudioBufferSourceNode | null = null;

/**
 * Get or create the shared AudioContext and AnalyserNode
 */
function getAudioContext(): {
  ctx: AudioContext;
  analyserNode: AnalyserNode;
} {
  if (!audioContext) {
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
  }
  return { ctx: audioContext, analyserNode: analyser! };
}

/**
 * Stop any currently playing audio
 */
export function stopAudio(): void {
  if (currentSource) {
    try {
      currentSource.stop();
    } catch {
      // Source may have already stopped
    }
    currentSource = null;
  }
}

/**
 * Create a WAV header for raw 16-bit PCM audio data.
 * The Workers AI TTS model may return raw PCM without headers.
 */
function createWavBuffer(
  pcmData: Uint8Array,
  sampleRate: number = 24000,
  numChannels: number = 1,
  bitsPerSample: number = 16
): ArrayBuffer {
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmData.length;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, "RIFF");
  view.setUint32(4, totalSize - 8, true);
  writeString(view, 8, "WAVE");

  // fmt sub-chunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true); // Sub-chunk size (16 for PCM)
  view.setUint16(20, 1, true); // Audio format (1 = PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data sub-chunk
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);

  // Copy PCM data
  const result = new Uint8Array(buffer);
  result.set(pcmData, headerSize);

  return buffer;
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * Check if an ArrayBuffer starts with a RIFF/WAV header
 */
function isWavFile(data: Uint8Array): boolean {
  return (
    data.length > 4 &&
    data[0] === 0x52 && // 'R'
    data[1] === 0x49 && // 'I'
    data[2] === 0x46 && // 'F'
    data[3] === 0x46    // 'F'
  );
}

/**
 * Play a base64-encoded audio buffer and return
 * amplitude getter for lip sync.
 */
export function playBase64Audio(
  base64Audio: string
): {
  getAmplitude: () => number;
  promise: Promise<void>;
} {
  stopAudio();

  const { ctx, analyserNode } = getAudioContext();

  // Decode base64 to Uint8Array
  const binaryString = atob(base64Audio);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // If raw PCM (no WAV header), wrap it with a WAV header
  let arrayBuffer: ArrayBuffer;
  if (isWavFile(bytes)) {
    arrayBuffer = bytes.buffer;
  } else {
    console.log("[Audio] Raw PCM detected, wrapping with WAV header");
    arrayBuffer = createWavBuffer(bytes);
  }

  let resolvePlayback: () => void;
  const promise = new Promise<void>((resolve) => {
    resolvePlayback = resolve;
  });

  const tryDecode = (buf: ArrayBuffer, sampleRate?: number) => {
    ctx.decodeAudioData(
      buf,
      (audioBuffer) => {
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        currentSource = source;

        // Connect: source -> analyser -> destination (speakers)
        source.connect(analyserNode);
        analyserNode.connect(ctx.destination);

        source.onended = () => {
          currentSource = null;
          resolvePlayback();
        };

        source.start(0);
      },
      (err) => {
        // If first attempt fails with wrapped PCM, try different sample rate
        if (!sampleRate) {
          console.warn("[Audio] Decode failed, trying with 22050 Hz sample rate");
          const retryBuf = createWavBuffer(bytes, 22050);
          tryDecode(retryBuf, 22050);
        } else if (sampleRate === 22050) {
          console.warn("[Audio] Decode failed, trying with 16000 Hz sample rate");
          const retryBuf = createWavBuffer(bytes, 16000);
          tryDecode(retryBuf, 16000);
        } else {
          console.error("[Audio] All decode attempts failed:", err);
          resolvePlayback();
        }
      }
    );
  };

  tryDecode(arrayBuffer);

  return {
    getAmplitude: () => {
      if (!analyserNode) return 0;
      const dataArray = new Uint8Array(analyserNode.frequencyBinCount);
      analyserNode.getByteFrequencyData(dataArray);
      const average =
        dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      // Normalize to 0-1 range (typical max ~128 for speech)
      return Math.min(average / 100, 1);
    },
    promise,
  };
}

/**
 * Play text as speech using the browser's built-in TTS
 * (fallback when no audio from worker)
 */
export function speakWithBrowserTTS(
  text: string
): Promise<void> {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) {
      resolve();
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.3; // Higher pitch for child-like voice
    utterance.volume = 0.8;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
}
