import { defineArrayMember, defineField, defineType } from 'sanity';
import { TEMPLE_KINDS, kindTitle } from '../../shared/temples.js';

export const temple = defineType({
  name: 'temple',
  title: 'Nhà thờ Tổ (bản đồ)',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Tên nơi thờ', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'kind', title: 'Loại', type: 'string', options: { list: TEMPLE_KINDS }, validation: (r) => r.required() }),
    defineField({ name: 'province', title: 'Tỉnh, thành', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'address', title: 'Địa chỉ', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'location',
      title: 'Toạ độ',
      type: 'object',
      fields: [
        defineField({ name: 'lat', title: 'Vĩ độ', type: 'number', validation: (r) => r.required().min(6).max(24) }),
        defineField({ name: 'lng', title: 'Kinh độ', type: 'number', validation: (r) => r.required().min(102).max(118) }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({ name: 'approximate', title: 'Toạ độ chỉ gần đúng (theo đường hoặc phường)', type: 'boolean', initialValue: true }),
    defineField({ name: 'honoree', title: 'Thờ ai', type: 'string' }),
    defineField({ name: 'ceremonyDay', title: 'Ngày giỗ, lễ hội (âm lịch)', type: 'string' }),
    defineField({ name: 'summary', title: 'Giới thiệu ngắn', type: 'text', rows: 3, validation: (r) => r.max(300) }),
    defineField({ name: 'sources', title: 'Nguồn', type: 'array', of: [defineArrayMember({ type: 'source' })], validation: (r) => r.required().min(1) }),
    defineField({ name: 'fromReader', title: 'Do người đọc gửi', type: 'boolean', readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: 'reviewNote', title: 'Ghi chú cho người duyệt (không hiện trên web)', type: 'text', rows: 3 }),
    defineField({
      name: 'sourcesChecked',
      title: 'Tôi đã kiểm tra nguồn, địa chỉ và toạ độ',
      type: 'boolean',
      initialValue: false,
      validation: (r) => r.custom((v) => (v === true ? true : 'Kiểm tra rồi bật ô này trước khi Publish')),
    }),
  ],
  preview: {
    select: { title: 'name', kind: 'kind', province: 'province' },
    prepare: ({ title, kind, province }) => ({ title, subtitle: [kindTitle(kind), province].filter(Boolean).join(' · ') }),
  },
});
