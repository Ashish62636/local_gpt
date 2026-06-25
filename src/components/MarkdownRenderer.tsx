"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split by code fences: ``` [lang] \n [code] \n ```
  // Using capture group so fences are kept in the array
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4 text-zinc-150 leading-relaxed font-sans text-[15px]">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // It's a code block
          // Extract language and actual code
          const fenceContent = part.slice(3, -3);
          const firstNewlineIndex = fenceContent.indexOf("\n");
          let language = "code";
          let code = fenceContent;

          if (firstNewlineIndex !== -1) {
            language = fenceContent.substring(0, firstNewlineIndex).trim() || "code";
            code = fenceContent.substring(firstNewlineIndex + 1);
          }

          return (
            <CodeBlock key={index} language={language} code={code.trim()} />
          );
        } else {
          // It's prose
          return <ProseBlock key={index} text={part} />;
        }
      })}
    </div>
  );
}

interface CodeBlockProps {
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 font-mono text-sm shadow-xl">
      {/* Code Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2 text-zinc-400">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs hover:bg-zinc-800 hover:text-zinc-200 transition-all duration-150 focus:outline-none"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body */}
      <div className="overflow-x-auto p-4 leading-normal text-zinc-200">
        <pre className="m-0 font-mono text-sm leading-6">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

interface ProseBlockProps {
  text: string;
}

function ProseBlock({ text }: ProseBlockProps) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let currentListItems: React.ReactNode[] = [];
  let isInsideList = false;
  let listType: "ul" | "ol" | null = null;

  const flushList = (key: string | number) => {
    if (!isInsideList) return;
    if (listType === "ul") {
      elements.push(
        <ul key={`ul-${key}`} className="list-disc pl-6 my-2 space-y-1.5 text-zinc-300">
          {currentListItems}
        </ul>
      );
    } else if (listType === "ol") {
      elements.push(
        <ol key={`ol-${key}`} className="list-decimal pl-6 my-2 space-y-1.5 text-zinc-300">
          {currentListItems}
        </ol>
      );
    }
    currentListItems = [];
    isInsideList = false;
    listType = null;
  };

  const parseInlineMarkdown = (rawText: string) => {
    // Regex for bold (**text**) and inline code (`code`)
    // We split by them to preserve React elements instead of dangerouslySetInnerHTML
    const tokenRegex = /(\*\*.*?\*\*|`.*?`)/g;
    const tokens = rawText.split(tokenRegex);

    return tokens.map((token, i) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return <strong key={i} className="font-semibold text-zinc-50">{token.slice(2, -2)}</strong>;
      }
      if (token.startsWith("`") && token.endsWith("`")) {
        return (
          <code key={i} className="rounded bg-zinc-800/60 border border-zinc-700/30 px-1.5 py-0.5 font-mono text-xs font-semibold text-rose-300 select-all">
            {token.slice(1, -1)}
          </code>
        );
      }
      return token;
    });
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // 1. Headers
    if (trimmed.startsWith("#")) {
      flushList(index);
      
      const level = trimmed.match(/^#+/)?.[0].length || 1;
      const headingText = trimmed.replace(/^#+\s*/, "");
      const parsedHeading = parseInlineMarkdown(headingText);

      if (level === 1) {
        elements.push(<h1 key={index} className="text-2xl font-bold text-zinc-50 mt-4 mb-2 tracking-tight">{parsedHeading}</h1>);
      } else if (level === 2) {
        elements.push(<h2 key={index} className="text-xl font-bold text-zinc-50 mt-4 mb-2 tracking-tight">{parsedHeading}</h2>);
      } else {
        elements.push(<h3 key={index} className="text-lg font-semibold text-zinc-50 mt-3 mb-1 tracking-tight">{parsedHeading}</h3>);
      }
      return;
    }

    // 2. Unordered List Items (- or *)
    const ulMatch = line.match(/^(\s*)([-*])\s+(.*)/);
    if (ulMatch) {
      if (!isInsideList || listType !== "ul") {
        flushList(index);
        isInsideList = true;
        listType = "ul";
      }
      currentListItems.push(
        <li key={`li-${index}`} className="leading-relaxed">
          {parseInlineMarkdown(ulMatch[3])}
        </li>
      );
      return;
    }

    // 3. Ordered List Items (1. )
    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.*)/);
    if (olMatch) {
      if (!isInsideList || listType !== "ol") {
        flushList(index);
        isInsideList = true;
        listType = "ol";
      }
      currentListItems.push(
        <li key={`li-${index}`} className="leading-relaxed">
          {parseInlineMarkdown(olMatch[3])}
        </li>
      );
      return;
    }

    // 4. Blockquotes
    if (trimmed.startsWith(">")) {
      flushList(index);
      const quoteText = trimmed.replace(/^>\s*/, "");
      elements.push(
        <blockquote key={index} className="border-l-4 border-zinc-700 bg-zinc-900/30 px-4 py-2 my-3 rounded-r-md text-zinc-400 italic">
          {parseInlineMarkdown(quoteText)}
        </blockquote>
      );
      return;
    }

    // 5. Horizontal rule
    if (trimmed === "---" || trimmed === "***") {
      flushList(index);
      elements.push(<hr key={index} className="my-4 border-zinc-800" />);
      return;
    }

    // 6. Regular paragraphs
    if (trimmed === "") {
      flushList(index);
      // Empty line acts as paragraph divider
      return;
    }

    // If it's a continuing paragraph line or text
    if (isInsideList) {
      // Append text to the last list item if it doesn't match list format (multi-line lists)
      const lastIdx = currentListItems.length - 1;
      if (lastIdx >= 0) {
        currentListItems[lastIdx] = (
          <React.Fragment key={`li-frag-${index}`}>
            {currentListItems[lastIdx]}
            {" "}
            {parseInlineMarkdown(trimmed)}
          </React.Fragment>
        );
      }
    } else {
      elements.push(
        <p key={index} className="mb-2 text-zinc-300">
          {parseInlineMarkdown(line)}
        </p>
      );
    }
  });

  // Flush any leftover lists at the end
  flushList("end");

  return <div className="space-y-2">{elements}</div>;
}
