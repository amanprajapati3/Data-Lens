import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import rateLimit from "express-rate-limit";

import { imageConversionController } from "../controllers/image-conversion.controller";

const MAX_IMAGE_SIZE_BYTES = 25 * 1024 * 1024;
const FIELD_NAME = "image";
const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
  "application/octet-stream",
]);

class UnsupportedConversionImageTypeError extends Error {}

const router = Router();
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many image conversion requests. Please try again later.",
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
    fields: 1,
    parts: 2,
  },
  fileFilter: (_req, file, callback) => {
    if (!ACCEPTED_MIME_TYPES.has(file.mimetype.toLowerCase().trim())) {
      callback(
        new UnsupportedConversionImageTypeError(
          "Unsupported image type. Use JPEG, PNG, WebP, AVIF, GIF, or SVG.",
        ),
      );
      return;
    }

    callback(null, true);
  },
});

function parseUpload(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  upload.single(FIELD_NAME)(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image is too large. The maximum file size is 25 MB."
          : `Unable to read the uploaded image: ${error.message}`;
      res.status(400).json({ success: false, message });
      return;
    }

    if (error instanceof UnsupportedConversionImageTypeError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    console.error("Image conversion upload error:", error);
    res.status(400).json({
      success: false,
      message: "Invalid multipart upload. Please choose a supported image.",
    });
  });
}

router.post("/", limiter, parseUpload, imageConversionController);

export default router;
