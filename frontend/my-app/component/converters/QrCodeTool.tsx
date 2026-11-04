"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import jsQR from "jsqr";
import {
  Check,
  ContactRound,
  Copy,
  Download,
  Link2,
  QrCode,
  Type,
  Upload,
  Wifi,
} from "lucide-react";

type QrMode = "url" | "text" | "wifi" | "contact";
type WifiSecurity = "WPA" | "WEP" | "nopass";
type GeneratedQr = {
  pngDataUrl: string;
  svgDataUrl: string;
  payload: string;
};

const QR_COLORS = { dark: "#172554", light: "#FFFFFF" };
const fieldClass =
  "mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500";
const primaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-zinc-950";
const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:border-blue-500 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-400 dark:hover:text-blue-300 dark:focus-visible:ring-offset-zinc-950";

const MODES: { id: QrMode; label: string; Icon: typeof Link2 }[] = [
  { id: "url", label: "URL", Icon: Link2 },
  { id: "text", label: "Text", Icon: Type },
  { id: "wifi", label: "Wi-Fi", Icon: Wifi },
  { id: "contact", label: "Contact", Icon: ContactRound },
];

function escapeWifiValue(value: string) {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

function escapeVCardValue(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function createPayload({
  mode,
  url,
  text,
  ssid,
  password,
  wifiSecurity,
  hiddenNetwork,
  name,
  phone,
  email,
  organization,
}: {
  mode: QrMode;
  url: string;
  text: string;
  ssid: string;
  password: string;
  wifiSecurity: WifiSecurity;
  hiddenNetwork: boolean;
  name: string;
  phone: string;
  email: string;
  organization: string;
}) {
  if (mode === "url") {
    const value = url.trim();
    if (!value) throw new Error("Enter a website URL to continue.");

    let parsed: URL;
    try {
      parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    } catch {
      throw new Error("Enter a valid website URL, such as example.com.");
    }

    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) {
      throw new Error("Enter a valid website URL, such as example.com.");
    }

    return parsed.href;
  }

  if (mode === "text") {
    if (!text.trim()) throw new Error("Enter some text to continue.");
    return text;
  }

  if (mode === "wifi") {
    if (!ssid.trim()) throw new Error("Enter the Wi-Fi network name (SSID).");
    if (wifiSecurity !== "nopass" && !password) {
      throw new Error("Enter the Wi-Fi password or choose an open network.");
    }

    const passwordValue =
      wifiSecurity === "nopass" ? "" : `P:${escapeWifiValue(password)};`;
    return `WIFI:T:${wifiSecurity};S:${escapeWifiValue(ssid)};${passwordValue}H:${hiddenNetwork ? "true" : "false"};;`;
  }

  if (!name.trim()) throw new Error("Enter a contact name to continue.");

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(name.trim())}`,
    `N:;${escapeVCardValue(name.trim())};;;`,
  ];
  if (organization.trim()) {
    lines.push(`ORG:${escapeVCardValue(organization.trim())}`);
  }
  if (phone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVCardValue(phone.trim())}`);
  if (email.trim()) lines.push(`EMAIL:${escapeVCardValue(email.trim())}`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

async function decodeImage(file: File) {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 20 MB.");
  }
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("Choose an image file to scan.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(
      1,
      2400 / Math.max(bitmap.width, bitmap.height),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("This browser could not open the image.");

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth",
    });
    if (!result) {
      throw new Error("No QR code found. Try a clearer, well-lit image.");
    }
    return result.data;
  } finally {
    bitmap.close();
  }
}

export default function QrCodeTool() {
  const [mode, setMode] = useState<QrMode>("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState<WifiSecurity>("WPA");
  const [hiddenNetwork, setHiddenNetwork] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [generated, setGenerated] = useState<GeneratedQr | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodedText, setDecodedText] = useState<string | null>(null);
  const [decodeError, setDecodeError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const clearGenerated = () => {
    setGenerated(null);
    setGenerationError("");
  };

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGenerationError("");

    let payload: string;
    try {
      payload = createPayload({
        mode,
        url,
        text,
        ssid,
        password,
        wifiSecurity,
        hiddenNetwork,
        name,
        phone,
        email,
        organization,
      });
    } catch (error) {
      setGenerated(null);
      setGenerationError(
        error instanceof Error ? error.message : "Could not create this QR code.",
      );
      return;
    }

    setIsGenerating(true);
    try {
      const options = {
        errorCorrectionLevel: "H",
        margin: 2,
        width: 320,
        color: QR_COLORS,
      } as const;
      const [pngDataUrl, svg] = await Promise.all([
        QRCode.toDataURL(payload, options),
        QRCode.toString(payload, { ...options, type: "svg" }),
      ]);
      setGenerated({
        pngDataUrl,
        svgDataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        payload,
      });
    } catch (error) {
      setGenerated(null);
      setGenerationError(
        error instanceof Error
          ? error.message
          : "Could not create this QR code. Try a shorter message.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImageFile(event.target.files?.[0] ?? null);
    event.currentTarget.value = "";
    setDecodedText(null);
    setDecodeError("");
    setCopyStatus("");
  };

  const handleDecode = async () => {
    if (!imageFile) {
      setDecodeError("Choose a QR code image first.");
      return;
    }

    setIsDecoding(true);
    setDecodedText(null);
    setDecodeError("");
    setCopyStatus("");
    try {
      setDecodedText(await decodeImage(imageFile));
    } catch (error) {
      setDecodeError(
        error instanceof Error ? error.message : "Could not scan this image.",
      );
    } finally {
      setIsDecoding(false);
    }
  };

  const handleCopy = async () => {
    if (decodedText === null) return;
    try {
      await navigator.clipboard.writeText(decodedText);
      setCopyStatus("Copied to clipboard.");
    } catch {
      setDecodeError("Clipboard access is unavailable in this browser.");
    }
  };

  const onValueChange = <T,>(setter: (value: T) => void, value: T) => {
    setter(value);
    clearGenerated();
  };

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="qr-generator-title"
        className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]"
      >
        <form
          onSubmit={handleGenerate}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7"
        >
          <div>
            <h2 id="qr-generator-title" className="text-xl font-semibold">
              Create a QR code
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Choose what to share. Your information stays on this device.
            </p>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              QR code content
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MODES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  onClick={() => {
                    setMode(id);
                    clearGenerated();
                  }}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    mode === id
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-300"
                      : "border-zinc-200 text-zinc-600 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 space-y-4">
            {mode === "url" && (
              <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Website URL
                <input
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  value={url}
                  onChange={(event) => onValueChange(setUrl, event.target.value)}
                  placeholder="https://example.com"
                  className={fieldClass}
                />
              </label>
            )}

            {mode === "text" && (
              <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Text to share
                <textarea
                  value={text}
                  onChange={(event) => onValueChange(setText, event.target.value)}
                  placeholder="Write a message or any text to encode"
                  rows={5}
                  className={`${fieldClass} resize-y`}
                />
              </label>
            )}

            {mode === "wifi" && (
              <>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Network name (SSID)
                  <input
                    type="text"
                    autoComplete="off"
                    value={ssid}
                    onChange={(event) => onValueChange(setSsid, event.target.value)}
                    placeholder="Your Wi-Fi network"
                    className={fieldClass}
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Security
                    <select
                      value={wifiSecurity}
                      onChange={(event) =>
                        onValueChange(
                          setWifiSecurity,
                          event.target.value as WifiSecurity,
                        )
                      }
                      className={fieldClass}
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">No password</option>
                    </select>
                  </label>
                  {wifiSecurity !== "nopass" && (
                    <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      Network password
                      <input
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) =>
                          onValueChange(setPassword, event.target.value)
                        }
                        placeholder="Wi-Fi password"
                        className={fieldClass}
                      />
                    </label>
                  )}
                </div>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={hiddenNetwork}
                    onChange={(event) =>
                      onValueChange(setHiddenNetwork, event.target.checked)
                    }
                    className="h-4 w-4 rounded border-zinc-300 accent-blue-600"
                  />
                  This is a hidden network
                </label>
              </>
            )}

            {mode === "contact" && (
              <>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Full name
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => onValueChange(setName, event.target.value)}
                    placeholder="Alex Morgan"
                    className={fieldClass}
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Phone
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => onValueChange(setPhone, event.target.value)}
                      placeholder="+1 555 0100"
                      className={fieldClass}
                    />
                  </label>
                  <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Email
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => onValueChange(setEmail, event.target.value)}
                      placeholder="alex@example.com"
                      className={fieldClass}
                    />
                  </label>
                </div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Organization (optional)
                  <input
                    type="text"
                    autoComplete="organization"
                    value={organization}
                    onChange={(event) =>
                      onValueChange(setOrganization, event.target.value)
                    }
                    placeholder="Company or organization"
                    className={fieldClass}
                  />
                </label>
              </>
            )}
          </div>

          {generationError && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
            >
              {generationError}
            </p>
          )}

          <button
            type="submit"
            disabled={isGenerating}
            className={`${primaryButtonClass} mt-6 w-full sm:w-auto`}
          >
            <QrCode aria-hidden="true" className="h-4 w-4" />
            {isGenerating ? "Creating QR code..." : "Generate QR code"}
          </button>
        </form>

        <section
          aria-labelledby="qr-preview-title"
          className="flex flex-col items-center rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7"
        >
          <div>
            <h2 id="qr-preview-title" className="text-xl font-semibold">
              Your QR code
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Download and share it anywhere.
            </p>
          </div>

          <div className="mt-6 flex aspect-square w-full max-w-64 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-950">
            {generated ? (
              <Image
                src={generated.pngDataUrl}
                alt="Generated QR code"
                width={320}
                height={320}
                unoptimized
                className="h-full w-full rounded-lg object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-zinc-400 dark:text-zinc-500">
                <QrCode aria-hidden="true" className="h-14 w-14" />
                <span className="max-w-44 text-sm">
                  Your QR code will appear here
                </span>
              </div>
            )}
          </div>

          {generated && (
            <>
              <p className="mt-4 w-full break-all text-xs text-zinc-500 dark:text-zinc-400">
                {generated.payload}
              </p>
              <div className="mt-5 grid w-full gap-3 sm:grid-cols-2">
                <a
                  href={generated.pngDataUrl}
                  download="data-lens-qr-code.png"
                  className={secondaryButtonClass}
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download PNG
                </a>
                <a
                  href={generated.svgDataUrl}
                  download="data-lens-qr-code.svg"
                  className={secondaryButtonClass}
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download SVG
                </a>
              </div>
            </>
          )}
        </section>
      </section>

      <section
        aria-labelledby="qr-reader-title"
        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="qr-reader-title" className="text-xl font-semibold">
              Scan a QR code image
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Upload an image to read its contents. It is processed on your device.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            <Check aria-hidden="true" className="h-3.5 w-3.5" />
            Private and local
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 transition hover:border-blue-500 hover:text-blue-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-blue-400 dark:hover:text-blue-300">
            <Upload aria-hidden="true" className="h-4 w-4" />
            Choose QR image
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <span className="min-w-0 flex-1 truncate text-sm text-zinc-500 dark:text-zinc-400">
            {imageFile?.name ?? "PNG, JPG, WebP, or another image"}
          </span>
          <button
            type="button"
            onClick={handleDecode}
            disabled={!imageFile || isDecoding}
            className={primaryButtonClass}
          >
            <QrCode aria-hidden="true" className="h-4 w-4" />
            {isDecoding ? "Scanning..." : "Decode image"}
          </button>
        </div>

        {decodeError && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
          >
            {decodeError}
          </p>
        )}

        {decodedText !== null && (
          <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-950">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-zinc-800 dark:text-zinc-200">
                {decodedText}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className={`${secondaryButtonClass} shrink-0`}
              >
                <Copy aria-hidden="true" className="h-4 w-4" />
                Copy text
              </button>
            </div>
            {copyStatus && (
              <p role="status" className="mt-3 text-sm text-blue-700 dark:text-blue-300">
                {copyStatus}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
