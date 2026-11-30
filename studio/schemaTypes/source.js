import { defineField, defineType } from 'sanity';

export const source = defineType({
  name: 'source',
  title: 'Nguồn',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Tên nguồn', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'url',
      title: 'Liên kết',
      type: 'url',
      description: 'Để trống nếu là thông báo giấy hoặc trao đổi trực tiếp.',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'url' } },
});
