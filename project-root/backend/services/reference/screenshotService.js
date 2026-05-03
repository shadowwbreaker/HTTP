const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const SCREENSHOT_DIR = path.join(
    process.cwd(),
    "storage",
    "screenshots"
);

if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function captureScreenshot(url) {

    const browser = await puppeteer.launch({
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
        headless: true
    });

    const page = await browser.newPage();

    await page.setViewport({
        width: 1440,
        height: 900
    });

    await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: 60000
    });

    await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
    });

    const filename =
        `screenshot_${Date.now()}.png`;

    const filePath =
        path.join(SCREENSHOT_DIR, filename);

    await page.screenshot({
        path: filePath,
        fullPage: true
    });

    await browser.close();

    return {
        path: filePath,
        filename
    };

}

module.exports = {
    captureScreenshot
};