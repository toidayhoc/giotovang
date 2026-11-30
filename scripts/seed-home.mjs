// Tạo bản nháp "Nhà thờ Tổ" và "Ảnh tư liệu" từ content/temples.json và content/photos.json.
//   node --env-file=.env scripts/seed-home.mjs <thư mục chứa ảnh>
// Tài liệu đã có (nháp hoặc đã đăng) được bỏ qua. Script không Publish.
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';
import { SANITY } from '../shared/config.js';

const imageDir = process.argv[2];
const token = process.env.SANITY_WRITE_TOKEN;
if (!token) throw new Error('Thiếu SANITY_WRITE_TOKEN trong .env');
const client = createClient({ ...SANITY, token, useCdn: false });
const read = async (name) => JSON.parse(await readFile(new URL(`../content/${name}`, import.meta.url), 'utf8'));
const exists = (id) => client.fetch('count(*[_id in [$id, "drafts." + $id]])', { id }, { perspective: 'raw' });
const keyed = (sources) => sources.map((s, i) => ({ _type: 'source', _key: `n${i}`, ...s }));

for (const { id, sources, ...data } of await read('temples.json')) {
  const _id = `temple-${id}`;
  if (await exists(_id)) { console.log(`bỏ qua  ${_id}`); continue; }
  await client.create({ _id: `drafts.${_id}`, _type: 'temple', ...data, sources: keyed(sources), sourcesChecked: false });
  console.log(`tạo nháp  ${_id}`);
}

if (!imageDir) console.log('Không truyền thư mục ảnh nên bỏ qua ảnh tư liệu.');
else
  for (const { id, source, ...data } of await read('photos.json')) {
    const _id = `photo-${id}`;
    if (await exists(_id)) { console.log(`bỏ qua  ${_id}`); continue; }
    const asset = await client.assets.upload('image', createReadStream(path.join(imageDir, source)), {
      filename: `${id}.jpg`,
      creditLine: `${data.credit}, ${data.license}`,
      source: { id, name: 'wikimedia-commons', url: data.sourceUrl },
    });
    await client.create({ _id: `drafts.${_id}`, _type: 'photo', ...data, image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } }, sourcesChecked: false });
    console.log(`tạo nháp  ${_id}`);
  }
