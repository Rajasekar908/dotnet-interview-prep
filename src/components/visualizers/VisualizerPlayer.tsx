"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Captions,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LanguageMode, VisualizerStep } from "@/types/interview";
import { CodeBlock } from "@/components/CodeBlock";
import {
  getSpokenTextForMode,
  isSpeechSupported,
  speakText,
  stopSpeech,
} from "@/utils/speech";

interface VisualizerPlayerProps {
  title: string;
  steps: VisualizerStep[];
  code: string;
  codeTitle?: string;
  languageMode: LanguageMode;
  headerActions?: React.ReactNode;
  children: (currentStep: VisualizerStep) => React.ReactNode;
}

const SPEEDS = [0.5, 1, 1.5, 2] as const;

export function VisualizerPlayer({
  title,
  steps,
  code,
  codeTitle = "Program.cs",
  languageMode,
  headerActions,
  children,
}: VisualizerPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [preferredAudioLang, setPreferredAudioLang] = useState<"en" | "tanglish">("tanglish");

  const speechSupported = isSpeechSupported();
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Reset when steps change
  useEffect(() => {
    stopSpeech();
    setStepIndex(0);
    setIsPlaying(false);
  }, [steps]);

  // Stop speech on unmount
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];

  // Video + Audio playback loop:
  // If audio is enabled & supported while playing, speak the step caption and advance when speech finishes
  // (after at least a short minimum delay). If audio is muted, advance on durationMs / speed.
  useEffect(() => {
    if (!isPlaying) {
      stopSpeech();
      return;
    }

    let cancelled = false;

    const advanceToNext = () => {
      if (cancelled || !isPlayingRef.current) return;
      if (stepIndex >= steps.length - 1) {
        setIsPlaying(false);
      } else {
        setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
      }
    };

    if (audioEnabled && speechSupported) {
      const { text, lang } = getSpokenTextForMode(
        currentStep.captionEn,
        currentStep.captionTanglish,
        languageMode,
        preferredAudioLang
      );

      let speechDone = false;
      let minTimerDone = false;

      const tryAdvance = () => {
        if (speechDone && minTimerDone) {
          advanceToNext();
        }
      };

      const minTimer = setTimeout(() => {
        minTimerDone = true;
        tryAdvance();
      }, Math.max(900, currentStep.durationMs / speed));

      speakText(text, {
        rate: speed,
        lang,
        onEnd: () => {
          speechDone = true;
          tryAdvance();
        },
        onError: () => {
          speechDone = true;
          tryAdvance();
        },
      });

      return () => {
        cancelled = true;
        clearTimeout(minTimer);
        stopSpeech();
      };
    }

    const timeout = setTimeout(() => {
      advanceToNext();
    }, currentStep.durationMs / speed);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [
    isPlaying,
    stepIndex,
    speed,
    audioEnabled,
    speechSupported,
    languageMode,
    preferredAudioLang,
    currentStep.captionEn,
    currentStep.captionTanglish,
    currentStep.durationMs,
    steps.length,
  ]);

  const speakCurrentStepOnce = (idx: number) => {
    if (!audioEnabled || !speechSupported) return;
    const step = steps[idx];
    if (!step) return;
    const { text, lang } = getSpokenTextForMode(
      step.captionEn,
      step.captionTanglish,
      languageMode,
      preferredAudioLang
    );
    speakText(text, { rate: speed, lang });
  };

  const handleReset = () => {
    stopSpeech();
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    const next = Math.max(0, stepIndex - 1);
    setStepIndex(next);
    speakCurrentStepOnce(next);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    const next = Math.min(steps.length - 1, stepIndex + 1);
    setStepIndex(next);
    speakCurrentStepOnce(next);
  };

  const togglePlay = () => {
    if (stepIndex >= steps.length - 1 && !isPlaying) {
      setStepIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const flowBadge = () => {
    if (currentStep.flowDirection === "short-circuit") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
          <ShieldAlert className="w-3 h-3" />
          SHORT-CIRCUIT (401)
        </span>
      );
    }
    if (currentStep.flowDirection === "response") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
          <ArrowLeft className="w-3 h-3" />
          RESPONSE FLOW
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30">
        <ArrowRight className="w-3 h-3" />
        REQUEST FLOW
      </span>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 rounded-full bg-violet-500 animate-pulse" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h4>
          {flowBadge()}
        </div>
        {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
      </div>

      {/* Main Split: Animated Diagram + Synced Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-3 sm:p-4">
          {children(currentStep)}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center">
          <CodeBlock
            code={code}
            highlightedLines={currentStep.highlightedCodeLines}
            title={codeTitle}
          />
        </div>
      </div>

      {/* Language-Synced Captions */}
      <div className="mx-4 mb-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/80 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Captions className="w-3.5 h-3.5 text-violet-500" />
            <span>
              Step {stepIndex + 1} of {steps.length} — Live Caption &amp; Audio
            </span>
          </div>

          {speechSupported && (
            <button
              type="button"
              onClick={() => speakCurrentStepOnce(stepIndex)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen to Step</span>
            </button>
          )}
        </div>

        {languageMode === "en" && (
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            {currentStep.captionEn}
          </p>
        )}
        {languageMode === "tanglish" && (
          <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
            {currentStep.captionTanglish}
          </p>
        )}
        {languageMode === "side-by-side" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm leading-relaxed">
            <div>
              <span className="text-[10px] font-bold uppercase text-violet-600 dark:text-violet-400 block mb-0.5">
                English
              </span>
              <p className="text-slate-800 dark:text-slate-100">
                {currentStep.captionEn}
              </p>
            </div>
            <div className="md:border-l md:border-slate-300 dark:md:border-slate-800 md:pl-3">
              <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400 block mb-0.5">
                Tanglish
              </span>
              <p className="text-slate-800 dark:text-amber-100">
                {currentStep.captionTanglish}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Video-Style Transport Controls */}
      <div className="px-4 pb-4 pt-1 flex flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 w-10">
            {stepIndex + 1}/{steps.length}
          </span>
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={stepIndex}
            onChange={(e) => {
              setIsPlaying(false);
              const next = Number(e.target.value);
              setStepIndex(next);
              speakCurrentStepOnce(next);
            }}
            className="w-full accent-violet-600 cursor-pointer h-1.5 rounded-lg bg-slate-200 dark:bg-slate-800"
            aria-label="Timeline scrubber"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              title="Reset"
              aria-label="Reset animation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleStepBack}
              disabled={stepIndex === 0}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors"
              title="Step Back"
              aria-label="Previous step"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleStepForward}
              disabled={stepIndex >= steps.length - 1}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors"
              title="Step Forward"
              aria-label="Next step"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {/* Audio Narration Toggle */}
            {speechSupported && (
              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => {
                    if (audioEnabled) stopSpeech();
                    setAudioEnabled((p) => !p);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    audioEnabled
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300"
                      : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                  }`}
                  title={audioEnabled ? "Mute audio narration" : "Enable audio narration"}
                >
                  {audioEnabled ? (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Audio ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span className="hidden sm:inline">Muted</span>
                    </>
                  )}
                </button>

                {audioEnabled && languageMode === "side-by-side" && (
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPreferredAudioLang("en")}
                      className={`px-2 py-1 rounded-md font-medium ${
                        preferredAudioLang === "en"
                          ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300"
                          : "text-slate-500"
                      }`}
                    >
                      Voice: EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreferredAudioLang("tanglish")}
                      className={`px-2 py-1 rounded-md font-medium ${
                        preferredAudioLang === "tanglish"
                          ? "bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300"
                          : "text-slate-500"
                      }`}
                    >
                      Voice: Tanglish
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-1.5">
              Speed
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded-md text-xs font-mono transition-colors ${
                  speed === s
                    ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300 font-semibold shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
