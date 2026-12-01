// Cụm bài viết: phần đầu của đường dẫn bài, ví dụ "lang-nghe/dinh-cong" thuộc cụm "lang-nghe".
// Cụm có ít nhất một bài đã đăng sẽ tự có trang riêng tại /<slug>/.
export const SECTIONS = [
  { slug: 'lich-gio-to', title: 'Lịch giỗ Tổ', description: 'Lịch giỗ Tổ nghề kim hoàn theo từng năm, ghi ngày âm lịch, dương lịch và nguồn.' },
  { slug: 'gio-to', title: 'Giỗ Tổ nghề kim hoàn', description: 'Các lễ giỗ Tổ nghề kim hoàn: thời gian, địa điểm và nghi thức.' },
  { slug: 'dia-diem', title: 'Nơi thờ Tổ', description: 'Nhà thờ Tổ, hội quán, đình, đền và miếu thờ Tổ nghề kim hoàn.' },
  { slug: 'lang-nghe', title: 'Làng và phố nghề', description: 'Các làng nghề, phố nghề vàng bạc và những người giữ nghề.' },
  { slug: 'nghe-kim-hoan', title: 'Nghề kim hoàn', description: 'Công việc của thợ kim hoàn, học nghề và đời sống nghề.' },
  { slug: 'kien-thuc', title: 'Kiến thức vàng bạc', description: 'Giải thích về tuổi vàng, cách nhận biết và bảo quản trang sức.' },
  { slug: 'than-tai', title: 'Vía Thần Tài', description: 'Ngày vía Thần Tài, tập tục và những lưu ý.' },
  { slug: 'tet', title: 'Tết', description: 'Vàng và trang sức trong phong tục ngày Tết.' },
  { slug: 'nghi-le', title: 'Chuẩn bị lễ giỗ Tổ', description: 'Văn khấn, mâm cúng, lời chúc và những việc cần chuẩn bị cho lễ giỗ Tổ.' },
];

export const sectionOf = (path) => (path.includes('/') ? SECTIONS.find((s) => s.slug === path.split('/')[0]) : undefined);
