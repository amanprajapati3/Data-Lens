import sharp from "sharp";

export type ImageConversionFormat =
  | "png"
  | "jpeg"
  | "webp"
  | "avif"
  | "gif"
  | "svg";

const MAX_INPUT_PIXELS = 40_000_000;
const MAX_GIF_FRAMES = 100;
const MAX_ANIMATED_PIXELS = 100_000_000;

const SUPPORTED_INPUT_FORMATS = new Set([
  "jpeg",
  "png",
  "webp",
  "avif",
  "gif",
  "svg",
]);

export const IMAGE_CONVERSION_MIME_TYPES: Record<
  ImageConversionFormat,
  string
> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  svg: "image/svg+xml",
};

export class ImageConversionError extends Error {
  constructor(message: string, readonly statusCode: number = 400) {
    super(message);
    this.name = "ImageConversionError";
  }
}

export function isImageConversionFormat(
  value: unknown,
): value is ImageConversionFormat {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(IMAGE_CONVERSION_MIME_TYPES, value)
  );
}

export async function convertImage(
  input: Buffer,
  format: ImageConversionFormat,
): Promise<Buffer> {
  try {
    const metadata = await sharp(input, {
      animated: true,
      limitInputPixels: MAX_INPUT_PIXELS,
    }).metadata();

    if (!SUPPORTED_INPUT_FORMATS.has(metadata.format)) {
      throw new ImageConversionError(
        "Unsupported image. Use JPEG, PNG, WebP, AVIF, GIF, or SVG.",
      );
    }

    const width = metadata.width;
    const height = metadata.pageHeight ?? metadata.height;
    if (!width || !height) {
      throw new ImageConversionError("The uploaded file is not a valid image.");
    }

    const frameCount = metadata.pages ?? 1;
    if (
      frameCount > MAX_GIF_FRAMES ||
      width * height * frameCount > MAX_ANIMATED_PIXELS
    ) {
      throw new ImageConversionError(
        "This image has too many pixels or animation frames to convert.",
      );
    }

    if (format === "svg") {
      const png = await sharp(input, {
        limitInputPixels: MAX_INPUT_PIXELS,
      })
        .rotate()
        .png()
        .toBuffer();
      const normalizedMetadata = await sharp(png).metadata();
      if (!normalizedMetadata.width || !normalizedMetadata.height) {
        throw new ImageConversionError("The image could not be converted.");
      }

      const svg = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${normalizedMetadata.width}" height="${normalizedMetadata.height}" viewBox="0 0 ${normalizedMetadata.width} ${normalizedMetadata.height}">`,
        `<image width="${normalizedMetadata.width}" height="${normalizedMetadata.height}" href="data:image/png;base64,${png.toString("base64")}"/>`,
        "</svg>",
      ].join("");
      return Buffer.from(svg);
    }

    let output = sharp(input, {
      animated: format === "gif" && frameCount > 1,
      limitInputPixels: MAX_INPUT_PIXELS,
    }).rotate();

    switch (format) {
      case "png":
        output = output.png();
        break;
      case "jpeg":
        output = output.flatten({ background: "#ffffff" }).jpeg({ quality: 90 });
        break;
      case "webp":
        output = output.webp({ quality: 85 });
        break;
      case "avif":
        output = output.avif({ quality: 80, effort: 4 });
        break;
      case "gif":
        output = output.gif({ effort: 5, loop: metadata.loop ?? 0 });
        break;
    }

    return await output.toBuffer();
  } catch (error) {
    if (error instanceof ImageConversionError) {
      throw error;
    }

    throw new ImageConversionError(
      "The uploaded file could not be decoded or converted. Check that it is a supported image.",
    );
  }
}
