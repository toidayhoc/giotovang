import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseLocation } from '../shared/submission.js';
import { buildDocuments, handleSubmission } from '../worker/submission.js';

const ORIGIN = 'https://giotonganhvang.schoolsai.work';
const good = {
  name: 'Nhà thờ Tổ thử nghiệm', kind: 'nha-tho', province: 'Đà Nẵng', address: '1 Đường Thử Nghiệm, Đà Nẵng',
  mapLink: '16.0544, 108.2022', source: 'Ban quản lý cung cấp', senderName: 'Người Thử', senderContact: 'thu@example.com', consent: 'yes',
};

// Sanity giả, ghi lại mọi lời gọi.
const fakeSanity = (pending = 0, status = 200) => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    return Response.json(url.includes('/query/') ? { result: pending } : {}, { status });
  };
  return { calls, fetcher };
};

const post = (fields, { headers = {}, env = { SANITY_SUBMIT_TOKEN: 'test-token' }, sanity = fakeSanity(), mail, waitUntil } = {}) =>
  handleSubmission(
    new Request(`${ORIGIN}/api/noi-tho`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
      body: new URLSearchParams(fields).toString(),
    }),
    env,
    { fetcher: sanity.fetcher, id: () => 'abc123', ...(mail && { mail }), ...(waitUntil && { waitUntil }) },
  );

test('đọc toạ độ từ số và liên kết Google Maps', () => {
  assert.deepEqual(parseLocation('16.4788, 107.5872'), { lat: 16.4788, lng: 107.5872 });
  assert.deepEqual(parseLocation('https://www.google.com/maps/place/X/@10.75,106.65,17z/data=!3d10.752!4d106.655'), { lat: 10.752, lng: 106.655 });
  assert.deepEqual(parseLocation('https://maps.google.com/?q=21.03,105.85'), { lat: 21.03, lng: 105.85 });
  assert.equal(parseLocation('https://maps.app.goo.gl/abcd'), null);
  assert.equal(parseLocation('48.85, 2.35'), null);
});

test('gửi hợp lệ tạo đúng một nháp và một tài liệu liên hệ riêng tư', async () => {
  const sanity = fakeSanity();
  const response = await post(good, { sanity });
  assert.equal(response.status, 200);
  const { mutations } = JSON.parse(sanity.calls[1].init.body);
  const [temple, contact] = mutations.map((m) => m.create);
  assert.equal(temple._id, 'drafts.temple-gui-abc123');
  assert.equal(temple.sourcesChecked, false);
  assert.equal(contact._id, 'submission.abc123');
  assert.equal(contact.senderContact, 'thu@example.com');
});

test('thông tin người gửi không bao giờ nằm trong tài liệu sẽ công khai', () => {
  const [temple] = buildDocuments({ ...good, mapLink: 'https://maps.app.goo.gl/rieng' }, 'x', '2026-11-30T00:00:00Z');
  const text = JSON.stringify(temple);
  for (const secret of ['Người Thử', 'thu@example.com', 'maps.app.goo.gl']) assert.ok(!text.includes(secret), secret);
  assert.ok(!('location' in temple));
});

test('người gửi không đặt được trường của hệ thống', async () => {
  const sanity = fakeSanity();
  await post({ ...good, sourcesChecked: 'true', _id: 'temple-le-chau-hoi-quan', approximate: 'false' }, { sanity });
  const temple = JSON.parse(sanity.calls[1].init.body).mutations[0].create;
  assert.equal(temple._id, 'drafts.temple-gui-abc123');
  assert.equal(temple.sourcesChecked, false);
});

test('từ chối dữ liệu sai và không gọi Sanity', async () => {
  for (const bad of [{ name: '' }, { province: 'Paris' }, { kind: 'x' }, { sourceUrl: 'javascript:alert(1)' }, { senderContact: 'abc def' }, { consent: '' }]) {
    const sanity = fakeSanity();
    const response = await post({ ...good, ...bad }, { sanity });
    assert.equal(response.status, 422, JSON.stringify(bad));
    assert.equal(sanity.calls.length, 0);
  }
});

test('chặn nguồn lạ, gửi quá nhanh, bẫy tự động, hàng chờ đầy, thiếu token', async () => {
  assert.equal((await post(good, { headers: { Origin: 'https://example.com' } })).status, 403);
  assert.equal((await post(good, { env: { SANITY_SUBMIT_TOKEN: 't', SUBMIT_LIMIT: { limit: async () => ({ success: false }) } } })).status, 429);
  const trap = fakeSanity();
  assert.equal((await post({ ...good, website: 'spam' }, { sanity: trap })).status, 200);
  assert.equal(trap.calls.length, 0);
  assert.equal((await post(good, { sanity: fakeSanity(100) })).status, 429);
  assert.equal((await post(good, { env: {} })).status, 503);
  assert.equal((await post(good, { sanity: fakeSanity(0, 401) })).status, 502);
});

test('không có JavaScript thì chuyển tới trang đã nhận; trang lỗi không lặp lại dữ liệu', async () => {
  const ok = await post(good, { headers: { Accept: 'text/html' } });
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get('Location'), `${ORIGIN}/gui-noi-tho/da-nhan/`);
  const bad = await post({ ...good, province: '<script>x</script>' }, { headers: { Accept: 'text/html' } });
  assert.ok(!(await bad.text()).includes('<script>x'));
});
