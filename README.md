# Giỗ Tổ Ngành Vàng

Website tĩnh <https://giotonganhvang.schoolsai.work>: Astro trên Cloudflare Workers + Static Assets, nội dung trong Sanity.

| Thành phần | Địa chỉ |
|---|---|
| Studio soạn bài | <https://giotovang.sanity.studio> |
| Project Sanity | `5f8qkdk3`, dataset `production` (nội dung đã Publish đọc công khai) |
| Cloudflare | Worker `giotovang`, build `npm run build`, output `dist` |

Mã nguồn: `toidayhoc/giotovang`. Push lên `main` sẽ tự build và deploy. Webhook Sanity: xem [DEPLOY.md](DEPLOY.md).

## Quy trình đăng bài

1. Tạo nháp trong Studio, hoặc bằng script (xem dưới).
2. Kiểm tra nguồn và ngày lễ, bật ô **Tôi đã kiểm tra nguồn và ngày lễ trong bài**.
3. Bấm **Publish**. Webhook gọi Deploy Hook, Cloudflare build lại site và sitemap.

Gỡ bài (Unpublish hoặc Delete) cũng kích hoạt build lại.

Ngày lễ chỉ nhập ở mục **Lịch lễ**. Trang chủ và các bài có bật "Chèn bảng lịch lễ" cùng đọc dữ liệu này.

## Trang chủ

| Phần | Sửa ở Studio |
|---|---|
| Banner video | **Trang chủ**: tiêu đề, video MP4, ảnh chờ. Để trống video thì dùng `public/media/hero.mp4` |
| Bản đồ nơi thờ Tổ | **Nhà thờ Tổ (bản đồ)**: địa chỉ, toạ độ, nguồn. Ô ghi chú người duyệt không hiện trên web |
| Hình ảnh tư liệu | **Ảnh tư liệu**: ảnh, tác giả, giấy phép. Giữ nguyên ghi công với ảnh Creative Commons |
| Bài viết | **Bài viết** |

Xem trước cả bản nháp trên máy (cần `.env`):

```bash
npm run dev:drafts
```

Dựng lại video banner mặc định (cần ffmpeg):

```bash
node scripts/make-hero-video.mjs
```

Dữ liệu ban đầu của bản đồ và ảnh nằm trong `content/temples.json`, `content/photos.json`. Sau khi đã tạo trong Sanity, sửa trong Studio.

## Tạo nháp bằng script

Mỗi bài là một tệp trong `content/drafts/`:

```json
{
  "title": "Tiêu đề",
  "path": "lich-gio-to/2027",
  "excerpt": "Tóm tắt",
  "body": "## Mục\n\nĐoạn văn có [liên kết](/to-nghe-kim-hoan/).",
  "calendar": { "year": 2027 },
  "sources": [{ "title": "Tên nguồn", "url": "https://..." }]
}
```

```bash
npm run drafts
```

- ID cố định theo `path`, chạy lại không tạo bản trùng. Bài đã có được bỏ qua.
- Ghi đè nháp của một bài: `npm run drafts -- --replace content/drafts/ten-tep.json`
- Script không Publish, và luôn để ô kiểm nguồn ở trạng thái tắt.
- Token nằm trong `.env` (`SANITY_WRITE_TOKEN`), không đưa lên Git. Website build không cần token.

## Chạy trên máy

```bash
npm install
```

```bash
npm run dev
```

Studio trên máy (cần `npm --prefix studio install` lần đầu):

```bash
npm run studio
```

Đăng lại Studio sau khi sửa schema:

```bash
npm --prefix studio run deploy
```

## Lưu ý

- Đổi đường dẫn bài đã đăng: thêm dòng `301` vào `public/_redirects`.
- Thêm địa điểm: sửa `shared/places.js`, đăng lại Studio và push code.
- Danh sách "lễ sắp tới" ở trang chủ tính tại lúc build.
