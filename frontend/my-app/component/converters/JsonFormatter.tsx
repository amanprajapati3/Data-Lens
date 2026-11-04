"use client";

import { useState } from "react";
import { Check, Copy, Minimize2, Sparkles, Trash2 } from "lucide-react";

const SAMPLE_JSON = `{
  "name": "Data Lens",
  "tools": ["JSON formatter", "CSV converter"],
  "available": true
}`;

const paneClass =
  "flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const paneHeaderClass =
  "flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60";
const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";
const primaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-950";

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [copied, setCopied] = useState(false);

  const transform = (compact: boolean) => {
    try {
      const parsed: unknown = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, compact ? undefined : 2));
      setMessage("Valid JSON");
      setIsError(false);
      setCopied(false);
    } catch (error) {
      setOutput("");
      setMessage(error instanceof Error ? error.message : "Invalid JSON");
      setIsError(true);
      setCopied(false);
    }
  };

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setMessage("Copied to clipboard");
      setIsError(false);
    } catch {
      setMessage("Could not copy to clipboard. Check your browser permissions.");
      setIsError(true);
    }
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setMessage(null);
    setCopied(false);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={primaryButtonClass} onClick={() => transform(false)}>
          <Sparkles aria-hidden="true" size={16} />
          Format
        </button>
        <button className={buttonClass} onClick={() => transform(true)}>
          <Minimize2 aria-hidden="true" size={16} />
          Minify
        </button>
        <button
          className={buttonClass}
          onClick={() => {
            setInput(SAMPLE_JSON);
            setOutput("");
            setMessage(null);
            setCopied(false);
          }}
        >
          Load sample
        </button>
        <button className={buttonClass} onClick={clear}>
          <Trash2 aria-hidden="true" size={16} />
          Clear
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={paneClass}>
          <div className={paneHeaderClass}>
            <label htmlFor="json-input" className="text-sm font-semibold">
              JSON input
            </label>
          </div>
          <textarea
            id="json-input"
            className="min-h-[22rem] w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-200 dark:placeholder:text-zinc-600"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setOutput("");
              setMessage(null);
              setCopied(false);
            }}
            placeholder='Paste JSON here, for example { "name": "Data Lens" }'
            spellCheck={false}
          />
        </div>

        <div className={paneClass}>
          <div className={paneHeaderClass}>
            <span className="text-sm font-semibold">Result</span>
            <button
              className={buttonClass}
              onClick={copyOutput}
              disabled={!output}
              aria-label={copied ? "Copied result" : "Copy result"}
            >
              {copied ? (
                <Check aria-hidden="true" size={16} />
              ) : (
                <Copy aria-hidden="true" size={16} />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="min-h-[22rem] overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
            {output || (
              <span className="text-zinc-400 dark:text-zinc-600">
                Your formatted JSON will appear here.
              </span>
            )}
          </pre>
        </div>
      </div>

      {message && (
        <p
          role="status"
          className={`text-sm ${isError ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}
        >
          {message}
        </p>
      )}
    </section>
  );
}
