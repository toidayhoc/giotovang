// Kiểm tra dữ liệu người đọc gửi. Dùng chung cho Worker và trang form.
import { PROVINCES } from './provinces.js';
import { TEMPLE_KINDS } from './temples.js';

export const FIELDS = {
  name: { label: 'Tên nơi thờ', required: true, min: 5, max: 150 },
  kind: { label: 'Loại', required: true, pick: true },
  province: { label: 'Tỉnh, thành', required: true, pick: true },
  address: { label: 'Địa chỉ', required: true, min: 10, max: 200 },
  mapLink: { label: 'Vị trí trên bản đồ', max: 500 },
  honoree: { label: 'Thờ ai', max: 200 },
  ceremonyDay: { label: 'Ngày giỗ, lễ hội âm lịch', max: 100 },
  summary: { label: 'Giới thiệu', max: 300 },
  source: { label: 'Nguồn thông tin', required: true, min: 5, max: 200 },
  sourceUrl: { label: 'Liên kết nguồn', max: 500 },
  senderName: { label: 'Tên của bạn', required: true, min: 2, max: 80 },
  senderContact: { label: 'Điện thoại hoặc email', required: true, min: 6, max: 120 },
};

// Nhận "16.47, 107.58" hoặc liên kết Google Maps đầy đủ. Liên kết rút gọn không đọc được.
export const parseLocation = (text = '') => {
  let value = String(text);
  try { value = decodeURIComponent(value); } catch {}
  const num = '(-?\\d{1,3}\\.\\d+)';
  const patterns = [
    `!3d${num}!4d${num}`,
    `[?&](?:q|query|ll)=${num},\\s*\\+?${num}`,
    `@${num},${num}`,
    `^\\s*${num}\\s*[,; ]\\s*${num}\\s*$`,
  ];
  for (const pattern of patterns) {
    const m = value.match(new RegExp(pattern));
    if (!m) continue;
    const lat = Number(m[1]), lng = Number(m[2]);
    if (lat >= 6 && lat <= 24 && lng >= 102 && lng <= 118) return { lat, lng };
  }
  return null;
};

const isWebUrl = (value) => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
};

export const validate = (input = {}) => {
  const data = {};
  const errors = {};
  for (const [key, rule] of Object.entries(FIELDS)) {
    // Bỏ ký tự điều khiển và gộp khoảng trắng.
    const value = String(input[key] ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!value) {
      if (rule.required) errors[key] = `Vui lòng ${rule.pick ? 'chọn' : 'nhập'} ${rule.label.toLowerCase()}.`;
      continue;
    }
    if (rule.min && value.length < rule.min) errors[key] = `${rule.label} cần ít nhất ${rule.min} ký tự.`;
    else if (rule.max && value.length > rule.max) errors[key] = `${rule.label} tối đa ${rule.max} ký tự.`;
    data[key] = value;
  }
  if (data.kind && !TEMPLE_KINDS.some((k) => k.value === data.kind)) errors.kind = 'Vui lòng chọn loại trong danh sách.';
  if (data.province && !PROVINCES.includes(data.province)) errors.province = 'Vui lòng chọn tỉnh, thành trong danh sách.';
  if (data.sourceUrl && !isWebUrl(data.sourceUrl)) errors.sourceUrl = 'Liên kết phải bắt đầu bằng http:// hoặc https://.';
  const contact = data.senderContact;
  if (contact && !errors.senderContact && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact) && contact.replace(/\D/g, '').length < 8)
    errors.senderContact = 'Vui lòng nhập số điện thoại hoặc email hợp lệ.';
  if (input.consent !== 'yes') errors.consent = 'Vui lòng đồng ý để ban quản trị liên hệ xác minh.';
  return { data, errors, ok: Object.keys(errors).length === 0 };
};
