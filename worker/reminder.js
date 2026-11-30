// Nhắc mỗi sáng khi còn thông tin người đọc gửi chưa duyệt.
// Dùng hẹn giờ của Durable Object (không tốn lượt cron của tài khoản): có mục mới thì đặt hẹn,
// còn mục chờ thì tự hẹn tiếp sáng hôm sau, hết mục thì dừng.
import { REVIEW_URL } from './notify.js';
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

export const onAlarm = async (storage, env, mail, { now = Date.now(), fetcher = fetch } = {}) => {
  if (await remind(env, mail, fetcher)) await storage.setAlarm(nextMorning(now));
};
