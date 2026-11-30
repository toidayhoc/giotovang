// Phần dùng chung cho các form gửi lên Worker.
const page = (title, items) =>
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui;max-width:36rem;margin:3rem auto;padding:0 1rem"><h1>${title}</h1><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul><p>Bấm nút Quay lại của trình duyệt để sửa.</p></body></html>`;

// Lỗi chỉ chứa câu chữ cố định của hệ thống, không lặp lại dữ liệu người gửi.
export const failer = (request) => (status, message, errors) =>
  (request.headers.get('Accept') ?? '').includes('application/json')
    ? Response.json({ ok: false, message, errors }, { status })
    : new Response(page(message, Object.values(errors ?? {})), { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

export const succeed = (request, donePath) =>
  (request.headers.get('Accept') ?? '').includes('application/json')
    ? Response.json({ ok: true })
    : Response.redirect(new URL(donePath, request.url).href, 303);

// Trả về Response nếu phải từ chối, ngược lại trả về null.
export const guard = async (request, env, contentType) => {
  const fail = failer(request);
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  // Chỉ nhận form gửi từ chính website này.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return fail(403, 'Yêu cầu không hợp lệ.');
  if (!(request.headers.get('Content-Type') ?? '').startsWith(contentType)) return fail(415, 'Định dạng không được hỗ trợ.');
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.SUBMIT_LIMIT && !(await env.SUBMIT_LIMIT.limit({ key: ip })).success)
    return fail(429, 'Bạn gửi quá nhanh. Vui lòng thử lại sau ít phút.');
  return null;
};
