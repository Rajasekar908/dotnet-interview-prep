"use client";

import { LanguageMode } from "@/types/interview";

let currentUtterance: SpeechSynthesisUtterance | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  } catch {
    // Ignore speech synthesis errors
  }
}

function pickBestVoice(langMode: "en" | "tanglish"): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (langMode === "tanglish") {
    // Indian English pronounces Tanglish / Tamil-phonetic words naturally
    const inVoice =
      voices.find((v) => v.lang.toLowerCase().includes("en-in")) ||
      voices.find((v) => v.lang.toLowerCase().includes("ta-in"));
    if (inVoice) return inVoice;
  }

  return (
    voices.find((v) => v.lang.toLowerCase() === "en-in") ||
    voices.find((v) => v.lang.toLowerCase() === "en-us") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
    voices[0]
  );
}

export function speakText(
  text: string,
  options?: {
    rate?: number;
    lang?: "en" | "tanglish";
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported() || !text.trim()) {
    options?.onEnd?.();
    return;
  }

  stopSpeech();

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice(options?.lang ?? "en");
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = options?.lang === "tanglish" ? "en-IN" : "en-US";
    }

    // Clamp rate to safe browser range [0.5, 2.0]
    utterance.rate = Math.min(2, Math.max(0.5, options?.rate ?? 1));
    utterance.pitch = 1;

    utterance.onend = () => {
      if (currentUtterance === utterance) {
        currentUtterance = null;
      }
      options?.onEnd?.();
    };
    utterance.onerror = () => {
      if (currentUtterance === utterance) {
        currentUtterance = null;
      }
      options?.onError?.();
    };

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onError?.();
  }
}

export function getSpokenTextForMode(
  enText: string,
  tanglishText: string,
  mode: LanguageMode,
  preferredAudioLang: "en" | "tanglish" = "tanglish"
): { text: string; lang: "en" | "tanglish" } {
  if (mode === "en") return { text: enText, lang: "en" };
  if (mode === "tanglish") return { text: tanglishText, lang: "tanglish" };
  return preferredAudioLang === "tanglish"
    ? { text: tanglishText, lang: "tanglish" }
    : { text: enText, lang: "en" };
}
