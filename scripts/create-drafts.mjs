// Tạo bản nháp trong Sanity từ content/drafts/*.json (hoặc các tệp truyền vào).
//   npm run drafts                      tạo bài chưa có, không đụng bài đã có
//   npm run drafts -- --replace a.json  ghi đè bản nháp của bài trong a.json
//   npm run drafts -- --dry-run         chỉ kiểm tra tệp, không gọi API
// Script không bao giờ Publish.
import { readdir, readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { createClient } from '@sanity/client';
import { SANITY } from '../shared/config.js';
import { buildDraft } from './draft.mjs';

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: { replace: { type: 'boolean' }, 'dry-run': { type: 'boolean' } },
});

const dir = new URL('../content/drafts/', import.meta.url);
const files = positionals.length
  ? positionals
  : (await readdir(dir)).filter((f) => f.endsWith('.json')).sort().map((f) => new URL(f, dir));

if (flags.replace && !positionals.length) {
  console.error('--replace cần chỉ rõ tệp, để không ghi đè nhầm bản nháp đang sửa trong Studio.');
  process.exit(1);
}

// Đọc và kiểm tra tất cả tệp trước khi ghi bất kỳ bài nào.
const drafts = await Promise.all(files.map(async (f) => buildDraft(JSON.parse(await readFile(f, 'utf8')))));

if (flags['dry-run']) {
  for (const d of drafts) console.log(`hợp lệ  ${d.path}  (${d._id})`);
  process.exit(0);
}

const token = process.env.SANITY_WRITE_TOKEN;
if (!token) {
  console.error('Thiếu SANITY_WRITE_TOKEN trong .env');
  process.exit(1);
}
const client = createClient({ ...SANITY, token, useCdn: false });

for (const draft of drafts) {
  const publishedId = draft._id.replace(/^drafts\./, '');
  const existing = await client.fetch(
    `*[_id in [$publishedId, $draftId] || (_type == "post" && path == $path)]._id`,
    { publishedId, draftId: draft._id, path: draft.path },
    { perspective: 'raw' },
  );
  const other = existing.find((id) => id !== publishedId && id !== draft._id);
  if (other) {
    console.log(`bỏ qua  ${draft.path}: đường dẫn đang thuộc bài ${other}`);
  } else if (flags.replace) {
    await client.createOrReplace(draft);
    console.log(`ghi nháp  ${draft.path}`);
  } else if (existing.length) {
    console.log(`bỏ qua  ${draft.path}: đã có (dùng --replace để ghi đè bản nháp)`);
  } else {
    await client.createIfNotExists(draft);
    console.log(`tạo nháp  ${draft.path}`);
  }
}
