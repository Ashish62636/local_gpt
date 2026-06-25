"use client";

import React, { useRef, KeyboardEvent } from "react";
import { ArrowUp, StopCircle } from "lucide-react";

interface ChatInputProps {
  input: string;
  setInput: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isGenerating: boolean;
  onStop: () => void;
  isOllamaOnline: boolean;
}

export default function ChatInput({
  input,
  setInput,
  onSubmit,
  isGenerating,
  onStop,
  isOllamaOnline,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter, line break on Shift+Enter
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isGenerating && isOllamaOnline) {
        onSubmit(e);
      }
    }
  };

  return (
    <div className="border-t border-zinc-900 bg-zinc-950/40 p-4 md:p-6">
      <form onSubmit={onSubmit} className="mx-auto max-w-3xl relative">
        <div className="relative flex items-end rounded-2xl border border-zinc-800 bg-zinc-900 shadow-xl focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-700 transition-all duration-150">
          
          {/* Input field */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              !isOllamaOnline
                ? "Ollama is offline. Connect daemon to start chatting..."
                : "Ask Gemma anything... (Enter to send, Shift+Enter for new line)"
            }
            disabled={!isOllamaOnline}
            className="flex-1 max-h-48 min-h-[52px] bg-transparent pl-4 pr-16 py-3.5 text-sm text-zinc-150 placeholder-zinc-500 focus:outline-none resize-none scrollbar-none disabled:opacity-50"
          />

          {/* Action Trigger inside input wrapper */}
          <div className="absolute right-3 bottom-2.5">
            {isGenerating ? (
              <button
                type="button"
                onClick={onStop}
                className="flex h-7.5 w-7.5 items-center justify-center rounded-xl bg-zinc-800 text-rose-400 border border-zinc-700/60 hover:bg-zinc-750 transition-all focus:outline-none"
                title="Stop generation"
              >
                <StopCircle className="h-4.5 w-4.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || !isOllamaOnline}
                className="flex h-7.5 w-7.5 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-all focus:outline-none disabled:bg-zinc-800 disabled:text-zinc-600 disabled:border-transparent"
                title="Send message"
              >
                <ArrowUp className="h-4.5 w-4.5 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
