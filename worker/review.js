// Trang duyệt ảnh mở từ email: /duyet/anh/<id>?han=…&ky=…
// Mở link (GET) không đổi gì; chỉ nút bấm (POST) mới duyệt, từ chối hoặc gỡ.
import { approve, pendingImage, publicKey, readManifest, reject, takeDown } from './photos.js';
import { verify } from './sign.js';
import { PHOTO_URL } from '../shared/config.js';

const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex',
  'Content-Security-Policy': `default-src 'none'; img-src 'self' ${PHOTO_URL}; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
};

const html = (title, body, status = 200) =>
  new Response(
    `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>body{font-family:system-ui;max-width:42rem;margin:0 auto;padding:1.25rem;background:#fbf6ec;color:#2c1e15}img{max-width:100%;border-radius:.3rem}figure{margin:0 0 1.25rem;padding:.75rem;background:#fff;border:1px solid #e0cfa9}label{display:flex;gap:.6rem;align-items:flex-start;margin-top:.5rem}input{width:1.3rem;height:1.3rem}button{font:600 1rem system-ui;padding:.8rem 1.4rem;margin:0 .5rem .5rem 0;border:1px solid #8c2a1c;border-radius:.3rem;background:#fff;color:#8c2a1c}button.ok{background:#d7a84c;border-color:#d7a84c;color:#170b08}dl{display:grid;grid-template-columns:auto 1fr;gap:.2rem .8rem}dd{margin:0;overflow-wrap:anywhere}</style><h1>${esc(title)}</h1>${body}</html>`,
    { status, headers: HEADERS },
  );

export const handleReview = async (request, env, { fetcher = fetch, now = Date.now() } = {}) => {
  const url = new URL(request.url);
  const [, id, file] = url.pathname.match(/^\/duyet\/anh\/([a-z0-9]+)(?:\/([\w.-]+))?$/) ?? [];
  const query = `?han=${url.searchParams.get('han')}&ky=${url.searchParams.get('ky')}`;
  if (!id || !(await verify(env, id, url.searchParams.get('han'), url.searchParams.get('ky'), now)))
    return html('Link không hợp lệ hoặc đã hết hạn', '<p>Mở link mới nhất trong email nhắc duyệt.</p>', 403);
  let manifest = await readManifest(env, id);
  if (!manifest) return html('Không còn lượt gửi này', '<p>Ảnh chờ duyệt quá 60 ngày được xoá tự động.</p>', 404);

  if (file) {
    const object = request.method === 'GET' && manifest.status === 'pending' && (await pendingImage(env, id, file));
    if (!object) return new Response('Not Found', { status: 404 });
    return new Response(object.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  }

  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return html('Yêu cầu không hợp lệ', '', 403);
    const form = await request.formData();
    const action = form.get('action');
    try {
      if (manifest.status === 'pending' && action === 'approve') {
        const selected = form.getAll('photo').map(Number);
        if (!selected.length) return html('Chưa chọn ảnh nào', `<p><a href="${esc(url.pathname + query)}">Quay lại</a></p>`, 422);
        await approve(env, manifest, selected, { fetcher });
      } else if (manifest.status === 'pending' && action === 'reject') await reject(env, manifest);
      else if (manifest.status === 'approved' && action === 'remove') await takeDown(env, manifest, { fetcher });
    } catch (error) {
      console.error('review failed:', error.message);
      return html('Chưa thực hiện được', `<p>Hệ thống gặp lỗi, chưa có gì được đăng. <a href="${esc(url.pathname + query)}">Thử lại</a></p>`, 502);
    }
    // Chuyển về trang xem để tải lại không gửi lệnh lần nữa.
    return Response.redirect(url.href, 303);
  }

  const info = `<dl><dt>Ghi công</dt><dd>${esc(manifest.credit)}</dd><dt>Địa điểm</dt><dd>${esc(manifest.place) || '(không ghi)'}</dd><dt>Thời điểm</dt><dd>${esc(manifest.period) || '(không ghi)'}</dd><dt>Liên hệ</dt><dd>${esc(manifest.senderContact)}</dd></dl>`;
  if (manifest.status === 'pending') {
    const figures = manifest.photos.map((p) =>
      `<figure><a href="${esc(`${url.pathname}/${p.n}.jpg${query}`)}"><img src="${esc(`${url.pathname}/${p.n}-nho.jpg${query}`)}" alt=""></a><label><input type="checkbox" name="photo" value="${p.n}" checked><span>${esc(p.caption)}</span></label></figure>`).join('');
    return html('Duyệt ảnh đóng góp', `${info}<p>Bỏ dấu chọn ở ảnh không đăng. Ảnh không chọn sẽ bị xoá. Chạm vào ảnh để xem lớn.</p><form method="post" action="${esc(url.pathname + query)}">${figures}<button class="ok" name="action" value="approve">Duyệt ảnh đã chọn</button><button name="action" value="reject">Từ chối tất cả</button></form>`);
  }
  if (manifest.status === 'approved') {
    const figures = manifest.photos.filter((p) => manifest.approved.includes(p.n)).map((p) =>
      `<figure><img src="${PHOTO_URL}/${publicKey(id, p.n, true)}" alt=""><figcaption>${esc(p.caption)}</figcaption></figure>`).join('');
    return html(`Đã đăng ${manifest.approved.length} ảnh`, `${info}<p>Website cập nhật sau khoảng một phút.</p>${figures}<form method="post" action="${esc(url.pathname + query)}"><button name="action" value="remove">Gỡ các ảnh này khỏi website</button></form>`);
  }
  return html(manifest.status === 'rejected' ? 'Đã từ chối, ảnh đã xoá' : 'Đã gỡ ảnh khỏi website', info);
};
