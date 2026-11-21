"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const image_conversion_controller_1 = require("../controllers/image-conversion.controller");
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
class UnsupportedConversionImageTypeError extends Error {
}
const router = (0, express_1.Router)();
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many image conversion requests. Please try again later.",
    },
});
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
        files: 1,
        fields: 1,
        parts: 2,
    },
    fileFilter: (_req, file, callback) => {
        if (!ACCEPTED_MIME_TYPES.has(file.mimetype.toLowerCase().trim())) {
            callback(new UnsupportedConversionImageTypeError("Unsupported image type. Use JPEG, PNG, WebP, AVIF, GIF, or SVG."));
            return;
        }
        callback(null, true);
    },
});
function parseUpload(req, res, next) {
    upload.single(FIELD_NAME)(req, res, (error) => {
        if (!error) {
            next();
            return;
        }
        if (error instanceof multer_1.default.MulterError) {
            const message = error.code === "LIMIT_FILE_SIZE"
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
router.post("/", limiter, parseUpload, image_conversion_controller_1.imageConversionController);
exports.default = router;
