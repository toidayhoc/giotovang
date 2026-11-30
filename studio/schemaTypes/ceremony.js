import { defineArrayMember, defineField, defineType } from 'sanity';
import { CEREMONY_STATUS, PLACES, placeName, statusTitle } from '../../shared/places.js';

export const ceremony = defineType({
  name: 'ceremony',
  title: 'Lịch lễ',
  type: 'document',
  fields: [
    defineField({
      name: 'place',
      title: 'Địa điểm',
      type: 'string',
      options: { list: PLACES.map((p) => ({ title: p.name, value: p.key })) },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'year', title: 'Năm dương lịch', type: 'number', validation: (r) => r.required().integer().min(1900).max(2200) }),
    defineField({
      name: 'lunarDate',
      title: 'Mốc âm lịch',
      type: 'string',
      description: 'Ghi theo nguồn, ví dụ "ngày … tháng … âm lịch".',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'solarDate',
      title: 'Ngày dương lịch',
      type: 'date',
      validation: (r) =>
        r.required().custom((date, { document }) =>
          date && document?.year && Number(date.slice(0, 4)) !== document.year ? 'Ngày dương lịch phải thuộc năm đã chọn' : true,
        ),
    }),
    defineField({
      name: 'solarEndDate',
      title: 'Ngày kết thúc (nếu lễ nhiều ngày)',
      type: 'date',
      validation: (r) =>
        r.custom((end, { document }) => (end && end < document?.solarDate ? 'Ngày kết thúc phải sau ngày bắt đầu' : true)),
    }),
    defineField({
      name: 'status',
      title: 'Trạng thái',
      type: 'string',
      options: { list: CEREMONY_STATUS, layout: 'radio' },
      initialValue: 'expected',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'sources',
      title: 'Nguồn',
      type: 'array',
      of: [defineArrayMember({ type: 'source' })],
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: 'verifiedAt', title: 'Ngày kiểm chứng', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'note', title: 'Ghi chú', type: 'text', rows: 2 }),
  ],
  orderings: [{ title: 'Ngày lễ', name: 'solarDate', by: [{ field: 'solarDate', direction: 'asc' }] }],
  preview: {
    select: { place: 'place', year: 'year', date: 'solarDate', status: 'status' },
    prepare: ({ place, year, date, status }) => ({
      title: `${placeName(place) || 'Chưa chọn địa điểm'} ${year || ''}`,
      subtitle: [date, statusTitle(status)].filter(Boolean).join(' · '),
    }),
  },
});
