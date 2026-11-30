import { defineField, defineType } from 'sanity';

// ID dạng "submission.…" nên chỉ người đã đăng nhập mới đọc được. Do form trên web tạo.
export const submission = defineType({
  name: 'submission',
  title: 'Liên hệ người gửi',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'templeName', title: 'Nơi thờ được gửi', type: 'string' }),
    defineField({ name: 'senderName', title: 'Người gửi', type: 'string' }),
    defineField({ name: 'senderContact', title: 'Điện thoại hoặc email', type: 'string' }),
    defineField({ name: 'mapLink', title: 'Vị trí người gửi nhập', type: 'string' }),
    defineField({ name: 'createdAt', title: 'Thời điểm gửi', type: 'datetime' }),
    defineField({ name: 'templeId', title: 'Mã nơi thờ', type: 'string' }),
  ],
  orderings: [{ title: 'Mới nhất', name: 'newest', by: [{ field: 'createdAt', direction: 'desc' }] }],
  preview: { select: { title: 'templeName', subtitle: 'senderName' } },
});
