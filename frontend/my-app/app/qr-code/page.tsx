import QrCodeTool from "@/component/converters/QrCodeTool";
import ScrollReveal from "@/component/shared/ScrollReveal";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "QR Code Generator and Scanner",
  description:
    "Create QR codes for URLs, text, Wi-Fi networks, and contacts. Download PNG or SVG files, or scan an uploaded QR image privately in your browser.",
  path: "/qr-code",
});

export default function QrCodePage() {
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
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-500/20 dark:bg-blue-950/50 dark:text-blue-300">
              QR Code Tool
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Create and scan QR codes
            </h1>
            <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
              Make a QR code for a website, message, Wi-Fi network, or contact.
              Download it as PNG or SVG, or upload an image to read a QR code.
              Everything stays on your device.
            </p>
          </div>
          <QrCodeTool />
        </ScrollReveal>
      </main>
    </div>
  );
}
