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

export type JsonToolMode = "format" | "validate" | "minify";

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  return `${(bytes / 1024).toFixed(2)} KB`;
}

function getJsonErrorMessage(error: unknown, input: string) {
  if (!(error instanceof Error)) {
    return "Invalid JSON";
  }

  const positionMatch = error.message.match(/position\s+(\d+)/i);
  if (!positionMatch) {
    return error.message;
  }

  const position = Math.min(Number(positionMatch[1]), input.length);
  const precedingLines = input.slice(0, position).split("\n");
  const line = precedingLines.length;
  const column = precedingLines[precedingLines.length - 1].length + 1;
  return `Invalid JSON at line ${line}, column ${column}. ${error.message}`;
}

export default function JsonFormatter({
  mode = "format",
}: {
  mode?: JsonToolMode;
}) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [copied, setCopied] = useState(false);

  const processJson = (action: "format" | "validate" | "minify") => {
    try {
      const parsed: unknown = JSON.parse(input);
      const result = JSON.stringify(
        parsed,
        null,
        action === "minify" ? undefined : 2,
      );
      setOutput(result);
      if (action === "validate") {
        setMessage("Valid JSON. No syntax errors found.");
      } else if (action === "minify") {
        const inputBytes = new Blob([input]).size;
        const outputBytes = new Blob([result]).size;
        const reducedBytes = inputBytes - outputBytes;
        setMessage(
          reducedBytes > 0
            ? `Reduced from ${formatBytes(inputBytes)} to ${formatBytes(outputBytes)} (${Math.round((reducedBytes / inputBytes) * 100)}% smaller).`
            : `Minified output: ${formatBytes(outputBytes)}. No size reduction for this input.`,
        );
      } else {
        setMessage("JSON formatted successfully.");
      }
      setIsError(false);
      setCopied(false);
    } catch (error) {
      setOutput("");
      setMessage(getJsonErrorMessage(error, input));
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
        {mode === "format" && (
          <button
            className={primaryButtonClass}
            onClick={() => processJson("format")}
          >
            <Sparkles aria-hidden="true" size={16} />
            Format
          </button>
        )}
        {mode === "format" || mode === "minify" ? (
          <button
            className={mode === "minify" ? primaryButtonClass : buttonClass}
            onClick={() => processJson("minify")}
          >
            <Minimize2 aria-hidden="true" size={16} />
            Minify
          </button>
        ) : (
          <button
            className={primaryButtonClass}
            onClick={() => processJson("validate")}
          >
            <Check aria-hidden="true" size={16} />
            Validate JSON
          </button>
        )}
        <button
          className={buttonClass}
          onClick={() => {
            setInput(SAMPLE_JSON);
            setOutput("");
            setMessage(null);
            setCopied(false);
            setIsError(false);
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
              setIsError(false);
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
                {mode === "validate"
                  ? "Validated JSON will appear here."
                  : mode === "minify"
                    ? "Your minified JSON will appear here."
                    : "Your formatted JSON will appear here."}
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
