import { Request, Response } from "express";

import {
  convertImage,
  IMAGE_CONVERSION_MIME_TYPES,
  ImageConversionError,
  isImageConversionFormat,
} from "../services/image-conversion.service";

export async function imageConversionController(req: Request, res: Response) {
  const file = req.file;

  if (!file || !file.buffer.length) {
    return res.status(400).json({
      success: false,
      message: 'Upload one image using the "image" field.',
    });
  }

  const format: unknown = req.body.format;
  if (!isImageConversionFormat(format)) {
    return res.status(400).json({
      success: false,
      message: "Choose PNG, JPG, WebP, AVIF, GIF, or SVG as the output format.",
    });
  }

  try {
    const converted = await convertImage(file.buffer, format);
    res.setHeader("Content-Type", IMAGE_CONVERSION_MIME_TYPES[format]);
    res.setHeader("Content-Length", converted.length);
    return res.status(200).send(converted);
  } catch (error) {
    if (error instanceof ImageConversionError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Image conversion controller error:", error);
    return res.status(500).json({
      success: false,
      message: "The image could not be converted. Please try again.",
    });
  }
}
