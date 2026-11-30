import { createClient } from '@sanity/client';
import { SANITY } from '../../shared/config.js';
import { pathError } from '../../shared/paths.js';
import type { Ceremony, HomeSettings, Photo, Post, Temple } from './types';

// Xem trước bản nháp: chỉ khi chạy trên máy bằng `npm run dev:drafts`.
export const preview = import.meta.env.DEV && process.env.PREVIEW_DRAFTS === '1';

// Bản build không dùng token: chỉ đọc được nội dung đã Publish. useCdn tắt để lần build
// do webhook kích hoạt luôn lấy dữ liệu mới nhất.
export const client = createClient({
  ...SANITY,
  useCdn: false,
  perspective: preview ? 'drafts' : 'published',
  token: preview ? import.meta.env.SANITY_WRITE_TOKEN : undefined,
});

const QUERY = `{
  "posts": *[_type == "post" && defined(path) && defined(title)] | order(publishedAt desc){
    _id, _updatedAt, title, path, excerpt, body, mainImage, calendar, sources, publishedAt, seoTitle, seoDescription
  },
  "ceremonies": *[_type == "ceremony" && defined(solarDate) && defined(place)] | order(solarDate asc){
    _id, place, year, lunarDate, solarDate, solarEndDate, status, sources, verifiedAt, note
  },
  "temples": *[_type == "temple" && defined(name) && defined(location.lat) && defined(location.lng)] | order(location.lat desc){
    _id, name, kind, province, address, location, approximate, honoree, ceremonyDay, summary, sources
  },
  "photos": *[_type == "photo" && (defined(image.asset) || defined(url)) && defined(title)] | order(_createdAt desc){
    _id, _createdAt, title, image, url, thumbUrl, place, order, fromReader, period, credit, license, licenseUrl, sourceUrl
  },
  "home": *[_type == "homeSettings" && _id == "homeSettings"][0]{
    heroTitle, heroText, "heroVideoUrl": heroVideo.asset->url, heroPoster
  }
}`;

type Content = { posts: Post[]; ceremonies: Ceremony[]; temples: Temple[]; photos: Photo[]; home: HomeSettings | null };

let cache: Promise<Content> | undefined;

const load = async (): Promise<Content> => {
  const content = await client.fetch<Content>(QUERY);
  // Dữ liệu tạo qua API không đi qua kiểm tra của Studio, nên dừng build nếu đường dẫn hỏng.
  const seen = new Set<string>();
  // Khi xem bản nháp, một nháp còn dở không nên làm hỏng cả trang.
  if (preview) content.posts = content.posts.filter((p) => !pathError(p.path));
  for (const post of content.posts) {
    const error = pathError(post.path) ?? (seen.has(post.path) ? 'bị trùng' : null);
    if (error) throw new Error(`Bài ${post._id}, đường dẫn "${post.path}": ${error}`);
    seen.add(post.path);
  }
  return content;
};

// Một lần gọi API cho cả lần build. Khi chạy dev thì luôn lấy mới.
export const getContent = () => (import.meta.env.DEV ? load() : (cache ??= load()));
