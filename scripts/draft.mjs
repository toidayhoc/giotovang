import { pathError, postId } from '../shared/paths.js';
import { toBlocks } from './markdown.mjs';

// Dựng tài liệu nháp từ dữ liệu JSON. Luôn để sourcesChecked = false: người duyệt tự bật.
export const buildDraft = (input) => {
  const error = pathError(input.path);
  if (error) throw new Error(`${input.path ?? '(thiếu path)'}: ${error}`);
  if (!input.title) throw new Error(`${input.path}: thiếu title`);
  const doc = {
    _id: `drafts.${postId(input.path)}`,
    _type: 'post',
    title: input.title,
    path: input.path,
    excerpt: input.excerpt,
    body: toBlocks(input.body),
    calendar: input.calendar,
    sources: (input.sources ?? []).map((s, i) => ({ _type: 'source', _key: `n${i}`, title: s.title, url: s.url })),
    sourcesChecked: false,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
  return JSON.parse(JSON.stringify(doc)); // bỏ các trường undefined
};
