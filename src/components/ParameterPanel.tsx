"use client";

import React from "react";
import { Sliders, X, Sparkles, AlertCircle } from "lucide-react";

interface ParameterPanelProps {
  systemPrompt: string;
  setSystemPrompt: (prompt: string) => void;
  temperature: number;
  setTemperature: (temp: number) => void;
  topP: number;
  setTopP: (val: number) => void;
  topK: number;
  setTopK: (val: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SYSTEM_PRESETS = [
  {
    name: "General Assistant",
    prompt: "You are a helpful, respectful, and honest assistant. Always answer as helpfully as possible, while being safe.",
  },
  {
    name: "Software Engineer",
    prompt: "You are an expert senior software engineer. Provide clean, efficient, and well-commented code in your responses. Explain your architecture decisions clearly.",
  },
  {
    name: "Creative Copywriter",
    prompt: "You are an expert creative writer and copywriter. Generate engaging, compelling, and stylish text with an attractive narrative voice.",
  },
  {
    name: "Concise Explainer",
    prompt: "You explain complex topics simply and concisely. Avoid jargon. Provide answers in short bullet points or brief paragraphs.",
  },
];

export default function ParameterPanel({
  systemPrompt,
  setSystemPrompt,
  temperature,
  setTemperature,
  topP,
  setTopP,
  topK,
  setTopK,
  isOpen,
  onClose,
}: ParameterPanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      <div
        className="fixed inset-0 z-40 bg-zinc-950/80 backdrop-blur-sm xl:hidden"
        onClick={onClose}
      />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-80 flex-col border-l border-zinc-800 bg-zinc-950 px-5 py-6 shadow-2xl xl:static xl:translate-x-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-950 pb-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100 font-sans">Model Parameters</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            aria-label="Close parameters panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto pt-5 space-y-6 scrollbar-none">
          {/* Preset Prompts Selector */}
          <div className="space-y-2">
            <label className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>Prompt Presets</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {SYSTEM_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setSystemPrompt(preset.prompt)}
                  className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-2 py-1.5 text-left text-[11px] font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-all truncate"
                  title={preset.prompt}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* System Prompt Input */}
          <div className="space-y-2">
            <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
              System Instruction
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Inject custom rules, behavior definitions, or context constraints..."
              className="min-h-24 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-700 resize-y text-left align-top scrollbar-none"
            />
          </div>

          {/* Temperature Slider */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
                Temperature
              </label>
              <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-400 border border-zinc-800">
                {temperature.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.5"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
            />
            <div className="flex items-center justify-between text-[10px] text-zinc-600 font-mono">
              <span>Deterministic</span>
              <span>Creative</span>
            </div>
          </div>

          {/* Top P Slider */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
                Top P (Nucleus)
              </label>
              <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-400 border border-zinc-800">
                {topP.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={topP}
              onChange={(e) => setTopP(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
            />
          </div>

          {/* Top K Slider */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
                Top K
              </label>
              <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-400 border border-zinc-800">
                {topK}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
            />
          </div>
        </div>

        {/* Info footer */}
        <div className="mt-auto rounded-xl bg-zinc-900/40 border border-zinc-900 p-3 flex gap-2.5 text-xs text-zinc-500">
          <AlertCircle className="h-4.5 w-4.5 text-zinc-600 flex-shrink-0 mt-0.5" />
          <p className="leading-normal">
            Parameters apply to the active chat session. Lower temperature returns highly structured, deterministic answers. Higher values trigger creative output variations.
          </p>
        </div>
      </aside>
    </>
  );
}
