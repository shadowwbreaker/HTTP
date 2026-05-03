const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const logger = require("../core/logger");
const AppError = require("../core/AppError");

const STORAGE_ROOT = path.join(process.cwd(), "storage");
const TEMP_STORAGE_ROOT = path.join(process.cwd(), "storage", "tmp", "generations");

const DIRECTORIES = {
    reference: "references",
    wireframe: "wireframes",
    image: "images",
    sites: "sites"
};

function ensureDirectories() {
    // Ensure main storage directories
    Object.values(DIRECTORIES).forEach(dir => {
        const full = path.join(STORAGE_ROOT, dir);
        if (!fs.existsSync(full)) {
            fs.mkdirSync(full, { recursive: true });
        }
    });

    // Ensure temp storage directory
    if (!fs.existsSync(TEMP_STORAGE_ROOT)) {
        fs.mkdirSync(TEMP_STORAGE_ROOT, { recursive: true });
    }
}

function generateFileName(originalName) {
    const ext = path.extname(originalName).toLowerCase();
    const id = crypto.randomUUID();
    return `${id}${ext}`;
}

function getStoragePath(type) {
    const dir = DIRECTORIES[type];

    if (!dir) {
        throw new Error("Invalid upload type");
    }

    return path.join(STORAGE_ROOT, dir);
}

function getPublicPath(type, filename) {
    return `/storage/${DIRECTORIES[type]}/${filename}`;
}

function getTempGenerationPath(generationId) {
    const tempPath = path.join(TEMP_STORAGE_ROOT, generationId);
    if (!fs.existsSync(tempPath)) {
        fs.mkdirSync(tempPath, { recursive: true });
    }
    return tempPath;
}

function getFinalGenerationPath(generationId) {
    const finalPath = path.join(getStoragePath('sites'), generationId);
    if (!fs.existsSync(finalPath)) {
        fs.mkdirSync(finalPath, { recursive: true });
    }
    return finalPath;
}

function writeTempFile(generationId, fileName, content) {
    try {
        const tempPath = getTempGenerationPath(generationId);
        const filePath = path.join(tempPath, fileName);

        fs.writeFileSync(filePath, content);
        logger.debug(`Written temp file: ${filePath}`);

        return filePath;
    } catch (error) {
        logger.error(`Failed to write temp file for generation ${generationId}: ${error.message}`);
        throw new AppError(`Storage write failed: ${error.message}`, 500);
    }
}

function finalizeGenerationStorage(generationId) {
    try {
        const tempPath = getTempGenerationPath(generationId);
        const finalPath = getFinalGenerationPath(generationId);

        // Check if temp directory exists
        if (!fs.existsSync(tempPath)) {
            throw new AppError(`Temp storage not found for generation ${generationId}`, 404);
        }

        // Check if final directory already exists (idempotency)
        if (fs.existsSync(finalPath)) {
            logger.warn(`Final storage already exists for generation ${generationId} - skipping finalization`);
            return finalPath;
        }

        // Move all files from temp to final location
        const files = fs.readdirSync(tempPath);
        if (files.length === 0) {
            throw new AppError(`No files found in temp storage for generation ${generationId}`, 400);
        }

        // Create final directory
        fs.mkdirSync(finalPath, { recursive: true });

        // Move each file
        files.forEach(file => {
            const srcPath = path.join(tempPath, file);
            const destPath = path.join(finalPath, file);
            fs.renameSync(srcPath, destPath);
            logger.debug(`Moved file: ${srcPath} -> ${destPath}`);
        });

        // Remove temp directory
        fs.rmdirSync(tempPath);
        logger.info(`Finalized storage for generation ${generationId}: ${finalPath}`);

        return finalPath;
    } catch (error) {
        logger.error(`Failed to finalize storage for generation ${generationId}: ${error.message}`);
        throw new AppError(`Storage finalization failed: ${error.message}`, 500);
    }
}

function cleanupTempStorage(generationId) {
    try {
        const tempPath = getTempGenerationPath(generationId);

        if (fs.existsSync(tempPath)) {
            // Remove all files in temp directory
            const files = fs.readdirSync(tempPath);
            files.forEach(file => {
                const filePath = path.join(tempPath, file);
                fs.unlinkSync(filePath);
                logger.debug(`Removed temp file: ${filePath}`);
            });

            // Remove temp directory
            fs.rmdirSync(tempPath);
            logger.info(`Cleaned up temp storage for generation ${generationId}`);
        }
    } catch (error) {
        logger.error(`Failed to cleanup temp storage for generation ${generationId}: ${error.message}`);
        // Non-critical error, continue execution
    }
}

function validateGenerationFiles(generationId) {
    try {
        const finalPath = getFinalGenerationPath(generationId);

        if (!fs.existsSync(finalPath)) {
            throw new AppError(`Final storage not found for generation ${generationId}`, 404);
        }

        const files = fs.readdirSync(finalPath);
        if (files.length === 0) {
            throw new AppError(`No files found in final storage for generation ${generationId}`, 400);
        }

        // Basic validation - check for required files
        const requiredFiles = ['index.html', 'styles.css'];
        const missingFiles = requiredFiles.filter(file => !files.includes(file));

        if (missingFiles.length > 0) {
            throw new AppError(`Missing required files in generation ${generationId}: ${missingFiles.join(', ')}`, 400);
        }

        logger.info(`Validation passed for generation ${generationId}`);
        return true;
    } catch (error) {
        logger.error(`Validation failed for generation ${generationId}: ${error.message}`);
        throw new AppError(`Storage validation failed: ${error.message}`, 500);
    }
}

function calculateChecksum(filePath) {
    try {
        const content = fs.readFileSync(filePath);
        return crypto.createHash('sha256').update(content).digest('hex');
    } catch (error) {
        logger.error(`Failed to calculate checksum for ${filePath}: ${error.message}`);
        throw new AppError(`Checksum calculation failed: ${error.message}`, 500);
    }
}

module.exports = {
    ensureDirectories,
    generateFileName,
    getStoragePath,
    getPublicPath,
    getTempGenerationPath,
    getFinalGenerationPath,
    writeTempFile,
    finalizeGenerationStorage,
    cleanupTempStorage,
    validateGenerationFiles,
    calculateChecksum
};
