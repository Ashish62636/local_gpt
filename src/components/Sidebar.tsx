"use client";

import React from "react";
import { MessageSquare, Plus, Trash2, X, Terminal, Server } from "lucide-react";
import { ChatSession } from "@/types";

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
  onDeleteSession: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isOllamaOnline: boolean;
  activeModel: string;
}

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  isOpen,
  onClose,
  isOllamaOnline,
  activeModel,
}: SidebarProps) {
  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-zinc-800 bg-zinc-950 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header logo */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-900 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-semibold text-zinc-50 leading-tight text-sm">Gemma Local</h1>
              <p className="text-[10px] text-zinc-500 font-mono">Ollama+Gemma3</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action: New Chat */}
        <div className="p-4">
          <button
            onClick={() => {
              onCreateSession();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 shadow-sm transition-all hover:bg-zinc-800 hover:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            <span>New Session</span>
          </button>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin scrollbar-thumb-zinc-800">
          <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
            Recent Conversations
          </div>
          {sessions.length === 0 ? (
            <div className="px-3 py-4 text-xs text-zinc-600 font-sans italic">
              No conversations yet
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  className={`group relative flex items-center rounded-xl px-3 py-2.5 transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "bg-zinc-900 text-emerald-400 border border-zinc-800"
                      : "text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200 border border-transparent"
                  }`}
                  onClick={() => {
                    onSelectSession(session.id);
                    onClose();
                  }}
                >
                  <MessageSquare className={`mr-2.5 h-4.5 w-4.5 flex-shrink-0 ${isActive ? "text-emerald-400" : "text-zinc-500"}`} />
                  <span className="truncate text-sm font-medium flex-1 pr-6">
                    {session.title || "Untitled Chat"}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-600 opacity-0 transition-opacity hover:bg-zinc-800 hover:text-rose-400 group-hover:opacity-100 focus:opacity-100"
                    title="Delete Chat"
                    aria-label="Delete chat session"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Connection status footer */}
        <div className="border-t border-zinc-900 bg-zinc-950/40 p-4">
          <div className="flex flex-col gap-2 rounded-xl border border-zinc-900 bg-zinc-900/30 p-3">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-zinc-500" />
              <span className="text-xs font-medium text-zinc-400">Ollama Daemon</span>
              <div
                className={`ml-auto h-2 w-2 rounded-full ring-4 ${
                  isOllamaOnline
                    ? "bg-emerald-500 ring-emerald-500/20 animate-pulse"
                    : "bg-rose-500 ring-rose-500/20"
                }`}
                title={isOllamaOnline ? "Online" : "Offline"}
              />
            </div>
            <div className="flex flex-col gap-0.5 text-[11px] font-mono text-zinc-500">
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={isOllamaOnline ? "text-emerald-400 font-medium" : "text-rose-400 font-medium"}>
                  {isOllamaOnline ? "Connected" : "Disconnected"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Model:</span>
                <span className="truncate text-zinc-300 font-medium max-w-[120px]" title={activeModel}>
                  {activeModel || "None Selected"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
