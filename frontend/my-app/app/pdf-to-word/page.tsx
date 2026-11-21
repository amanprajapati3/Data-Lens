import PdfToWordConverter from "@/component/converters/PdfToWordConverter";
import ScrollReveal from "@/component/shared/ScrollReveal";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "PDF and Word Converter",
  description:
    "Convert selectable PDF text to Word or export DOCX text as a PDF in your browser, without paid desktop software.",
  path: "/pdf-to-word",
});

export default function PdfToWordPage() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <ScrollReveal
          as="div"
          direction="up"
          distance={18}
          className="flex flex-col gap-6"
        >
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-500/20 dark:bg-emerald-950 dark:text-emerald-300">
              PDF Tool
            </span>
            <h1 className="text-3xl font-bold tracking-tight">
              Convert between PDF and Word
            </h1>
            <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
              Convert selectable PDF text into an editable DOCX, or export the
              text from a Word document as a PDF. Both conversions happen in
              your browser without paid desktop software.
            </p>
          </div>

          <PdfToWordConverter />
        </ScrollReveal>
      </main>
    </div>
  );
}
