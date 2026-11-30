// Quy định cho ảnh người đọc đóng góp. Dùng chung cho trang gửi và Worker.
export const LIMITS = {
  photos: 10,
  // Trình duyệt thu nhỏ trước khi gửi: bản xem và bản nhỏ.
  fullEdge: 2000,
  thumbEdge: 640,
  fullBytes: 3_000_000,
  thumbBytes: 500_000,
  bodyBytes: 36_000_000,
  pendingBatches: 40,
};

export const LICENSE = 'Người đóng góp cho phép đăng';

export const PHOTO_FIELDS = {
  credit: { label: 'Tên ghi công', required: true, min: 2, max: 80 },
  period: { label: 'Thời điểm chụp', max: 60 },
  place: { label: 'Nơi thờ hoặc địa điểm', max: 150 },
  senderContact: { label: 'Điện thoại hoặc email', required: true, min: 6, max: 120 },
};
export const CAPTION = { label: 'Chú thích', min: 5, max: 160 };

export const clean = (value) => String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();

export const validContact = (value) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) || value.replace(/\D/g, '').length >= 8;

export const validateContribution = (input, captions) => {
  const data = {};
  const errors = {};
  for (const [key, rule] of Object.entries(PHOTO_FIELDS)) {
    const value = clean(input[key]);
    if (!value) {
      if (rule.required) errors[key] = `Vui lòng nhập ${rule.label.toLowerCase()}.`;
      continue;
    }
    if (rule.min && value.length < rule.min) errors[key] = `${rule.label} cần ít nhất ${rule.min} ký tự.`;
    else if (value.length > rule.max) errors[key] = `${rule.label} tối đa ${rule.max} ký tự.`;
    data[key] = value;
  }
  if (data.senderContact && !errors.senderContact && !validContact(data.senderContact))
    errors.senderContact = 'Vui lòng nhập số điện thoại hoặc email hợp lệ.';
  data.captions = captions.map(clean);
  if (!captions.length) errors.photos = 'Vui lòng chọn ít nhất một ảnh.';
  else if (captions.length > LIMITS.photos) errors.photos = `Mỗi lần gửi tối đa ${LIMITS.photos} ảnh.`;
  else if (data.captions.some((c) => c.length < CAPTION.min || c.length > CAPTION.max))
    errors.photos = `Mỗi ảnh cần chú thích từ ${CAPTION.min} đến ${CAPTION.max} ký tự.`;
  if (input.consent !== 'yes') errors.consent = 'Vui lòng xác nhận quyền chia sẻ ảnh.';
  return { data, errors, ok: Object.keys(errors).length === 0 };
};
