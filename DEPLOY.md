# Triển khai

Site đang chạy tại <https://giotonganhvang.schoolsai.work> trên Cloudflare Workers + Static Assets (Worker `giotovang`, cấu hình trong `wrangler.jsonc`).

## Deploy bằng tay

Dùng sau khi Publish hoặc gỡ bài, cho đến khi nối xong các bước bên dưới:

```bash
npm run deploy
```

## Còn lại: tự build sau khi Publish

Nếu có sửa code dưới máy, commit và push lên `main` trước bước 1. Cloudflare build từ GitHub, nên mã trên GitHub phải có `wrangler.jsonc`.

### 1. Nối Worker với GitHub

Mở <https://dash.cloudflare.com> → **Workers & Pages** → `giotovang` → **Settings → Builds → Connect**.

| Ô | Giá trị |
|---|---|
| Repository | `nhannguyenalien/giotovang` (nếu không thấy, cấp thêm repo này cho ứng dụng Cloudflare trên GitHub) |
| Branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variable | `NODE_VERSION` = `24` |

Không cần thêm `SANITY_WRITE_TOKEN` vào Cloudflare.

### 2. Tạo Deploy Hook

**Settings → Builds → Deploy Hooks**, tên `sanity-publish`, branch `main`. Sao chép URL.

URL này cho phép bất kỳ ai gọi build, nên không đưa vào Git hay gửi cho người khác.

### 3. Tạo webhook trong Sanity

Mở <https://www.sanity.io/manage/project/5f8qkdk3/api> → **Webhooks → Create webhook**.

| Ô | Giá trị |
|---|---|
| Name | `Cloudflare build` |
| URL | URL Deploy Hook ở bước 2 |
| Dataset | `production` |
| Trigger on | Create, Update, Delete (cả ba, để gỡ bài cũng build lại) |
| Filter | `_type in ["post", "ceremony"]` |
| HTTP method | `POST` |
| Drafts, Versions | Tắt |

### 4. Kiểm tra

1. Publish một bài đã kiểm nguồn. Trong Worker → **Deployments** phải xuất hiện bản mới.
2. Mở bài trên domain, tắt JavaScript vẫn đọc được.
3. Unpublish thử một bài: sau lần build kế tiếp, URL trả về trang 404 và biến mất khỏi `/sitemap.xml`.
4. Trong Google Search Console: thêm property, gửi `https://giotonganhvang.schoolsai.work/sitemap.xml`, kiểm tra URL bài lịch 2027.
