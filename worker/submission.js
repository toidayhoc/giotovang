// Nhận form "Gửi nơi thờ Tổ": tạo bản nháp trong Sanity, admin duyệt bằng Publish.
import { SANITY } from '../shared/config.js';
import { kindTitle } from '../shared/temples.js';
import { FIELDS, parseLocation, validate } from '../shared/submission.js';
import { REVIEW_URL } from './notify.js';
import { querySanity, sanity } from './sanity.js';

const MAX_BODY = 20_000;
const MAX_PENDING = 100;

// Thông tin liên hệ để ở tài liệu riêng: ID có dấu "." nên không đọc được nếu không đăng nhập,
// kể cả trong dataset công khai. Không đưa thông tin này vào tài liệu "temple".
export const buildDocuments = (data, id, now) => {
  const location = parseLocation(data.mapLink);
  const day = now.slice(0, 10).split('-').reverse().join('/');
  const temple = {
    _id: `drafts.temple-gui-${id}`,
    _type: 'temple',
    name: data.name,
    kind: data.kind,
    province: data.province,
    address: data.address,
    ...(location && { location }),
    approximate: true,
    ...(data.honoree && { honoree: data.honoree }),
    ...(data.ceremonyDay && { ceremonyDay: data.ceremonyDay }),
    ...(data.summary && { summary: data.summary }),
    sources: [{ _type: 'source', _key: 'n0', title: data.source, ...(data.sourceUrl && { url: data.sourceUrl }) }],
    fromReader: true,
    reviewNote: `Người đọc gửi ngày ${day}. Cần xác minh trước khi Publish.${location ? '' : ' Chưa có toạ độ.'}`,
    sourcesChecked: false,
  };
  const contact = {
    _id: `submission.${id}`,
    _type: 'submission',
    templeName: data.name,
    templeId: `temple-gui-${id}`,
    senderName: data.senderName,
    senderContact: data.senderContact,
    ...(data.mapLink && { mapLink: data.mapLink }),
    createdAt: now,
  };
  return [temple, contact];
};

// Email báo có mục mới: không kèm thông tin liên hệ.
const newEntryText = (data) =>
  `Nơi thờ: ${data.name}\nTỉnh, thành: ${data.province}\nĐịa chỉ: ${data.address}\n\nDuyệt tại: ${REVIEW_URL}`;

// Email dự phòng khi không lưu được: kèm toàn bộ nội dung để không mất.
const backupText = (data, reason) =>
  [
    `Không lưu được vào Sanity (${reason}). Đây là toàn bộ nội dung người đọc gửi, hãy nhập lại trong Studio.`,
    '',
    ...Object.entries(FIELDS).filter(([key]) => data[key]).map(([key, field]) => `${field.label}: ${key === 'kind' ? kindTitle(data[key]) : data[key]}`),
  ].join('\n');

const page = (title, items) =>
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui;max-width:36rem;margin:3rem auto;padding:0 1rem"><h1>${title}</h1><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul><p>Bấm nút Quay lại của trình duyệt để sửa.</p></body></html>`;

export const handleSubmission = async (
  request,
  env,
  { fetcher = fetch, id = () => crypto.randomUUID().replaceAll('-', '').slice(0, 20), mail = async () => false, schedule = async () => {}, waitUntil = () => {} } = {},
) => {
  const url = new URL(request.url);
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  // Lỗi chỉ chứa câu chữ cố định của hệ thống, không lặp lại dữ liệu người gửi.
  const fail = (status, message, errors) =>
    wantsJson
      ? Response.json({ ok: false, message, errors }, { status })
      : new Response(page(message, Object.values(errors ?? {})), { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  const done = () =>
    wantsJson ? Response.json({ ok: true }) : Response.redirect(new URL('/gui-noi-tho/da-nhan/', url).href, 303);

  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  // Chỉ nhận form gửi từ chính website này.
  if (request.headers.get('Origin') !== url.origin) return fail(403, 'Yêu cầu không hợp lệ.');
  if (!(request.headers.get('Content-Type') ?? '').startsWith('application/x-www-form-urlencoded'))
    return fail(415, 'Định dạng không được hỗ trợ.');

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.SUBMIT_LIMIT && !(await env.SUBMIT_LIMIT.limit({ key: ip })).success)
    return fail(429, 'Bạn gửi quá nhanh. Vui lòng thử lại sau ít phút.');

  const body = await request.text();
  if (body.length > MAX_BODY) return fail(413, 'Nội dung quá dài.');
  const input = Object.fromEntries(new URLSearchParams(body));
  // Ô bẫy: người thật không nhìn thấy, chương trình tự động thường điền.
  if (input.website) return done();

  const { data, errors, ok } = validate(input);
  if (!ok) return fail(422, 'Vui lòng kiểm tra lại thông tin.', errors);
  try {
    const pending = await querySanity(env, fetcher, 'count(*[_type == "temple" && fromReader == true && _id in path("drafts.**")])');
    if (pending >= MAX_PENDING) return fail(429, 'Đang có nhiều thông tin chờ duyệt. Vui lòng thử lại sau.');
    const documents = buildDocuments(data, id(), new Date().toISOString());
    // Một giao dịch: cả hai tài liệu cùng được tạo hoặc không tạo gì.
    await sanity(env, fetcher, `mutate/${SANITY.dataset}`, {
      method: 'POST',
      body: JSON.stringify({ mutations: documents.map((create) => ({ create })) }),
    });
  } catch (error) {
    console.error('submission failed:', error.message);
    // Chỉ báo "đã nhận" khi email dự phòng thật sự gửi được.
    if (await mail(`Cần nhập tay: ${data.name}`, backupText(data, error.message))) return done();
    return env.SANITY_SUBMIT_TOKEN
      ? fail(502, 'Chưa lưu được thông tin. Vui lòng thử lại sau.')
      : fail(503, 'Chức năng gửi thông tin chưa được bật. Vui lòng thử lại sau.');
  }
  // Gửi email sau khi đã trả lời, người gửi không phải chờ.
  waitUntil(mail(`Mới chờ duyệt: ${data.name}`, newEntryText(data)));
  waitUntil(schedule().catch((error) => console.error('schedule failed:', error.message)));
  return done();
};
