import { defineField, defineType } from 'sanity';
import { youtubeId } from '../../shared/youtube.js';

export const youtube = defineType({
  name: 'youtube',
  title: 'Video YouTube',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'Liên kết video',
      type: 'url',
      description: 'Video ở chế độ Công khai hoặc Không công khai. Video Riêng tư không phát được trên website.',
      validation: (r) => r.required().custom((value) => (!value || youtubeId(value) ? true : 'Liên kết YouTube không hợp lệ')),
    }),
    defineField({ name: 'title', title: 'Tên video', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'caption', title: 'Chú thích', type: 'string' }),
    defineField({ name: 'uploadDate', title: 'Ngày tải lên', type: 'date' }),
  ],
  preview: { select: { title: 'title', subtitle: 'url' } },
});
