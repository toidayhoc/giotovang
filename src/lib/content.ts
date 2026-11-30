import { createClient } from '@sanity/client';
import { SANITY } from '../../shared/config.js';
import { pathError } from '../../shared/paths.js';
import type { Ceremony, Post } from './types';

// Không dùng token: chỉ đọc được nội dung đã Publish. useCdn tắt để lần build
// do webhook kích hoạt luôn lấy dữ liệu mới nhất.
export const client = createClient({ ...SANITY, useCdn: false, perspective: 'published' });

const QUERY = `{
  "posts": *[_type == "post" && defined(path) && defined(title)] | order(publishedAt desc){
    _id, _updatedAt, title, path, excerpt, body, mainImage, calendar, sources, publishedAt, seoTitle, seoDescription
  },
  "ceremonies": *[_type == "ceremony" && defined(solarDate) && defined(place)] | order(solarDate asc){
    _id, place, year, lunarDate, solarDate, solarEndDate, status, sources, verifiedAt, note
  }
}`;

type Content = { posts: Post[]; ceremonies: Ceremony[] };

let cache: Promise<Content> | undefined;

const load = async (): Promise<Content> => {
  const content = await client.fetch<Content>(QUERY);
  // Dữ liệu tạo qua API không đi qua kiểm tra của Studio, nên dừng build nếu đường dẫn hỏng.
  const seen = new Set<string>();
  for (const post of content.posts) {
    const error = pathError(post.path) ?? (seen.has(post.path) ? 'bị trùng' : null);
    if (error) throw new Error(`Bài ${post._id}, đường dẫn "${post.path}": ${error}`);
    seen.add(post.path);
  }
  return content;
};

// Một lần gọi API cho cả lần build. Khi chạy dev thì luôn lấy mới.
export const getContent = () => (import.meta.env.DEV ? load() : (cache ??= load()));
