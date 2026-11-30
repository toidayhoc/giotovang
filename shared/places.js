// Địa điểm tổ chức lễ. Thêm địa điểm mới ở đây để Studio và website cùng nhận.
// `key` đi vào dữ liệu lịch lễ, không đổi sau khi đã dùng.
export const PLACES = [
  { key: 'le-chau-hoi-quan', name: 'Lệ Châu Hội Quán' },
  { key: 'hue', name: 'Huế' },
];

export const placeName = (key) => PLACES.find((p) => p.key === key)?.name ?? key;

export const CEREMONY_STATUS = [
  { value: 'confirmed', title: 'Đã xác nhận' },
  { value: 'expected', title: 'Dự kiến, chưa có thông báo' },
  { value: 'changed', title: 'Đã thay đổi' },
  { value: 'cancelled', title: 'Đã hủy' },
];

export const statusTitle = (value) => CEREMONY_STATUS.find((s) => s.value === value)?.title ?? value;
