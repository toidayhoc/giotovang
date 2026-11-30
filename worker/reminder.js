// Chạy mỗi sáng: nhắc khi còn thông tin người đọc gửi chưa duyệt.
import { REVIEW_URL } from './notify.js';
import { querySanity } from './sanity.js';

const QUERY = `{
  "drafts": *[_type == "temple" && fromReader == true && _id in path("drafts.**")] | order(_createdAt asc){ _id, name, province, _createdAt },
  "published": *[_type == "temple" && fromReader == true && !(_id in path("drafts.**"))]._id
}`;

export const remind = async (env, mail, fetcher = fetch) => {
  let pending;
  try {
    const { drafts, published } = await querySanity(env, fetcher, QUERY);
    // Bản nháp của mục đã đăng chỉ là đang sửa, không phải mục chờ duyệt.
    pending = drafts.filter((d) => !published.includes(d._id.replace(/^drafts\./, '')));
  } catch (error) {
    console.error('reminder failed:', error.message);
    return mail('Không kiểm tra được hàng chờ duyệt',
      `Sáng nay hệ thống không đọc được danh sách chờ duyệt (${error.message}).\nMở Studio để kiểm tra: ${REVIEW_URL}`);
  }
  if (!pending.length) return false;
  const lines = pending.slice(0, 20).map((d) => `- ${d.name} (${d.province}), gửi ngày ${d._createdAt.slice(0, 10).split('-').reverse().join('/')}`);
  if (pending.length > lines.length) lines.push(`… và ${pending.length - lines.length} mục khác`);
  return mail(`Còn ${pending.length} nơi thờ chờ duyệt`, `${lines.join('\n')}\n\nDuyệt tại: ${REVIEW_URL}`);
};
