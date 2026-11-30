import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

// Run from the project root with the Next.js server running.
const url = process.env.PORTFOLIO_URL || "http://localhost:3000/print";
const output = path.resolve("public/pdf/hematology-folio.pdf");
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const response = await page.goto(url, { waitUntil: "load" });
  if (!response?.ok()) throw new Error(`Could not load print edition: ${response?.status()}`);
  await page.locator(".folio-page").first().waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  const broken = await page.locator(".folio-page img").evaluateAll(async (images) => {
    await Promise.allSettled(images.map((img) => img.decode()));
    return images.filter((img) => !img.complete || !img.naturalWidth).map((img) => img.getAttribute("src"));
  });
  if (broken.length) throw new Error(`Missing portfolio images: ${[...new Set(broken)].join(", ")}`);
  await page.emulateMedia({ media: "print" });
  await mkdir(path.dirname(output), { recursive: true });
  await page.pdf({ path: output, format: "A4", preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false });
  console.log(`Exported ${await page.locator(".folio-page").count()} designed pages to ${output}`);
} finally {
  await browser.close();
}
