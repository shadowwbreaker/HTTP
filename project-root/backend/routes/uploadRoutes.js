const express = require("express");
const router = express.Router();

const path = require("path");

const {
    referenceUpload,
    wireframeUpload,
    imageUpload
} = require("../middleware/uploadMiddleware");

const {
    processImage,
    generateThumbnail
} = require("../services/storage/imageProcessor");

const {
    getPublicPath
} = require("../services/storage/uploadService");

const authMiddleware = require("../middleware/authMiddleware");

router.post(
    "/reference",
    authMiddleware,
    referenceUpload,
    async (req, res) => {

        try {

            const file = req.file;

            if (!file) {
                return res.status(400).json({
                    error: "File missing"
                });
            }

            const processedPath = file.path + "_processed.jpg";
            const thumbPath = file.path + "_thumb.jpg";

            const metadata = await processImage(file.path, processedPath);
            await generateThumbnail(processedPath, thumbPath);

            res.json({
                file: {
                    path: getPublicPath("reference", path.basename(processedPath)),
                    thumbnail: getPublicPath("reference", path.basename(thumbPath)),
                    metadata
                }
            });

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }

    }
);

router.post(
    "/wireframe",
    authMiddleware,
    wireframeUpload,
    async (req, res) => {

        try {

            const file = req.file;

            if (!file) {
                return res.status(400).json({
                    error: "File missing"
                });
            }

            const processedPath = file.path + "_processed.jpg";
            const thumbPath = file.path + "_thumb.jpg";

            const metadata = await processImage(file.path, processedPath);
            await generateThumbnail(processedPath, thumbPath);

            res.json({
                file: {
                    path: getPublicPath("wireframe", path.basename(processedPath)),
                    thumbnail: getPublicPath("wireframe", path.basename(thumbPath)),
                    metadata
                }
            });

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }

    }
);

router.post(
    "/image",
    authMiddleware,
    imageUpload,
    async (req, res) => {

        try {

            const file = req.file;

            if (!file) {
                return res.status(400).json({
                    error: "File missing"
                });
            }

            const processedPath = file.path + "_processed.jpg";
            const thumbPath = file.path + "_thumb.jpg";

            const metadata = await processImage(file.path, processedPath);
            await generateThumbnail(processedPath, thumbPath);

            res.json({
                file: {
                    path: getPublicPath("image", path.basename(processedPath)),
                    thumbnail: getPublicPath("image", path.basename(thumbPath)),
                    metadata
                }
            });

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }

    }
);

module.exports = router;