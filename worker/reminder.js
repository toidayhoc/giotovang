// Nhắc mỗi sáng khi còn thông tin người đọc gửi chưa duyệt.
// Dùng hẹn giờ của Durable Object (không tốn lượt cron của tài khoản): có mục mới thì đặt hẹn,
// còn mục chờ thì tự hẹn tiếp sáng hôm sau, hết mục thì dừng.
import { SITE_URL } from '../shared/config.js';
import { REVIEW_URL } from './notify.js';
import { listPending } from './photos.js';
import { reviewUrl } from './sign.js';
import { querySanity } from './sanity.js';

const QUERY = `{
  "drafts": *[_type == "temple" && fromReader == true && _id in path("drafts.**")] | order(_createdAt asc){ _id, name, province, _createdAt },
  "published": *[_type == "temple" && fromReader == true && !(_id in path("drafts.**"))]._id
}`;

// Trả về true nếu cần nhắc tiếp: còn mục chờ, hoặc chưa kiểm tra được.
export const remind = async (env, mail, fetcher = fetch) => {
  let pending;
  try {
    const { drafts, published } = await querySanity(env, fetcher, QUERY);
    // Bản nháp của mục đã đăng chỉ là đang sửa, không phải mục chờ duyệt.
    pending = drafts.filter((d) => !published.includes(d._id.replace(/^drafts\./, '')));
  } catch (error) {
    console.error('reminder failed:', error.message);
    await mail('Không kiểm tra được hàng chờ duyệt',
      `Sáng nay hệ thống không đọc được danh sách chờ duyệt (${error.message}).\nMở Studio để kiểm tra: ${REVIEW_URL}`);
    return true;
  }
  if (!pending.length) return false;
  const lines = pending.slice(0, 20).map((d) => `- ${d.name} (${d.province}), gửi ngày ${d._createdAt.slice(0, 10).split('-').reverse().join('/')}`);
  if (pending.length > lines.length) lines.push(`… và ${pending.length - lines.length} mục khác`);
  await mail(`Còn ${pending.length} nơi thờ chờ duyệt`, `${lines.join('\n')}\n\nDuyệt tại: ${REVIEW_URL}`);
  return true;
};

const DAY = 86_400_000;
// 00:00 UTC kế tiếp, tức 07:00 giờ Việt Nam.
export const nextMorning = (now) => (Math.floor(now / DAY) + 1) * DAY;

// Đã có hẹn thì giữ nguyên.
export const arm = async (storage, now = Date.now()) => {
  if ((await storage.getAlarm()) === null) await storage.setAlarm(nextMorning(now));
};

// Ảnh chờ duyệt: gửi kèm link mới cho từng lượt.
export const remindPhotos = async (env, mail, now = Date.now()) => {
  if (!env.PENDING) return false;
  try {
    const pending = await listPending(env);
    if (!pending.length) return false;
    const lines = await Promise.all(pending.slice(0, 20).map(async (m) =>
      `- ${m.count} ảnh từ ${m.credit}:\n  ${await reviewUrl(env, SITE_URL, m.id, now)}`));
    if (pending.length > lines.length) lines.push(`… và ${pending.length - lines.length} lượt khác`);
    await mail(`Còn ${pending.length} lượt ảnh chờ duyệt`, lines.join('\n'));
  } catch (error) {
    console.error('photo reminder failed:', error.message);
    await mail('Không kiểm tra được ảnh chờ duyệt', `Sáng nay hệ thống không đọc được kho ảnh chờ duyệt (${error.message}).`);
  }
  return true;
};

export const onAlarm = async (storage, env, mail, { now = Date.now(), fetcher = fetch } = {}) => {
  const results = [await remind(env, mail, fetcher), await remindPhotos(env, mail, now)];
  if (results.some(Boolean)) await storage.setAlarm(nextMorning(now));
};
