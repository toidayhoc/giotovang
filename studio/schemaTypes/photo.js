import { defineField, defineType } from 'sanity';

export const photo = defineType({
  name: 'photo',
  title: 'Ảnh tư liệu',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Chú thích', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'image',
      title: 'Ảnh',
      type: 'image',
      options: { hotspot: true },
      hidden: ({ document }) => Boolean(document?.url),
      validation: (r) => r.custom((value, { document }) => (value?.asset || document?.url ? true : 'Cần tải ảnh lên')),
    }),
    // Ảnh người đọc đóng góp, đã duyệt: tệp nằm trong kho R2. Do hệ thống điền.
    defineField({ name: 'url', title: 'Ảnh trong kho đóng góp', type: 'url', readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: 'thumbUrl', title: 'Bản thu nhỏ', type: 'url', readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: 'width', type: 'number', hidden: true }),
    defineField({ name: 'height', type: 'number', hidden: true }),
    defineField({ name: 'fromReader', title: 'Do người đọc đóng góp', type: 'boolean', readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: 'place', title: 'Nơi thờ hoặc địa điểm', type: 'string' }),
    defineField({ name: 'period', title: 'Thời điểm chụp', type: 'string', description: 'Ví dụ: Khoảng 1920–1929, hoặc 2018.' }),
    defineField({ name: 'credit', title: 'Tác giả hoặc nơi giữ ảnh', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'license', title: 'Giấy phép', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'licenseUrl', title: 'Liên kết giấy phép', type: 'url' }),
    defineField({ name: 'sourceUrl', title: 'Trang nguồn của ảnh', type: 'url' }),
    defineField({ name: 'order', title: 'Thứ tự hiển thị', type: 'number', description: 'Số nhỏ hiện trước. Ảnh đầu tiên hiện lớn.' }),
    defineField({
      name: 'sourcesChecked',
      title: 'Tôi đã kiểm tra quyền sử dụng ảnh',
      type: 'boolean',
      initialValue: false,
      validation: (r) => r.custom((v) => (v === true ? true : 'Kiểm tra quyền sử dụng rồi bật ô này trước khi Publish')),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'credit', media: 'image' } },
});
