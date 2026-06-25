"use client";

import React from "react";
import { User, Terminal } from "lucide-react";
import { Message } from "@/types";
import MarkdownRenderer from "./MarkdownRenderer";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full gap-4 py-6 px-4 md:px-6 border-b transition-all duration-150 ${
        isUser
          ? "bg-zinc-950/20 border-zinc-900/40"
          : "bg-zinc-900/20 border-zinc-900/60"
      }`}
    >
      {/* Avatar Container */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800 text-zinc-300 border border-zinc-700/50 shadow-inner">
            <User className="h-4.5 w-4.5" />
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md">
            <Terminal className="h-4.5 w-4.5" />
          </div>
        )}
      </div>

      {/* Message Content */}
      <div className="flex-1 space-y-1 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            {isUser ? "You" : "Gemma 3 Local"}
          </span>
          <span className="text-[10px] font-mono text-zinc-600">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        </div>

        {/* Content Body */}
        <div className="text-zinc-200">
          {isUser ? (
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-200 font-sans">
              {message.content}
            </p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>
      </div>
    </div>
  );
}
