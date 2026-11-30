// Gỡ một ảnh khỏi website: xoá mục trong Sanity và tệp trong kho công khai.
//   npm run anh:go -- photo-gui-<mã>            xem sẽ xoá gì
//   npm run anh:go -- photo-gui-<mã> --xoa      xoá thật
import { execFileSync } from 'node:child_process';
import { createClient } from '@sanity/client';
import { PHOTO_URL, SANITY } from '../shared/config.js';

const [id, flag] = process.argv.slice(2);
if (!id) throw new Error('Cần mã ảnh, ví dụ: npm run anh:go -- photo-gui-abc-0');
const client = createClient({ ...SANITY, token: process.env.SANITY_WRITE_TOKEN, useCdn: false });
const doc = await client.fetch('*[_type == "photo" && _id == $id][0]{_id,title,credit,url,thumbUrl}', { id });
if (!doc) throw new Error(`Không tìm thấy ảnh ${id}`);
const keys = [doc.url, doc.thumbUrl].filter((u) => u?.startsWith(`${PHOTO_URL}/`)).map((u) => u.slice(PHOTO_URL.length + 1));
console.log(`Ảnh: ${doc.title} (${doc.credit})`);
console.log(`Tệp trong kho: ${keys.join(', ') || 'không có (ảnh lưu trong Sanity)'}`);
if (flag !== '--xoa') {
  console.log('Chưa xoá gì. Thêm --xoa để xoá vĩnh viễn.');
  process.exit(0);
}
await client.delete(id);
for (const key of keys)
  execFileSync('npx', ['wrangler', 'r2', 'object', 'delete', `giotovang-anh/${key}`, '--remote'], { stdio: 'inherit' });
console.log('Đã gỡ. Website cập nhật sau khoảng một phút; bộ đệm ảnh hết hạn trong tối đa một ngày.');
