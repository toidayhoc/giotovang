import { SITE_URL } from '../../shared/config.js';
import { SECTIONS, sectionOf } from '../../shared/sections.js';
import type { Post } from './types';

// Các cụm đang có bài, theo thứ tự khai báo.
export const activeSections = (posts: Post[]) =>
  SECTIONS.map((section) => ({ ...section, posts: posts.filter((p) => sectionOf(p.path)?.slug === section.slug) })).filter((s) => s.posts.length > 0);

// Bài cùng cụm đứng trước, sau đó là bài mới nhất.
export const relatedPosts = (post: Post, posts: Post[], count = 5) => {
  const section = sectionOf(post.path)?.slug;
  const others = posts.filter((p) => p._id !== post._id);
  const same = section ? others.filter((p) => sectionOf(p.path)?.slug === section) : [];
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, count);
};

export const breadcrumbData = (items: { name: string; href: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${SITE_URL}${item.href}` })),
});
