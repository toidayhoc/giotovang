import { imageUrl } from './render';
import type { Photo } from './types';

// Ảnh đặt thứ tự 1 luôn đứng đầu, còn lại mới nhất trước.
export const newestFirst = (photos: Photo[]) =>
  [...photos].sort((a, b) => Number(b.order === 1) - Number(a.order === 1) || b._createdAt.localeCompare(a._createdAt));

// Ảnh biên tập nằm trong Sanity; ảnh người đọc đóng góp nằm trong kho R2 với hai cỡ làm sẵn.
export const photoSources = (photo: Photo, featured: boolean) =>
  photo.url
    ? { large: photo.url, shown: featured ? photo.url : (photo.thumbUrl ?? photo.url) }
    : { large: imageUrl(photo.image!, 1600), shown: imageUrl(photo.image!, featured ? 1200 : 700, featured ? 900 : 525) };
