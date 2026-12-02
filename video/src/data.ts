// Dữ kiện dùng trong ảnh và video. Ngày dương đã đổi theo lịch Việt Nam 2027; lịch chính thức cần xác nhận.
export const TIMELINE = [
  { date: '11/02', day: 'Thứ Năm', lunar: '6/1', place: 'Huế', event: 'Lễ Minh niên, mở hàng năm mới' },
  { date: '23–24/02', day: 'Thứ Ba, Tư', lunar: '18–19/1', place: 'Châu Khê, Hải Phòng', event: 'Giỗ tổ nghề Lưu Xuân Tín' },
  { date: '13–15/03', day: 'Thứ Bảy – Thứ Hai', lunar: '6–8/2', place: 'Lệ Châu Hội Quán, TP.HCM', event: 'Kỳ lễ ba ngày' },
  { date: '14/03', day: 'Chủ Nhật', lunar: '7/2', place: 'Huế, TP.HCM và nhiều nơi', event: 'CHÁNH GIỖ TỔ NGHỀ KIM HOÀN', main: true },
  { date: '18–19/03', day: 'Thứ Năm, Sáu', lunar: '11–12/2', place: 'Cần Thơ, Sóc Trăng', event: 'Giỗ Tổ tại miền Tây' },
  { date: '03/04', day: 'Thứ Bảy', lunar: '27/2', place: 'Huế, làng Kế Môn', event: 'Giỗ Tổ ngày 27 tháng 2' },
  { date: 'Đầu 05', day: 'Dự kiến', lunar: 'đầu tháng 4', place: 'Đồng Xâm, Hưng Yên', event: 'Lễ hội đền thờ tổ nghề chạm bạc' },
  { date: '17/09', day: 'Thứ Sáu', lunar: '17/8', place: 'Kiêu Kỵ, Hà Nội', event: 'Giỗ tổ nghề quỳ vàng Nguyễn Quý Trị' },
];

export const DISCLAIMER = 'Lịch dự kiến theo ngày lễ truyền thống. Xác nhận với nơi tổ chức trước khi đi.';

export const CREDITS: Record<string, string> = {
  'tien-bao-1920.jpg': 'Ảnh: Xưởng thợ bạc hiệu Tiến Bảo, Hà Nội, khoảng 1920–1929 · Phạm vi công cộng',
  'le-chau-mat-tien.jpg': 'Ảnh: Thuydaonguyen · CC BY-SA 3.0 · đã cắt và chỉnh màu',
  'le-chau-chinh-dien.jpg': 'Ảnh: Bùi Thụy Đào Nguyên · CC BY-SA 3.0 · đã cắt và chỉnh màu',
  'kim-ngan-san.jpg': 'Ảnh: Christophe95 · CC BY-SA 4.0 · đã cắt và chỉnh màu',
  'kim-ngan-nghe-da.jpg': 'Ảnh: Christophe95 · CC BY-SA 4.0 · đã cắt và chỉnh màu',
  'hang-bac-2023.jpg': 'Ảnh: Benjamin Smith · CC BY-SA 4.0 · đã cắt và chỉnh màu',
};

// Toạ độ để đặt dấu trên bản đồ.
export const PLACES = [
  { n: 1, name: 'Châu Khê', lat: 20.876, lng: 106.193, date: '23–24/02', side: 'left' },
  { n: 2, name: 'Đồng Xâm', lat: 20.397, lng: 106.421, date: 'Đầu tháng 5', side: 'right' },
  { n: 3, name: 'Huế · Kế Môn', lat: 16.55, lng: 107.55, date: '14/03 và 03/04', side: 'left' },
  { n: 4, name: 'TP. Hồ Chí Minh', lat: 10.752, lng: 106.655, date: '13–15/03', side: 'right' },
  { n: 5, name: 'Cần Thơ', lat: 10.055, lng: 105.777, date: '18–19/03', side: 'left' },
  { n: 6, name: 'Sóc Trăng', lat: 9.609, lng: 105.974, date: '18–19/03', side: 'right' },
] as const;
