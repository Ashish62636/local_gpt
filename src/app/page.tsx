"use client";

import React, { useState, useEffect, useRef } from "react";
import { Menu, Sliders, MessageSquareOff } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import ChatFeed from "@/components/ChatFeed";
import ChatInput from "@/components/ChatInput";
import ParameterPanel from "@/components/ParameterPanel";
import ModelSelector from "@/components/ModelSelector";
import { ChatSession, Message, OllamaModel } from "@/types";

export default function Page() {
  // State variables
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [isOllamaOnline, setIsOllamaOnline] = useState<boolean>(false);
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);
  
  const [input, setInput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  // Navigation states
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isParamPanelOpen, setIsParamPanelOpen] = useState<boolean>(true);

  // References
  const abortControllerRef = useRef<AbortController | null>(null);

  // 1. Initial Load: load sessions from localStorage and fetch models
  useEffect(() => {
    // Load sessions from localStorage
    const saved = localStorage.getItem("gemma_sessions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ChatSession[];
        setSessions(parsed);
        if (parsed.length > 0) {
          setActiveSessionId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse saved sessions", e);
      }
    }
    
    // Fetch models list
    fetchModels();
  }, []);

  // 2. Fetch models from proxy
  const fetchModels = async () => {
    setIsLoadingModels(true);
    try {
      const res = await fetch("/api/models");
      if (!res.ok) throw new Error("Models endpoint returned error");
      
      const data = await res.json();
      const modelList = (data.models || []) as OllamaModel[];
      
      setModels(modelList);
      setIsOllamaOnline(true);

      // Automatically select default model if none selected
      if (modelList.length > 0 && !selectedModel) {
        // Prefer gemma3:4b or gemma3-gpu:latest, else first model
        const preferred = modelList.find(m => m.name.includes("gemma3")) || modelList[0];
        setSelectedModel(preferred.name);
      }
    } catch (e) {
      console.error(e);
      setIsOllamaOnline(false);
      setModels([]);
    } finally {
      setIsLoadingModels(false);
    }
  };

  // 3. Save sessions to localStorage whenever they change
  const saveSessions = (updatedSessions: ChatSession[]) => {
    setSessions(updatedSessions);
    localStorage.setItem("gemma_sessions", JSON.stringify(updatedSessions));
  };

  // 4. Create new chat session
  const handleCreateSession = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      createdAt: Date.now(),
      lastModified: Date.now(),
      model: selectedModel || "gemma3:4b",
      systemPrompt: "You are a helpful, respectful, and honest assistant.",
      temperature: 0.7,
      top_p: 0.9,
    };

    saveSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  // 5. Select session
  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    const session = sessions.find(s => s.id === id);
    if (session && session.model) {
      setSelectedModel(session.model);
    }
  };

  // 6. Delete session
  const handleDeleteSession = (id: string) => {
    const filtered = sessions.filter(s => s.id !== id);
    saveSessions(filtered);

    if (activeSessionId === id) {
      if (filtered.length > 0) {
        setActiveSessionId(filtered[0].id);
      } else {
        setActiveSessionId(null);
      }
    }
  };

  // Get active session
  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  // 7. Update active session properties (systemPrompt, temp, top_p, model)
  const updateActiveSession = (updates: Partial<ChatSession>) => {
    if (!activeSessionId) return;
    const updated = sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          ...updates,
          lastModified: Date.now(),
        };
      }
      return s;
    });
    saveSessions(updated);
  };

  // Helpers for ParameterPanel
  const setSystemPrompt = (prompt: string) => updateActiveSession({ systemPrompt: prompt });
  const setTemperature = (temp: number) => updateActiveSession({ temperature: temp });
  const setTopP = (val: number) => updateActiveSession({ top_p: val });
  const setTopK = (val: number) => updateActiveSession({ top_k: val });

  // 8. Submit Chat Prompt
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isGenerating || !isOllamaOnline) return;

    let currentSessionId = activeSessionId;
    let currentSessions = [...sessions];

    // Create session if none active
    if (!currentSessionId) {
      const newSession: ChatSession = {
        id: crypto.randomUUID(),
        title: input.trim().substring(0, 30) + (input.length > 30 ? "..." : ""),
        messages: [],
        createdAt: Date.now(),
        lastModified: Date.now(),
        model: selectedModel || "gemma3:4b",
        systemPrompt: "You are a helpful, respectful, and honest assistant.",
        temperature: 0.7,
        top_p: 0.9,
      };
      currentSessions = [newSession, ...currentSessions];
      currentSessionId = newSession.id;
      // Temporarily write to state synchronously so activeSession works below
      setSessions(currentSessions);
      setActiveSessionId(currentSessionId);
    }

    const sessionIndex = currentSessions.findIndex(s => s.id === currentSessionId);
    const activeSess = currentSessions[sessionIndex];

    // User Message
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    // Assistant placeholder message
    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };

    // Update active session messages
    const updatedMessages = [...activeSess.messages, userMsg, assistantMsg];
    
    // Auto rename from "New Chat" on first message
    let newTitle = activeSess.title;
    if (activeSess.title === "New Chat") {
      newTitle = userMsg.content.substring(0, 30) + (userMsg.content.length > 30 ? "..." : "");
    }

    const updatedSession = {
      ...activeSess,
      title: newTitle,
      messages: updatedMessages,
      model: selectedModel,
      lastModified: Date.now(),
    };

    const finalSessions = currentSessions.map(s => s.id === currentSessionId ? updatedSession : s);
    saveSessions(finalSessions);
    setInput("");
    setIsGenerating(true);

    // Setup Abort Controller
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      // Map messages history to pure Ollama roles { role, content }
      const history = updatedMessages.slice(0, -1).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          messages: history,
          system: activeSess.systemPrompt,
          options: {
            temperature: activeSess.temperature ?? 0.7,
            top_p: activeSess.top_p ?? 0.9,
            top_k: activeSess.top_k ?? 40,
          },
        }),
        signal: abortController.signal,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to generate stream");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No readable stream response body");

      const decoder = new TextDecoder();
      let assistantText = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const lines = buffer.split("\n");
        // Maintain last element in buffer (might be partial JSON line)
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim() === "") continue;
          try {
            const parsed = JSON.parse(line);
            const content = parsed.message?.content || "";
            assistantText += content;

            // Stream update active session messages
            setSessions(prevSessions =>
              prevSessions.map(s => {
                if (s.id === currentSessionId) {
                  return {
                    ...s,
                    messages: s.messages.map(m =>
                      m.id === assistantMsgId ? { ...m, content: assistantText } : m
                    ),
                  };
                }
                return s;
              })
            );
          } catch (e) {
            // Buffer can contain splits, ignore JSON errors for incomplete lines
          }
        }
      }

      // Final save to localStorage once complete
      setSessions(prevSessions => {
        const final = prevSessions.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              lastModified: Date.now(),
            };
          }
          return s;
        });
        localStorage.setItem("gemma_sessions", JSON.stringify(final));
        return final;
      });

    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Stream generation aborted by user.");
      } else {
        console.error("Stream generation error:", err);
        // Inject error message in assistant block
        setSessions(prevSessions => {
          const final = prevSessions.map(s => {
            if (s.id === currentSessionId) {
              return {
                ...s,
                messages: s.messages.map(m =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: `${m.content}\n\n⚠️ **Inference Error:** ${err.message || "Failed to communicate with local Ollama daemon."}`,
                      }
                    : m
                ),
              };
            }
            return s;
          });
          localStorage.setItem("gemma_sessions", JSON.stringify(final));
          return final;
        });
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // 9. Stop generation midway
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  };

  // 10. Update model selection
  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    if (activeSessionId) {
      updateActiveSession({ model });
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-150">
      {/* Sidebar Panel */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onCreateSession={handleCreateSession}
        onDeleteSession={handleDeleteSession}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isOllamaOnline={isOllamaOnline}
        activeModel={selectedModel}
      />

      {/* Main View Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Navigation Bar */}
        <header className="flex h-16 items-center justify-between border-b border-zinc-900 bg-zinc-950/80 backdrop-blur px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <span className="hidden text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono sm:inline">
              Environment: Local
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Model Selector */}
            <ModelSelector
              models={models}
              selectedModel={selectedModel}
              onSelectModel={handleModelChange}
              onRefresh={fetchModels}
              isLoading={isLoadingModels}
            />

            {/* Slider parameters toggle button */}
            <button
              onClick={() => setIsParamPanelOpen(!isParamPanelOpen)}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all focus:outline-none ${
                isParamPanelOpen
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
              title="Toggle settings panel"
              aria-label="Toggle parameter settings panel"
            >
              <Sliders className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Viewport & Prompt Input */}
        <main className="flex flex-1 overflow-hidden min-w-0">
          <div className="flex flex-1 flex-col overflow-hidden min-w-0">
            {activeSessionId ? (
              <ChatFeed
                messages={activeSession?.messages || []}
                isGenerating={isGenerating}
                activeModelName={selectedModel}
              />
            ) : (
              <WelcomePlaceholder onCreateSession={handleCreateSession} />
            )}
            
            <ChatInput
              input={input}
              setInput={setInput}
              onSubmit={handleSubmit}
              isGenerating={isGenerating}
              onStop={handleStop}
              isOllamaOnline={isOllamaOnline}
            />
          </div>

          {/* Model Parameters Panel */}
          <ParameterPanel
            systemPrompt={activeSession?.systemPrompt || ""}
            setSystemPrompt={setSystemPrompt}
            temperature={activeSession?.temperature ?? 0.7}
            setTemperature={setTemperature}
            topP={activeSession?.top_p ?? 0.9}
            setTopP={setTopP}
            topK={activeSession?.top_k ?? 40}
            setTopK={setTopK}
            isOpen={isParamPanelOpen}
            onClose={() => setIsParamPanelOpen(false)}
          />
        </main>
      </div>
    </div>
  );
}

function WelcomePlaceholder({ onCreateSession }: { onCreateSession: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center select-none py-12 bg-zinc-950">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-500">
        <MessageSquareOff className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-sans sm:text-2xl">
        No active chat session
      </h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-500 leading-normal">
        Select a conversation from the sidebar or initialize a new session to begin chatting with your local model.
      </p>
      <button
        onClick={onCreateSession}
        className="mt-6 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 focus:outline-none transition-all shadow-md"
      >
        Start Chatting
      </button>
    </div>
  );
}
