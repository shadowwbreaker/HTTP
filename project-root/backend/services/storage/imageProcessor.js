const sharp = require("sharp");
const fs = require("fs");

async function processImage(inputPath, outputPath) {

    const image = sharp(inputPath);

    const metadata = await image.metadata();

    const processed = await image
        .rotate()
        .resize({
            width: 2000,
            height: 2000,
            fit: "inside",
            withoutEnlargement: true
        })
        .jpeg({
            quality: 85,
            progressive: true
        })
        .toFile(outputPath);

    fs.unlinkSync(inputPath);

    return {
        width: metadata.width,
        height: metadata.height,
        size: processed.size,
        format: "jpeg"
    };
}

async function generateThumbnail(inputPath, thumbPath) {

    await sharp(inputPath)
        .resize({
            width: 400,
            height: 400,
            fit: "inside"
        })
        .jpeg({
            quality: 80
        })
        .toFile(thumbPath);

    return thumbPath;
}

module.exports = {
    processImage,
    generateThumbnail
};