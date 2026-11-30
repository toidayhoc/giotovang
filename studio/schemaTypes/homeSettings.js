import { defineField, defineType } from 'sanity';

export const homeSettings = defineType({
  name: 'homeSettings',
  title: 'Trang chủ',
  type: 'document',
  fields: [
    defineField({ name: 'heroTitle', title: 'Tiêu đề trên video', type: 'string', validation: (r) => r.max(80) }),
    defineField({ name: 'heroText', title: 'Dòng giới thiệu', type: 'text', rows: 2, validation: (r) => r.max(220) }),
    defineField({
      name: 'heroVideo',
      title: 'Video banner (MP4)',
      type: 'file',
      options: { accept: 'video/mp4' },
      description: 'Video ngang, không cần tiếng, nên dưới 8 MB. Để trống thì dùng video ánh vàng mặc định.',
    }),
    defineField({ name: 'heroPoster', title: 'Ảnh hiện trước khi video chạy', type: 'image', options: { hotspot: true } }),
  ],
  preview: { prepare: () => ({ title: 'Trang chủ' }) },
});
