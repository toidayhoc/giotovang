// Bật form "Gửi nơi thờ Tổ": tạo một token Sanity mới và đưa thẳng vào Cloudflare Worker.
// Token không được in ra màn hình và không lưu vào tệp nào.
//   npm run form:secret          (chạy một lần; cần đã đăng nhập `sanity` và `wrangler`)
import { execFileSync } from 'node:child_process';
import { SANITY } from '../shared/config.js';

const root = new URL('..', import.meta.url).pathname;
const run = (args, options = {}) => execFileSync('npx', args, { cwd: root, encoding: 'utf8', ...options });

const output = run(
  ['sanity', 'tokens', 'add', 'giotovang-form', '--role=editor', `--project=${SANITY.projectId}`, '--yes', '--json'],
  { cwd: `${root}studio`, stdio: ['ignore', 'pipe', 'ignore'] },
);
const { token } = JSON.parse(output.slice(output.indexOf('{')));
if (!token) throw new Error('Sanity không trả về token');

try {
  run(['wrangler', 'secret', 'put', 'SANITY_SUBMIT_TOKEN'], { input: token, stdio: ['pipe', 'inherit', 'inherit'] });
} catch {
  console.error('Chưa lưu được vào Cloudflare. Token "giotovang-form" đã tạo: xoá nó trong Sanity trước khi chạy lại.');
  process.exit(1);
}
console.log('Đã bật form. Gửi thử tại https://giotonganhvang.schoolsai.work/gui-noi-tho/');
