const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

const STORAGE_PATH = path.join(__dirname, "../../storage/images");

async function captureWebsite(url) {

    if (!url.startsWith("http")) {
        throw new Error("Invalid URL");
    }

    const browser = await puppeteer.launch({
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();

    await page.setViewport({
        width: 1440,
        height: 900
    });

    await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: 30000
    });

    const filename = `site_${Date.now()}.png`;
    const filepath = path.join(STORAGE_PATH, filename);

    await page.screenshot({
        path: filepath,
        fullPage: true
    });

    await browser.close();

    return filepath;

}

module.exports = {
    captureWebsite
};