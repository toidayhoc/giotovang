// Người xem yêu cầu gỡ một ảnh: gửi email cho admin, không tự xoá.
import { clean, validContact } from '../shared/photos.js';
import { failer, guard, succeed } from './http.js';

export const handleTakedown = async (request, env, { mail = async () => false } = {}) => {
  const fail = failer(request);
  const done = () => succeed(request, '/yeu-cau-go/da-nhan/');
  const refused = await guard(request, env, 'application/x-www-form-urlencoded');
  if (refused) return refused;
  const body = await request.text();
  if (body.length > 5_000) return fail(413, 'Nội dung quá dài.');
  const input = Object.fromEntries(new URLSearchParams(body));
  if (input.website) return done();
  const photo = clean(input.photo), reason = clean(input.reason), contact = clean(input.senderContact);
  const errors = {};
  if (!/^[a-z0-9][\w.-]{0,79}$/i.test(photo)) errors.photo = 'Hãy mở form từ nút "Yêu cầu gỡ" dưới ảnh.';
  if (reason.length < 10 || reason.length > 500) errors.reason = 'Lý do cần từ 10 đến 500 ký tự.';
  if (contact.length > 120 || !validContact(contact)) errors.senderContact = 'Vui lòng nhập số điện thoại hoặc email hợp lệ.';
  if (Object.keys(errors).length) return fail(422, 'Vui lòng kiểm tra lại thông tin.', errors);
  const sent = await mail(`Yêu cầu gỡ ảnh ${photo}`,
    `Ảnh: ${photo}\nLý do: ${reason}\nLiên hệ: ${contact}\n\nNếu đồng ý gỡ, chạy trong thư mục dự án:\nnpm run anh:go -- ${photo}`);
  return sent ? done() : fail(502, 'Chưa gửi được yêu cầu. Vui lòng thử lại sau.');
};
