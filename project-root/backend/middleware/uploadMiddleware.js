const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
    generateFileName,
    getStoragePath
} = require("../services/storage/uploadService");

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        const type = req.uploadType;

        const dest = getStoragePath(type);

        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }

        cb(null, dest);
    },

    filename: function (req, file, cb) {
        const name = generateFileName(file.originalname);
        cb(null, name);
    }
});

function fileFilter(req, file, cb) {

    if (!IMAGE_TYPES.includes(file.mimetype)) {
        return cb(new Error("Invalid file type"), false);
    }

    cb(null, true);
}

const uploader = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE
    }
});

function referenceUpload(req, res, next) {
    req.uploadType = "reference";
    uploader.single("file")(req, res, next);
}

function wireframeUpload(req, res, next) {
    req.uploadType = "wireframe";
    uploader.single("file")(req, res, next);
}

function imageUpload(req, res, next) {
    req.uploadType = "image";
    uploader.single("file")(req, res, next);
}

module.exports = {
    referenceUpload,
    wireframeUpload,
    imageUpload
};