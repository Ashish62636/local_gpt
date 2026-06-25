import { NextResponse } from "next/server";

export async function GET() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 seconds timeout

    const response = await fetch("http://localhost:11434/api/tags", {
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Ollama responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error fetching models from Ollama:", error);
    return NextResponse.json(
      {
        error: "Ollama is offline or unreachable. Please make sure Ollama is running locally on port 11434.",
        details: error?.message || String(error),
      },
      { status: 503 }
    );
  }
}
