// Xuất toàn bộ ảnh của bài thành JPG trong out/anh/.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['cover', 'infographic', 'ban-do', 'le-chau-lich', 'le-chau-tho', 'hue', 'hai-to-su', 'mien-tay', 'lang-nghe', 'luu-y'];
const browserExecutable = process.env.BROWSER ?? undefined;
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
mkdirSync('out/anh', { recursive: true });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable, chromeMode: browserExecutable ? 'chrome-for-testing' : undefined });
  await renderStill({ composition, serveUrl, output: `out/anh/${id}.jpg`, imageFormat: 'jpeg', jpegQuality: 90, browserExecutable, chromeMode: browserExecutable ? 'chrome-for-testing' : undefined });
  console.log('đã xuất', id);
}
