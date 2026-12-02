import { defineArrayMember, defineField, defineType } from 'sanity';
import { SANITY } from '../../shared/config.js';
import { pathError } from '../../shared/paths.js';
import { PLACES } from '../../shared/places.js';

const uniquePath = async (value, context) => {
  const error = pathError(value);
  if (error) return error;
  const id = context.document._id.replace(/^drafts\./, '');
  const taken = await context
    .getClient({ apiVersion: SANITY.apiVersion })
    .fetch(`count(*[_type == "post" && path == $path && !(_id in [$id, "drafts." + $id])])`, { path: value, id }, { perspective: 'raw' });
  return taken ? 'Đã có bài khác dùng đường dẫn này' : true;
};

export const post = defineType({
  name: 'post',
  title: 'Bài viết',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Tiêu đề', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'path',
      title: 'Đường dẫn',
      type: 'string',
      description:
        'Ví dụ: lich-gio-to/2027. Nếu đổi sau khi đã đăng, thêm chuyển hướng 301 vào public/_redirects.',
      validation: (r) => r.custom(uniquePath),
    }),
    defineField({
      name: 'excerpt',
      title: 'Tóm tắt',
      type: 'text',
      rows: 3,
      description: 'Hiện ở trang chủ và làm mô tả tìm kiếm nếu ô mô tả SEO để trống.',
      validation: (r) => r.required().max(300),
    }),
    defineField({
      name: 'mainImage',
      title: 'Ảnh chính và ảnh chia sẻ',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Mô tả ảnh',
          type: 'string',
          validation: (r) => r.custom((alt, { parent }) => (parent?.asset && !alt ? 'Cần mô tả ảnh' : true)),
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Nội dung',
      type: 'array',
      of: [
        defineArrayMember({ type: 'block' }),
        defineArrayMember({ type: 'youtube' }),
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Mô tả ảnh', type: 'string', validation: (r) => r.required() })],
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'calendar',
      title: 'Chèn bảng lịch lễ',
      type: 'object',
      description: 'Bảng lấy dữ liệu từ mục Lịch lễ. Để trống cả hai ô nếu bài không cần bảng.',
      fields: [
        defineField({ name: 'year', title: 'Theo năm', type: 'number', validation: (r) => r.integer().min(1900).max(2200) }),
        defineField({
          name: 'place',
          title: 'Theo địa điểm',
          type: 'string',
          options: { list: PLACES.map((p) => ({ title: p.name, value: p.key })) },
        }),
      ],
    }),
    defineField({
      name: 'sources',
      title: 'Nguồn tham khảo',
      type: 'array',
      of: [defineArrayMember({ type: 'source' })],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'sourcesChecked',
      title: 'Tôi đã kiểm tra nguồn và ngày lễ trong bài',
      type: 'boolean',
      initialValue: false,
      validation: (r) => r.custom((v) => (v === true ? true : 'Kiểm tra nguồn rồi bật ô này trước khi Publish')),
    }),
    defineField({ name: 'publishedAt', title: 'Ngày đăng', type: 'datetime', initialValue: () => new Date().toISOString() }),
    defineField({ name: 'seoTitle', title: 'Tiêu đề SEO', type: 'string', validation: (r) => r.max(70).warning() }),
    defineField({ name: 'seoDescription', title: 'Mô tả SEO', type: 'text', rows: 2, validation: (r) => r.max(170).warning() }),
  ],
  preview: { select: { title: 'title', subtitle: 'path', media: 'mainImage' } },
});
