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

## Form gửi nơi thờ Tổ

Trang `/gui-noi-tho/` gửi tới `/api/noi-tho` (mã trong `worker/`). Mỗi lần gửi tạo một **bản nháp** nơi thờ và một tài liệu liên hệ riêng tư.

Duyệt trong Studio:

1. Mở **Chờ duyệt: người đọc gửi**.
2. Xác minh nguồn và địa chỉ. Người gửi nằm ở **Liên hệ người gửi (riêng tư)**.
3. Bổ sung **Toạ độ** nếu thiếu, sửa nội dung, bật ô xác nhận rồi **Publish**. Bản đồ tự cập nhật.

Không đạt thì xoá bản nháp và tài liệu liên hệ. Thông tin cá nhân chỉ để ở tài liệu liên hệ, không chép vào nơi thờ (kể cả ô ghi chú), vì nơi thờ đã Publish đọc được công khai.

Chống spam: ô bẫy, chỉ nhận từ chính domain, 3 lần mỗi phút cho mỗi IP, tối đa 100 nháp chờ duyệt.

### Email báo

| Khi nào | Nội dung |
|---|---|
| Có người gửi | Tên, tỉnh thành, địa chỉ, link tới mục chờ duyệt |
| 07:00 mỗi ngày, khi còn mục chưa đăng | Danh sách mục chờ duyệt |
| Không lưu được vào Sanity | Toàn bộ nội dung form, để nhập tay |
| Sáng không đọc được hàng chờ | Cảnh báo để mở Studio kiểm tra |

Gửi bằng Cloudflare Email Routing của `toidayhoc.com`, từ `giotovang@toidayhoc.com`. Hộp thư nhận là secret `NOTIFY_TO` và phải là địa chỉ đã xác minh trong Email Routing. Đổi hộp thư:

```bash
npx wrangler secret put NOTIFY_TO
```

Lịch nhắc dùng hẹn giờ của Durable Object `Reminder` (tài khoản Free đã hết lượt cron): bắt đầu khi có mục mới, tự dừng khi hết mục chờ. Mục tạo thẳng trong Studio không khởi động lịch nhắc. Trên máy (`npx wrangler dev`) email chỉ được mô phỏng, không gửi thật.

Bật form (một lần, sau khi Worker đã deploy):

```bash
npm run form:secret
```

Lệnh tạo token Sanity `giotovang-form` và lưu thẳng thành secret `SANITY_SUBMIT_TOKEN` của Worker.

## Ảnh người đọc đóng góp

| Bước | Diễn ra ở đâu |
|---|---|
| Gửi | `/dong-gop-anh/`: trình duyệt thu nhỏ ảnh (2000 px và 640 px), bỏ EXIF, tối đa 10 ảnh một lượt |
| Chờ duyệt | Kho R2 riêng tư `giotovang-cho-duyet`; Worker lọc lại JPEG và bỏ dữ liệu mô tả |
| Duyệt | Link trong email: chọn ảnh rồi **Duyệt** hoặc **Từ chối**. Link có chữ ký, hết hạn sau 30 ngày; email nhắc mỗi sáng kèm link mới |
| Đăng | Ảnh được chọn sang kho `giotovang-anh` (`anh-giotovang.schoolsai.work`), tạo mục **Ảnh tư liệu** đã Publish |
| Hiển thị | Trang chủ 6 ảnh, `/tu-lieu/` chia 12 ảnh một trang |

Đừng chuyển tiếp email duyệt. Đổi token Sanity của form thì mọi link cũ hết hiệu lực.

**Gỡ ảnh:** trong 30 ngày, mở lại link duyệt và bấm **Gỡ các ảnh này**. Sau đó, hoặc khi gỡ từng ảnh:

```bash
npm run anh:go -- photo-gui-MÃ-ẢNH
```

Lệnh trên chỉ xem trước; thêm `--xoa` để xoá thật. Xoá mục trong Studio chỉ ẩn ảnh khỏi web, tệp vẫn còn trong kho.

Giới hạn: 40 lượt chờ duyệt; tệp trong kho chờ duyệt tự xoá sau 60 ngày (gồm cả thông tin liên hệ).

## Danh sách bài và cụm

- `/bai-viet/` liệt kê mọi bài, 12 bài một trang.
- Bài có đường dẫn `<cụm>/<tên>` thuộc cụm khai báo trong `shared/sections.js`; cụm có bài sẽ tự có trang `/<cụm>/`. Ví dụ `lang-nghe/dinh-cong` nằm trong `/lang-nghe/`.
- Đường dẫn một đoạn (ví dụ `to-nghe-kim-hoan`) không thuộc cụm nào. Không đặt đường dẫn bài trùng tên cụm.

## Ảnh và video của bài (Remotion)

Mã trong `video/`. Chạy trong thư mục đó, đặt `BROWSER` trỏ tới Google Chrome đã cài:

| Lệnh | Kết quả |
|---|---|
| `npm run voice` | Giọng đọc tiếng Việt (macOS `say`, giọng Linh) từ `content/kich-ban.json` |
| `BROWSER="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run stills` | Ảnh bìa, infographic và ảnh trong bài tại `out/anh/` |
| `npm run render` | Video (thêm `-- --browser-executable=… --chrome-mode=chrome-for-testing`) |

Video nhúng vào bài bằng khối **Video YouTube** trong Studio; dùng chế độ Công khai hoặc Không công khai.

Bài lịch 2027: `npm run drafts:lich-2027 -- --video <liên kết>` (ghi đè bản nháp, không Publish).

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
