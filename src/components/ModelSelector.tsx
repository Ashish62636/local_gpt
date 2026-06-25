"use client";

import React from "react";
import { RefreshCw, Database } from "lucide-react";
import { OllamaModel } from "@/types";

interface ModelSelectorProps {
  models: OllamaModel[];
  selectedModel: string;
  onSelectModel: (model: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export default function ModelSelector({
  models,
  selectedModel,
  onSelectModel,
  onRefresh,
  isLoading,
}: ModelSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Icon */}
      <Database className="h-4 w-4 text-zinc-500 hidden sm:block" />

      {/* Select Box */}
      <div className="relative">
        <select
          value={selectedModel}
          onChange={(e) => onSelectModel(e.target.value)}
          disabled={isLoading}
          className="h-9 w-44 sm:w-56 appearance-none rounded-xl border border-zinc-800 bg-zinc-900 px-3 pr-8 text-xs font-semibold text-zinc-200 transition-all hover:bg-zinc-850 hover:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700 disabled:opacity-50 cursor-pointer"
        >
          {models.length === 0 ? (
            <option value="">No models detected</option>
          ) : (
            models.map((model) => (
              <option key={model.name} value={model.name}>
                {model.name} ({(model.size / (1024 * 1024 * 1024)).toFixed(2)} GB)
              </option>
            ))
          )}
        </select>
        {/* Custom Chevron Indicator */}
        <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-zinc-500">
          <svg
            className="h-3 w-3 fill-current"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
          >
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>

      {/* Refresh Action */}
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 focus:outline-none transition-all disabled:opacity-50"
        title="Reload models list"
        aria-label="Reload model list"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
      </button>
    </div>
  );
}
