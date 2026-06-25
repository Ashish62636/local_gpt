import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { model, messages, options, system } = await req.json();

    if (!model || !messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters: model and messages are required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Prepare payload for Ollama
    const payload = {
      model,
      messages,
      stream: true,
      options: {
        temperature: options?.temperature ?? 0.7,
        top_k: options?.top_k ?? 40,
        top_p: options?.top_p ?? 0.9,
      },
      ...(system ? { system } : {}),
    };

    const ollamaResponse = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      throw new Error(`Ollama API error (${ollamaResponse.status}): ${errorText}`);
    }

    // Directly return Ollama's readable stream to the client
    return new Response(ollamaResponse.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Error in /api/chat proxy:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to connect to local Ollama inference server.",
        details: error?.message || String(error),
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
