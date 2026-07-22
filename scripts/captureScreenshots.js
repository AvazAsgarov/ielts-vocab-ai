import puppeteer from 'puppeteer';
import { createServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function capture() {
  const screenshotsDir = path.join(__dirname, '../public/screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  console.log('🚀 Starting Vite dev server...');
  const server = await createServer({
    configFile: path.join(__dirname, '../vite.config.js'),
    server: { port: 5173 },
  });
  await server.listen();
  const address = server.httpServer.address();
  const port = address.port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`✅ Dev server running at ${baseUrl}`);

  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1280, height: 800 },
  });

  const page = await browser.newPage();
  await page.goto(baseUrl, { waitUntil: 'networkidle0' });

  // 1. Upload View Screenshot
  console.log('📸 Capturing 01_upload_view.png...');
  await page.screenshot({ path: path.join(screenshotsDir, '01_upload_view.png') });

  // 2. Click Flashcards Tab
  console.log('📸 Capturing 02_flashcards_deck.png...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const flashcardBtn = buttons.find(b => b.textContent.includes('Flashcards') || b.textContent.includes('Deck'));
    if (flashcardBtn) flashcardBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(screenshotsDir, '02_flashcards_deck.png') });

  // 3. Click History Tab
  console.log('📸 Capturing 03_history_view.png...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const historyBtn = buttons.find(b => b.textContent.includes('History') || b.textContent.includes('Past'));
    if (historyBtn) historyBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(screenshotsDir, '03_history_view.png') });

  await browser.close();
  await server.close();
  console.log('🎉 All UI screenshots captured successfully in public/screenshots/');
}

capture().catch((err) => {
  console.error('Screenshot capture error:', err);
  process.exit(1);
});
