# Triển khai

Site <https://giotonganhvang.schoolsai.work> chạy trên Cloudflare Workers + Static Assets (Worker `giotovang`, cấu hình trong `wrangler.jsonc`).

## Tự build

| Nguồn | Cách kích hoạt |
|---|---|
| Sửa mã | Push lên `main` của `toidayhoc/giotovang` |
| Publish hoặc gỡ nội dung | Webhook Sanity gọi Deploy Hook `sanity-publish` |

Cấu hình build (Worker → **Settings → Builds**): build `npm run build`, deploy `npx wrangler deploy`, thư mục gốc `/`, token `giotovang build token`, tắt preview builds. Phiên bản Node lấy từ `.nvmrc`. Không cần `SANITY_WRITE_TOKEN` trên Cloudflare. Form gửi nơi thờ dùng secret riêng `SANITY_SUBMIT_TOKEN` (đặt bằng `npm run form:secret`, giữ nguyên qua các lần build).

## Kho ảnh R2 (tạo một lần, trước khi deploy mã có `r2_buckets`)

```bash
npx wrangler r2 bucket create giotovang-cho-duyet
```

```bash
npx wrangler r2 bucket create giotovang-anh
```

```bash
npx wrangler r2 bucket lifecycle add giotovang-cho-duyet xoa-sau-60-ngay --expire-days 60
```

Gắn tên miền cho kho ảnh đã duyệt (ZONE_ID là mã zone `schoolsai.work`):

```bash
npx wrangler r2 bucket domain add giotovang-anh --domain anh-giotovang.schoolsai.work --zone-id ZONE_ID --min-tls 1.2
```

Không bật tên miền công khai cho `giotovang-cho-duyet`.

## Webhook Sanity

<https://www.sanity.io/manage/project/5f8qkdk3/api/webhooks>

| Ô | Giá trị |
|---|---|
| Name | `Cloudflare build` |
| URL | URL của Deploy Hook `sanity-publish` trong Cloudflare |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["post", "ceremony", "temple", "photo", "homeSettings"]` |
| HTTP method | `POST` |
| Drafts, Versions | Tắt |

URL Deploy Hook cho phép bất kỳ ai gọi build, nên không đưa vào Git hay gửi cho người khác. Nếu lộ, xoá hook, tạo hook mới và cập nhật webhook.

## Deploy bằng tay

Dự phòng khi build tự động gặp lỗi:

```bash
npm run deploy
```

## Kiểm tra sau bài đăng đầu tiên

1. Publish một bài đã kiểm nguồn. Worker → **Deployments** phải xuất hiện bản mới.
2. Mở bài trên domain, tắt JavaScript vẫn đọc được.
3. Unpublish thử một bài: sau lần build kế tiếp, URL trả về trang 404 và biến mất khỏi `/sitemap.xml`.
4. Trong Google Search Console: thêm property, gửi `https://giotonganhvang.schoolsai.work/sitemap.xml`, kiểm tra URL bài lịch 2027.
