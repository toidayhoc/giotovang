// Link duyệt có chữ ký và hạn dùng. Khoá ký được dẫn xuất từ secret sẵn có, không cần thêm secret.
const DAY = 86_400_000;
export const LINK_DAYS = 30;

const hex = (buffer) => [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, '0')).join('');
const hmac = async (keyBytes, text) => {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
};

export const signature = async (secret, id, expires) => {
  if (!secret) throw new Error('chưa có khoá để ký link');
  const key = await hmac(new TextEncoder().encode(secret), 'giotovang:review-links');
  return hex(await hmac(key, `${id}.${expires}`));
};

export const reviewUrl = async (env, origin, id, now = Date.now()) => {
  const expires = now + LINK_DAYS * DAY;
  return `${origin}/duyet/anh/${id}?han=${expires}&ky=${await signature(env.SANITY_SUBMIT_TOKEN, id, expires)}`;
};

export const verify = async (env, id, expires, given, now = Date.now()) => {
  if (!/^\d+$/.test(expires ?? '') || Number(expires) < now || !env.SANITY_SUBMIT_TOKEN) return false;
  const expected = await signature(env.SANITY_SUBMIT_TOKEN, id, Number(expires));
  if ((given ?? '').length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
};
