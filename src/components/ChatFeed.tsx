"use client";

import React, { useEffect, useRef } from "react";
import { Message } from "@/types";
import MessageBubble from "./MessageBubble";
import { Terminal, ShieldAlert } from "lucide-react";

interface ChatFeedProps {
  messages: Message[];
  isGenerating: boolean;
  activeModelName: string;
}

export default function ChatFeed({
  messages,
  isGenerating,
  activeModelName,
}: ChatFeedProps) {
  const feedEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return <WelcomeView modelName={activeModelName} />;
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-zinc-900/40 scrollbar-thin scrollbar-thumb-zinc-800">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {/* Typing Indicator */}
      {isGenerating && (
        <div className="flex w-full gap-4 py-6 px-4 md:px-6 border-b bg-zinc-900/20 border-zinc-900/60">
          <div className="flex-shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md">
              <Terminal className="h-4.5 w-4.5 animate-pulse" />
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                Gemma 3 Local
              </span>
              <span className="text-[10px] font-mono text-zinc-600">generating...</span>
            </div>
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-800/40" />
              <div className="h-4 w-4/6 animate-pulse rounded bg-zinc-800/40" />
              <div className="h-4 w-2/6 animate-pulse rounded bg-zinc-800/40" />
            </div>
          </div>
        </div>
      )}

      {/* Anchor for Auto Scroll */}
      <div ref={feedEndRef} />
    </div>
  );
}

function WelcomeView({ modelName }: { modelName: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center select-none py-12">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg">
        <Terminal className="h-7.5 w-7.5" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-sans sm:text-2xl">
        Gemma 3 Local Inference
      </h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-500 leading-normal">
        Your conversation is 100% private. Ollama processes all tokens on your local machine.
      </p>

      {modelName ? (
        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-zinc-800/80 bg-zinc-900/40 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Active: {modelName}</span>
        </div>
      ) : (
        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-rose-950 bg-rose-950/20 px-3 py-1 font-mono text-[11px] font-semibold text-rose-400">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>No local model selected</span>
        </div>
      )}
    </div>
  );
}
