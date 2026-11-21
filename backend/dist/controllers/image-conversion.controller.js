"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageConversionController = imageConversionController;
const image_conversion_service_1 = require("../services/image-conversion.service");
async function imageConversionController(req, res) {
    const file = req.file;
    if (!file || !file.buffer.length) {
        return res.status(400).json({
            success: false,
            message: 'Upload one image using the "image" field.',
        });
    }
    const format = req.body.format;
    if (!(0, image_conversion_service_1.isImageConversionFormat)(format)) {
        return res.status(400).json({
            success: false,
            message: "Choose PNG, JPG, WebP, AVIF, GIF, or SVG as the output format.",
        });
    }
    try {
        const converted = await (0, image_conversion_service_1.convertImage)(file.buffer, format);
        res.setHeader("Content-Type", image_conversion_service_1.IMAGE_CONVERSION_MIME_TYPES[format]);
        res.setHeader("Content-Length", converted.length);
        return res.status(200).send(converted);
    }
    catch (error) {
        if (error instanceof image_conversion_service_1.ImageConversionError) {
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
