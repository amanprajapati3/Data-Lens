"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  FileText,
  LoaderCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";

interface ConvertedDocumentResult {
  name: string;
  size: number;
  url: string;
}

type ConversionMode = "pdf-to-word" | "word-to-pdf";

interface PdfTextItem {
  str: string;
  transform: number[];
  width: number;
  fontName: string;
  hasEOL: boolean;
}

interface PdfTextRun {
  text: string;
  x: number;
  width: number;
  size: number;
  fontFamily: string;
  bold: boolean;
  italic: boolean;
}

interface PdfTextLine {
  x: number;
  y: number;
  width: number;
  size: number;
  runs: PdfTextRun[];
}

interface PdfPageText {
  width: number;
  height: number;
  lines: PdfTextLine[];
}

const MAX_DOCUMENT_SIZE = 50 * 1024 * 1024;
const MAX_PDF_PAGES = 50;
const MAX_WORD_PAGES = 100;
const DOCX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const WORD_DOCUMENT_NAMESPACE =
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const cardClass =
  "rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const primaryButtonClass =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-zinc-950";
const secondaryButtonClass =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-emerald-400 dark:focus:ring-offset-zinc-950";

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeXml(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toTwips(points: number) {
  return Math.max(0, Math.round(points * 20));
}

function createRunXml(run: PdfTextRun, prefix: string) {
  const fontFamily = escapeXml(run.fontFamily);
  const fontSize = Math.round(run.size * 2);
  const properties = [
    `<w:rFonts w:ascii="${fontFamily}" w:hAnsi="${fontFamily}"/>`,
    run.bold ? "<w:b/>" : "",
    run.italic ? "<w:i/>" : "",
    `<w:sz w:val="${fontSize}"/>`,
  ].join("");

  if (prefix === "\t") {
    return `<w:r><w:rPr>${properties}</w:rPr><w:tab/></w:r><w:r><w:rPr>${properties}</w:rPr><w:t xml:space="preserve">${escapeXml(run.text)}</w:t></w:r>`;
  }

  return `<w:r><w:rPr>${properties}</w:rPr><w:t xml:space="preserve">${escapeXml(`${prefix}${run.text}`)}</w:t></w:r>`;
}

function createLineXml(
  line: PdfTextLine,
  previousLine: PdfTextLine | undefined,
  pageWidth: number,
) {
  const right = line.x + line.width;
  const centered = Math.abs(line.x + line.width / 2 - pageWidth / 2) < 12;
  const rightAligned = right > pageWidth * 0.88 && line.x > pageWidth * 0.35;
  const alignment = centered ? "center" : rightAligned ? "right" : "left";
  const before = previousLine
    ? Math.max(0, line.y - previousLine.y - previousLine.size)
    : Math.max(0, line.y - line.size);
  const leftIndent = alignment === "left" ? toTwips(line.x) : 0;
  const paragraphProperties = `<w:pPr><w:spacing w:before="${toTwips(before)}" w:after="0" w:line="${toTwips(line.size)}" w:lineRule="exact"/>${leftIndent ? `<w:ind w:left="${leftIndent}"/>` : ""}${alignment === "left" ? "" : `<w:jc w:val="${alignment}"/>`}</w:pPr>`;

  const runs = line.runs
    .map((run, index) => {
      if (index === 0) {
        return createRunXml(run, "");
      }

      const previousRun = line.runs[index - 1];
      const gap = run.x - previousRun.x - previousRun.width;
      const prefix = gap > run.size * 1.25 ? "\t" : gap > run.size * 0.2 ? " " : "";
      return createRunXml(run, prefix);
    })
    .join("");

  return `<w:p>${paragraphProperties}${runs}</w:p>`;
}

function createDocumentXml(pages: PdfPageText[]) {
  const firstPage = pages[0];
  const body = pages
    .map((page, pageIndex) => {
      const pageBreak =
        pageIndex === 0 ? "" : '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      let previousLine: PdfTextLine | undefined;
      const pageLines = page.lines
        .map((line) => {
          const paragraph = createLineXml(line, previousLine, page.width);
          previousLine = line;
          return paragraph;
        })
        .join("");

      return `${pageBreak}${pageLines}`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${body}
    <w:sectPr>
      <w:pgSz w:w="${toTwips(firstPage.width)}" w:h="${toTwips(firstPage.height)}"/>
      <w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

async function createWordDocument(pages: PdfPageText[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );
  zip.file("word/document.xml", createDocumentXml(pages));

  return zip.generateAsync({
    type: "blob",
    mimeType: DOCX_MIME_TYPE,
    compression: "DEFLATE",
  });
}

function extractPageLayout(
  items: PdfTextItem[],
  styles: Record<string, { fontFamily: string }>,
  viewportTransform: number[],
  width: number,
  height: number,
): PdfPageText {
  const positionedItems = items
    .filter((item) => item.str.trim().length > 0)
    .map((item) => {
      const [a, b, , , originX, originY] = item.transform;
      const x =
        viewportTransform[0] * originX +
        viewportTransform[2] * originY +
        viewportTransform[4];
      const y =
        viewportTransform[1] * originX +
        viewportTransform[3] * originY +
        viewportTransform[5];
      const size = Math.max(6, Math.min(72, Math.hypot(a, b)));
      const fontFamily = styles[item.fontName]?.fontFamily || "Arial";
      const fontDescriptor = `${item.fontName} ${fontFamily}`;

      return {
        run: {
          text: item.str,
          x,
          width: item.width,
          size,
          fontFamily,
          bold: /bold|black|demi|heavy|semibold/i.test(fontDescriptor),
          italic: /italic|oblique/i.test(fontDescriptor),
        },
        y,
      };
    })
    .sort((left, right) => left.y - right.y || left.run.x - right.run.x);

  const lines: PdfTextLine[] = [];
  for (const positioned of positionedItems) {
    const currentLine = lines.findLast(
      (line) =>
        Math.abs(line.y - positioned.y) <=
        Math.max(2, Math.min(line.size, positioned.run.size) * 0.3),
    );

    if (currentLine) {
      const currentRight = currentLine.x + currentLine.width;
      const nextLeft = Math.min(currentLine.x, positioned.run.x);
      const nextRight = Math.max(
        currentRight,
        positioned.run.x + positioned.run.width,
      );
      currentLine.runs.push(positioned.run);
      currentLine.x = nextLeft;
      currentLine.width = nextRight - nextLeft;
      currentLine.size = Math.max(currentLine.size, positioned.run.size);
    } else {
      lines.push({
        x: positioned.run.x,
        y: positioned.y,
        width: positioned.run.width,
        size: positioned.run.size,
        runs: [positioned.run],
      });
    }
  }

  return { width, height, lines };
}

async function convertWordToPdf(
  file: File,
  updateProgress: (message: string) => void,
) {
  updateProgress("Reading Word document...");
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(file);
  const documentFile = zip.file("word/document.xml");

  if (!documentFile) {
    throw new Error("This file is not a supported DOCX document.");
  }

  const documentXml = new DOMParser().parseFromString(
    await documentFile.async("string"),
    "application/xml",
  );
  if (documentXml.getElementsByTagName("parsererror").length > 0) {
    throw new Error("The Word document contains invalid content.");
  }

  const documentBody = documentXml.getElementsByTagNameNS(
    WORD_DOCUMENT_NAMESPACE,
    "body",
  )[0];
  if (!documentBody) {
    throw new Error("The Word document has no readable document body.");
  }

  const paragraphs = Array.from(
    documentBody.getElementsByTagNameNS(WORD_DOCUMENT_NAMESPACE, "p"),
  )
    .map((paragraph) =>
      Array.from(
        paragraph.getElementsByTagNameNS(WORD_DOCUMENT_NAMESPACE, "t"),
      )
        .map((text) => text.textContent ?? "")
        .join("")
        .trim(),
    )
    .filter((paragraph) => paragraph.length > 0);

  if (paragraphs.length === 0) {
    throw new Error("No readable text was found in this Word document.");
  }

  updateProgress("Creating PDF...");
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 54;
  const fontSize = 11;
  const lineHeight = 16;
  const maxLineWidth = pageWidth - margin * 2;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let pageCount = 1;

  const nextLine = () => {
    y -= lineHeight;
    if (y < margin) {
      if (pageCount >= MAX_WORD_PAGES) {
        throw new Error(`Word documents can produce up to ${MAX_WORD_PAGES} PDF pages.`);
      }
      page = pdf.addPage([pageWidth, pageHeight]);
      pageCount += 1;
      y = pageHeight - margin;
    }
  };

  const drawParagraph = (paragraph: string) => {
    const words = paragraph.split(/\s+/);
    let line = "";

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxLineWidth) {
        line = candidate;
        continue;
      }

      if (line) {
        page.drawText(line, { x: margin, y, size: fontSize, font });
        nextLine();
      }

      if (font.widthOfTextAtSize(word, fontSize) <= maxLineWidth) {
        line = word;
        continue;
      }

      let segment = "";
      for (const character of Array.from(word)) {
        const nextSegment = segment + character;
        if (
          segment &&
          font.widthOfTextAtSize(nextSegment, fontSize) > maxLineWidth
        ) {
          page.drawText(segment, { x: margin, y, size: fontSize, font });
          nextLine();
          segment = character;
        } else {
          segment = nextSegment;
        }
      }
      line = segment;
    }

    if (line) {
      page.drawText(line, { x: margin, y, size: fontSize, font });
    }
    nextLine();
  };

  try {
    for (const paragraph of paragraphs) {
      drawParagraph(paragraph);
    }
  } catch (caught) {
    if (
      caught instanceof Error &&
      caught.message.includes("WinAnsi cannot encode")
    ) {
      throw new Error(
        "This Word document contains characters that the PDF font cannot represent. Simplify those characters and try again.",
      );
    }
    throw caught;
  }

  const pdfBytes = await pdf.save();
  const buffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(buffer).set(pdfBytes);
  return new Blob([buffer], { type: "application/pdf" });
}

export default function PdfToWordConverter() {
  const inputRef = useRef<HTMLInputElement>(null);
  const resultUrlRef = useRef<string | null>(null);
  const [mode, setMode] = useState<ConversionMode>("pdf-to-word");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ConvertedDocumentResult | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current);
      }
    },
    [],
  );

  const clearResult = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }

    setResult(null);
  };

  const selectFile = (nextFile: File | undefined) => {
    if (!nextFile || isConverting) return;

    clearResult();
    setError(null);
    setProgress("");

    const expectedExtension = mode === "pdf-to-word" ? /\.pdf$/i : /\.docx$/i;
    if (!expectedExtension.test(nextFile.name)) {
      setFile(null);
      setError(
        mode === "pdf-to-word"
          ? "Choose a PDF file."
          : "Choose a Word document in DOCX format.",
      );
      return;
    }

    if (nextFile.size > MAX_DOCUMENT_SIZE) {
      setFile(null);
      setError("The document must be 50 MB or smaller.");
      return;
    }

    setFile(nextFile);
  };

  const handleConvert = async () => {
    if (!file || isConverting) return;

    setIsConverting(true);
    setError(null);
    setProgress(mode === "pdf-to-word" ? "Reading PDF..." : "Reading Word document...");
    clearResult();

    try {
      let blob: Blob;
      let name: string;
      if (mode === "pdf-to-word") {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();

        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(await file.arrayBuffer()),
        });
        try {
          const pdfDocument = await loadingTask.promise;
          if (pdfDocument.numPages > MAX_PDF_PAGES) {
            throw new Error(`PDFs can have up to ${MAX_PDF_PAGES} pages.`);
          }

          const pages: PdfPageText[] = [];
          for (
            let pageNumber = 1;
            pageNumber <= pdfDocument.numPages;
            pageNumber += 1
          ) {
            setProgress(
              `Extracting text from page ${pageNumber} of ${pdfDocument.numPages}...`,
            );
            const page = await pdfDocument.getPage(pageNumber);
            const textContent = await page.getTextContent();
            const viewport = page.getViewport({ scale: 1 });
            const textItems: PdfTextItem[] = [];
            for (const item of textContent.items) {
              if ("str" in item) {
                textItems.push({
                  str: item.str,
                  transform: item.transform,
                  width: item.width,
                  fontName: item.fontName,
                  hasEOL: item.hasEOL,
                });
              }
            }
            const pageLayout = extractPageLayout(
              textItems,
              textContent.styles,
              viewport.transform,
              viewport.width,
              viewport.height,
            );
            page.cleanup();
            pages.push(pageLayout);
          }

          if (!pages.some((page) => page.lines.length > 0)) {
            throw new Error(
              "No selectable text was found. This may be a scanned PDF; use OCR Extractor to recognize its text first.",
            );
          }

          setProgress("Creating editable Word document with page layout...");
          blob = await createWordDocument(pages);
        } finally {
          try {
            await loadingTask.destroy();
          } catch {
            // PDF.js may already have released the document after a parsing error.
          }
        }

        name = `${file.name.replace(/\.pdf$/i, "") || "document"}.docx`;
      } else {
        blob = await convertWordToPdf(file, setProgress);
        name = `${file.name.replace(/\.docx$/i, "") || "document"}.pdf`;
      }
      const url = URL.createObjectURL(blob);

      resultUrlRef.current = url;
      setResult({ name, size: blob.size, url });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : mode === "pdf-to-word"
            ? "Could not convert this PDF to a Word document."
            : "Could not convert this Word document to PDF.",
      );
    } finally {
      setIsConverting(false);
      setProgress("");
    }
  };

  const changeMode = (nextMode: ConversionMode) => {
    if (isConverting || mode === nextMode) return;
    clearResult();
    setFile(null);
    setError(null);
    setProgress("");
    setMode(nextMode);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const reset = () => {
    clearResult();
    setFile(null);
    setError(null);
    setProgress("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div
        className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        role="group"
        aria-label="Document conversion direction"
      >
        {[
          { id: "pdf-to-word" as const, label: "PDF to Word" },
          { id: "word-to-pdf" as const, label: "Word to PDF" },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={isConverting}
            aria-pressed={mode === option.id}
            onClick={() => changeMode(option.id)}
            className={`min-h-11 cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              mode === option.id
                ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row sm:items-center">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <FileText className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            {mode === "pdf-to-word"
              ? "Create an editable DOCX for free"
              : "Export Word documents as PDF for free"}
          </p>
          <p className="text-sm text-emerald-800 dark:text-emerald-300">
            {mode === "pdf-to-word"
              ? "Text-based PDFs are converted locally. Text positions and basic styling are reconstructed; scanned PDFs require OCR."
              : "DOCX files are converted locally in your browser. Text is preserved; images and complex formatting are not."}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <section className={cardClass}>
        <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold">
              {mode === "pdf-to-word" ? "Upload a PDF" : "Upload a Word document"}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {mode === "pdf-to-word"
                ? "Convert selectable text into an editable Word document."
                : "Convert a DOCX document into a downloadable PDF."}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 p-5">
          <input
            ref={inputRef}
            type="file"
            accept={mode === "pdf-to-word" ? "application/pdf,.pdf" : ".docx"}
            className="sr-only"
            aria-label={
              mode === "pdf-to-word"
                ? "Choose a PDF to convert to Word"
                : "Choose a DOCX document to convert to PDF"
            }
            onChange={(event) => {
              selectFile(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          <button
            type="button"
            disabled={isConverting}
            onClick={() => inputRef.current?.click()}
            className="flex min-h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 px-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-emerald-950/20"
          >
            {file ? (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300">
                  <FileText className="h-6 w-6" />
                </span>
                <span className="mt-3 max-w-full truncate text-sm font-semibold">
                  {file.name}
                </span>
                <span className="mt-1 text-xs text-zinc-500">
                  {formatBytes(file.size)} · Click to change
                </span>
              </>
            ) : (
              <>
                <FileText className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
                <span className="mt-3 text-sm font-semibold">
                  {mode === "pdf-to-word"
                    ? "Select a PDF to convert"
                    : "Select a Word document to convert"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">
                  {mode === "pdf-to-word"
                    ? `Up to ${MAX_PDF_PAGES} pages · 50 MB maximum`
                    : `DOCX format · 50 MB maximum · Up to ${MAX_WORD_PAGES} PDF pages`}
                </span>
              </>
            )}
          </button>

          {isConverting && (
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <LoaderCircle className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400" />
              <span role="status">{progress}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={!file || isConverting}
              className={primaryButtonClass}
            >
              {isConverting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isConverting
                ? "Converting..."
                : mode === "pdf-to-word"
                  ? "Convert to Word"
                  : "Convert to PDF"}
            </button>
            {file && (
              <button
                type="button"
                onClick={reset}
                disabled={isConverting}
                className={secondaryButtonClass}
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {result && (
        <section className={`${cardClass} overflow-hidden`}>
          <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold">
                {mode === "pdf-to-word" ? "Editable document is ready" : "PDF is ready"}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {mode === "pdf-to-word"
                  ? "Review and edit the extracted text in any DOCX-compatible editor."
                  : "The document text is ready to download as a PDF."}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{result.name}</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {formatBytes(result.size)} · {mode === "pdf-to-word" ? "Editable Word document" : "PDF document"}
              </p>
            </div>
            <a href={result.url} download={result.name} className={primaryButtonClass}>
              <Download className="h-4 w-4" />
              Download {mode === "pdf-to-word" ? "DOCX" : "PDF"}
            </a>
          </div>
        </section>
      )}

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Documents are processed locally and are not uploaded. PDF to Word keeps
        text editable and approximates positioning, font size, and detectable
        bold or italic styles. Exact colors, graphics, and complex layouts may
        differ. Word to PDF exports text only.
      </p>
    </div>
  );
}
