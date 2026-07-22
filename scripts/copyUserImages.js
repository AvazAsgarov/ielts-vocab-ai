import fs from 'fs';
import path from 'path';

const uploadedDir = 'C:/Users/avaza/.gemini/antigravity/brain/49e3de3a-72b0-41b0-b701-fb5143942716/.user_uploaded';
const targetBanner = 'C:/Users/avaza/Documents/antigravity/radiant-bose/public/banner.png';
const targetScreenshotsDir = 'C:/Users/avaza/Documents/antigravity/radiant-bose/public/screenshots';

if (!fs.existsSync(targetScreenshotsDir)) {
  fs.mkdirSync(targetScreenshotsDir, { recursive: true });
}

const files = fs.readdirSync(uploadedDir)
  .map(f => ({ name: f, time: fs.statSync(path.join(uploadedDir, f)).mtimeMs }))
  .sort((a, b) => b.time - a.time);

console.log('Found uploaded files:', files.map(f => f.name));

// The 5 most recent files uploaded by user:
// 1. media__1784744176916 (or similar) - Banner JPG/PNG
// 2. media__1784744181308 / 1784743999408 - Teacher Export Modal UI
// 3. media__1784743989348 - History Archive UI
// 4. media__1784743977934 - Sentence Builder UI
// 5. media__1784743930696 - Matching Game UI

if (files.length >= 5) {
  // Largest file or banner image:
  const bannerFile = files.find(f => f.name.includes('1784744176916') || fs.statSync(path.join(uploadedDir, f.name)).size > 300000);
  if (bannerFile) {
    fs.copyFileSync(path.join(uploadedDir, bannerFile.name), targetBanner);
    console.log('Copied banner:', bannerFile.name, '-> public/banner.png');
  }

  // Copy screenshots:
  fs.copyFileSync(path.join(uploadedDir, 'media__1784743930696.png'), path.join(targetScreenshotsDir, '01_matching_game.png'));
  fs.copyFileSync(path.join(uploadedDir, 'media__1784743977934.png'), path.join(targetScreenshotsDir, '02_sentence_builder.png'));
  fs.copyFileSync(path.join(uploadedDir, 'media__1784743989348.png'), path.join(targetScreenshotsDir, '03_game_history.png'));
  fs.copyFileSync(path.join(uploadedDir, 'media__1784743999408.png'), path.join(targetScreenshotsDir, '04_teacher_export.png'));
  console.log('Copied all 4 UI screenshots to public/screenshots/');
}
