// Chỉ nhận JPEG. Kiểm cấu trúc thật của tệp, bỏ toàn bộ dữ liệu mô tả (EXIF, GPS, XMP, ghi chú)
// và mọi thứ nằm sau điểm kết thúc ảnh, rồi trả về kích thước.
const SIZE_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

export const sanitizeJpeg = (input) => {
  const b = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const parts = [b.subarray(0, 2)];
  let i = 2, width = 0, height = 0, scans = 0;
  while (i + 1 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) { i++; continue; }
    if (marker === 0xd9) {
      if (!scans || !width || !height) return null;
      parts.push(b.subarray(i, i + 2));
      const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of parts) { bytes.set(p, at); at += p.length; }
      return { bytes, width, height };
    }
    if (i + 3 >= b.length) return null;
    const length = (b[i + 2] << 8) | b[i + 3];
    let end = i + 2 + length;
    if (length < 2 || end > b.length) return null;
    if (SIZE_MARKERS.has(marker) && length >= 7) {
      height = (b[i + 5] << 8) | b[i + 6];
      width = (b[i + 7] << 8) | b[i + 8];
    }
    if (marker === 0xda) {
      scans++;
      // Đi qua dữ liệu ảnh nén tới dấu kế tiếp (bỏ qua byte đệm và dấu khởi động lại).
      // indexOf chạy ở mã máy, giữ thời gian CPU thấp.
      for (;;) {
        end = b.indexOf(0xff, end);
        if (end < 0 || end + 1 >= b.length) return null;
        const next = b[end + 1];
        if (next !== 0x00 && !(next >= 0xd0 && next <= 0xd7)) break;
        end += 1;
      }
    }
    // Giữ APP0 (JFIF), APP2 (hồ sơ màu), APP14 (Adobe); bỏ các APP khác và chú thích.
    const metadata = marker === 0xfe || (marker >= 0xe0 && marker <= 0xef && ![0xe0, 0xe2, 0xee].includes(marker));
    if (!metadata) parts.push(b.subarray(i, end));
    i = end;
  }
  return null;
};
