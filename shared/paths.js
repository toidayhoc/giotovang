import { SECTIONS } from './sections.js';

// Đường dẫn bài viết không có dấu "/" ở đầu và cuối, ví dụ "lich-gio-to/2027".
export const PATH_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/;

// Trùng với trang hoặc tệp mà website tự tạo.
export const RESERVED_PATHS = ['404', 'index', 'gui-noi-tho', 'dong-gop-anh', 'tu-lieu', 'yeu-cau-go', 'bai-viet', ...SECTIONS.map((s) => s.slug)];
const RESERVED_PREFIXES = ['api/', 'duyet/', 'gui-noi-tho/', 'dong-gop-anh/', 'tu-lieu/', 'yeu-cau-go/', 'bai-viet/'];

export const pathError = (value) => {
  if (!value) return 'Cần nhập đường dẫn';
  if (!PATH_PATTERN.test(value))
    return 'Chỉ dùng chữ thường không dấu, số, "-" và "/". Không đặt "/" ở đầu hoặc cuối.';
  if (RESERVED_PATHS.includes(value) || RESERVED_PREFIXES.some((p) => value.startsWith(p)))
    return 'Đường dẫn này đã được website dùng';
  return null;
};

// ID cố định theo đường dẫn, để chạy lại script không tạo bản trùng.
// Không dùng dấu "." vì Sanity coi ID có "." là tài liệu riêng tư.
export const postId = (path) => `post-${path.replaceAll('/', '--')}`;
