// Email báo cho admin, gửi bằng Cloudflare Email Routing (chỉ tới hộp thư đã xác minh).
// Hộp thư nhận nằm trong secret NOTIFY_TO, không ghi vào mã nguồn.
export const FROM = 'giotovang@toidayhoc.com';
export const REVIEW_URL = 'https://giotovang.sanity.studio/structure/pendingTemples';

const base64 = (text) => {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
};

// Tiêu đề tiếng Việt: chia thành các đoạn mã hoá ngắn theo chuẩn email.
const encodeSubject = (subject) =>
  (subject.replace(/[\r\n]+/g, ' ').match(/.{1,16}/gu) ?? ['']).map((part) => `=?UTF-8?B?${base64(part)}?=`).join('\r\n ');

export const buildMime = ({ to, subject, text, date, id }) =>
  [
    `From: =?UTF-8?B?${base64('Giỗ Tổ Ngành Vàng')}?= <${FROM}>`,
    `To: <${to}>`,
    `Subject: ${encodeSubject(subject)}`,
    `Date: ${date.toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${id}@${FROM.split('@')[1]}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(text).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');

// Trả về hàm gửi; hàm này không ném lỗi mà trả về true/false.
export const createMailer = (env, EmailMessage) => async (subject, text) => {
  if (!env.NOTIFY || !env.NOTIFY_TO) return false;
  try {
    const raw = buildMime({ to: env.NOTIFY_TO, subject, text, date: new Date(), id: crypto.randomUUID() });
    await env.NOTIFY.send(new EmailMessage(FROM, env.NOTIFY_TO, raw));
    return true;
  } catch (error) {
    console.error('email failed:', error.message);
    return false;
  }
};
