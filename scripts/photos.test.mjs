import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { sanitizeJpeg } from '../worker/jpeg.js';
import { handleUpload, listPending, readManifest } from '../worker/photos.js';
import { onAlarm } from '../worker/reminder.js';
import { handleReview } from '../worker/review.js';
import { reviewUrl, verify } from '../worker/sign.js';
import { handleTakedown } from '../worker/takedown.js';

const ORIGIN = 'https://giotonganhvang.schoolsai.work';
const jpeg = async (width, height, options = {}) => {
  let image = sharp({ create: { width, height, channels: 3, background: '#a0701e' } });
  if (options.exif) image = image.withExif({ IFD0: { Copyright: 'BI-MAT-EXIF' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '16/1 3/1 0/1' } });
  return new Uint8Array(await image.jpeg({ progressive: options.progressive }).toBuffer());
};

// Kho R2 giả trong bộ nhớ, trả danh sách từng trang nhỏ để thử phân trang.
const bucket = () => {
  const files = new Map();
  return {
    files,
    async put(key, value, options = {}) { files.set(key, { value: typeof value === 'string' ? new TextEncoder().encode(value) : new Uint8Array(value), ...options }); },
    async get(key) {
      const f = files.get(key);
      if (!f) return null;
      return { body: f.value, arrayBuffer: async () => f.value, json: async () => JSON.parse(new TextDecoder().decode(f.value)) };
    },
    async delete(keys) { for (const k of [keys].flat()) files.delete(k); },
    async list({ prefix, cursor = 0 }) {
      const all = [...files].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => a.localeCompare(b));
      const objects = all.slice(cursor, cursor + 2).map(([key, f]) => ({ key, customMetadata: f.customMetadata }));
      return { objects, truncated: cursor + 2 < all.length, cursor: cursor + 2 };
    },
  };
};
const environment = () => ({ SANITY_SUBMIT_TOKEN: 'khoa-thu', PENDING: bucket(), PUBLIC: bucket() });
const mailbox = () => { const sent = []; return { sent, mail: async (subject, text) => { sent.push({ subject, text }); return true; } }; };
const sanityFake = (status = 200) => { const calls = []; return { calls, fetcher: async (url, init) => { calls.push(JSON.parse(init.body ?? 'null')); return Response.json({}, { status }); } }; };

const upload = async (env, { photos, fields = {}, files, origin = ORIGIN, batch = 'lo1' } = {}) => {
  const list = photos ?? [{ caption: 'Xưởng thợ bạc' }, { caption: 'Bàn thờ Tổ nghề' }];
  const form = new FormData();
  const values = { credit: 'Gia đình Thử', senderContact: 'thu@example.com', consent: 'yes', place: 'Huế', ...fields };
  for (const [k, v] of Object.entries(values)) form.append(k, v);
  for (const [n, p] of list.entries()) {
    form.append('caption', p.caption);
    form.append('full', new Blob([files?.full ?? (await jpeg(1200, 900, { exif: true }))]), `${n}.jpg`);
    form.append('thumb', new Blob([files?.thumb ?? (await jpeg(640, 480))]), `${n}-nho.jpg`);
  }
  const box = mailbox(); const tasks = []; let scheduled = 0;
  const response = await handleUpload(
    new Request(`${ORIGIN}/api/anh`, { method: 'POST', headers: { Origin: origin, Accept: 'application/json' }, body: form }),
    env,
    { id: () => batch, mail: box.mail, schedule: async () => scheduled++, waitUntil: (t) => tasks.push(t) },
  );
  await Promise.all(tasks);
  return { response, box, scheduled };
};

const review = async (env, url, { method = 'GET', form, origin = ORIGIN, sanity = sanityFake() } = {}) => {
  const body = form && new URLSearchParams(form).toString();
  return handleReview(new Request(url, { method, body, headers: method === 'POST' ? { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' } : {} }), env, { fetcher: sanity.fetcher });
};

test('lọc JPEG: bỏ EXIF và dữ liệu thừa, vẫn mở được', async () => {
  for (const progressive of [false, true]) {
    const dirty = await jpeg(300, 200, { exif: true, progressive });
    assert.ok(Buffer.from(dirty).includes('BI-MAT-EXIF'));
    const clean = sanitizeJpeg(new Uint8Array([...dirty, ...Buffer.from('<script>phan-thua</script>')]));
    assert.deepEqual([clean.width, clean.height], [300, 200]);
    const text = Buffer.from(clean.bytes);
    assert.ok(!text.includes('BI-MAT-EXIF') && !text.includes('phan-thua'));
    const meta = await sharp(text).metadata();
    assert.equal(meta.exif, undefined);
    await sharp(text).raw().toBuffer();
  }
});

test('lọc JPEG: từ chối tệp không phải ảnh, bị cắt hoặc giả đuôi', async () => {
  const good = await jpeg(100, 80);
  for (const bad of [Buffer.from('%PDF-1.7'), Buffer.from('<svg onload=alert(1)>'), new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), good.subarray(0, good.length - 40), new Uint8Array(0)])
    assert.equal(sanitizeJpeg(new Uint8Array(bad)), null);
});

test('gửi ảnh: cất ở kho riêng, không đụng kho công khai, email có link duyệt', async () => {
  const env = environment();
  const { response, box, scheduled } = await upload(env);
  assert.equal(response.status, 200);
  assert.equal(env.PUBLIC.files.size, 0);
  assert.deepEqual([...env.PENDING.files.keys()].sort(), ['cho-duyet/lo1/0-nho.jpg', 'cho-duyet/lo1/0.jpg', 'cho-duyet/lo1/1-nho.jpg', 'cho-duyet/lo1/1.jpg', 'luot/lo1.json']);
  assert.ok(!Buffer.from(env.PENDING.files.get('cho-duyet/lo1/0.jpg').value).includes('BI-MAT-EXIF'));
  assert.equal(scheduled, 1);
  assert.match(box.sent[0].text, /\/duyet\/anh\/lo1\?han=\d+&ky=[0-9a-f]{64}/);
  assert.ok(!box.sent[0].text.includes('thu@example.com'));
});

test('gửi ảnh: từ chối dữ liệu sai mà không ghi gì', async () => {
  const cases = [
    { fields: { consent: '' } }, { fields: { credit: '' } }, { fields: { senderContact: 'abc def' } },
    { photos: [] }, { photos: Array(11).fill({ caption: 'Ảnh thử nghiệm' }) }, { photos: [{ caption: 'a' }] },
    { files: { full: Buffer.from('khong phai anh') } }, { files: { full: await jpeg(2400, 100) } }, { files: { thumb: await jpeg(900, 100) } },
  ];
  for (const c of cases) {
    const env = environment();
    assert.equal((await upload(env, c)).response.status, 422, JSON.stringify(Object.keys(c)));
    assert.equal(env.PENDING.files.size, 0);
  }
  assert.equal((await upload(environment(), { origin: 'https://example.com' })).response.status, 403);
  assert.equal((await upload({ SANITY_SUBMIT_TOKEN: 'x' })).response.status, 503);
});

test('gửi ảnh: hàng chờ đầy thì từ chối', async () => {
  const env = environment();
  for (let i = 0; i < 40; i++) await env.PENDING.put(`luot/c${i}.json`, '{}', { customMetadata: { status: 'pending', credit: 'x', count: '1', createdAt: 'x' } });
  assert.equal((await listPending(env)).length, 40);
  assert.equal((await upload(env)).response.status, 429);
});

test('chữ ký link: sai khoá, sai mã, sửa hạn hoặc hết hạn đều bị chặn', async () => {
  const env = environment();
  const url = new URL(await reviewUrl(env, ORIGIN, 'lo1', 1000));
  const [han, ky] = [url.searchParams.get('han'), url.searchParams.get('ky')];
  assert.ok(await verify(env, 'lo1', han, ky, 2000));
  assert.ok(!(await verify(env, 'lo2', han, ky, 2000)));
  assert.ok(!(await verify(env, 'lo1', String(Number(han) + 1), ky, 2000)));
  assert.ok(!(await verify(env, 'lo1', han, ky, Number(han) + 1)));
  assert.ok(!(await verify({ SANITY_SUBMIT_TOKEN: 'khac' }, 'lo1', han, ky, 2000)));
  assert.equal((await review(env, `${ORIGIN}/duyet/anh/lo1?han=${han}&ky=${'0'.repeat(64)}`)).status, 403);
});

test('mở link không đổi gì; nội dung người gửi được vô hiệu hoá trong trang', async () => {
  const env = environment();
  await upload(env, { photos: [{ caption: '<img src=x onerror=alert(1)>' }] });
  const url = await reviewUrl(env, ORIGIN, 'lo1');
  const page = await review(env, url);
  const text = await page.text();
  assert.equal(page.status, 200);
  assert.ok(!text.includes('<img src=x'));
  assert.equal(page.headers.get('Cache-Control'), 'no-store');
  assert.equal((await readManifest(env, 'lo1')).status, 'pending');
  const image = await review(env, url.replace('/lo1?', '/lo1/0-nho.jpg?'));
  assert.equal(image.headers.get('Content-Type'), 'image/jpeg');
  assert.equal((await review(env, url.replace('/lo1?', '/lo1/manifest.json?'))).status, 404);
  assert.equal((await review(env, url, { method: 'POST', form: { action: 'approve', photo: '0' }, origin: 'https://example.com' })).status, 403);
  assert.equal(env.PUBLIC.files.size, 0);
});

test('duyệt một phần: chỉ ảnh chọn được công khai, ảnh chờ bị xoá; gỡ được sau đó', async () => {
  const env = environment();
  await upload(env);
  const url = await reviewUrl(env, ORIGIN, 'lo1');
  const sanity = sanityFake();
  const approved = await review(env, url, { method: 'POST', form: { action: 'approve', photo: '1' }, sanity });
  assert.equal(approved.status, 303);
  assert.deepEqual([...env.PUBLIC.files.keys()].sort(), ['p/lo1/1-nho.jpg', 'p/lo1/1.jpg']);
  const doc = sanity.calls[0].mutations[0].createIfNotExists;
  assert.equal(doc._id, 'photo-gui-lo1-1');
  assert.equal(doc.url, 'https://anh-giotovang.schoolsai.work/p/lo1/1.jpg');
  assert.equal(doc.title, 'Bàn thờ Tổ nghề');
  assert.ok(!JSON.stringify(doc).includes('thu@example.com'));
  assert.deepEqual([...env.PENDING.files.keys()], ['luot/lo1.json']);
  assert.equal((await listPending(env)).length, 0);
  // Gửi lại lệnh duyệt không tạo thêm gì.
  const again = sanityFake();
  await review(env, url, { method: 'POST', form: { action: 'approve', photo: '0' }, sanity: again });
  assert.equal(again.calls.length, 0);
  const removal = sanityFake();
  await review(env, url, { method: 'POST', form: { action: 'remove' }, sanity: removal });
  assert.deepEqual(removal.calls[0].mutations, [{ delete: { id: 'photo-gui-lo1-1' } }]);
  assert.equal(env.PUBLIC.files.size, 0);
});

test('Sanity lỗi khi duyệt: không để ảnh ở kho công khai, vẫn còn chờ duyệt', async () => {
  const env = environment();
  await upload(env);
  const response = await review(env, await reviewUrl(env, ORIGIN, 'lo1'), { method: 'POST', form: { action: 'approve', photo: '0' }, sanity: sanityFake(500) });
  assert.equal(response.status, 502);
  assert.equal(env.PUBLIC.files.size, 0);
  assert.equal(env.PENDING.files.size, 5);
});

test('từ chối: xoá hết ảnh, không đăng gì', async () => {
  const env = environment();
  await upload(env);
  await review(env, await reviewUrl(env, ORIGIN, 'lo1'), { method: 'POST', form: { action: 'reject' } });
  assert.equal(env.PUBLIC.files.size, 0);
  assert.deepEqual([...env.PENDING.files.keys()], ['luot/lo1.json']);
});

test('nhắc buổi sáng gồm ảnh chờ duyệt kèm link mới, hết ảnh thì dừng', async () => {
  const env = environment();
  const store = { alarm: null, async setAlarm(t) { this.alarm = t; } };
  const empty = async () => Response.json({ result: { drafts: [], published: [] } });
  await upload(env);
  const box = mailbox();
  await onAlarm(store, env, box.mail, { fetcher: empty });
  assert.equal(box.sent[0].subject, 'Còn 1 lượt ảnh chờ duyệt');
  assert.match(box.sent[0].text, /\/duyet\/anh\/lo1\?han=/);
  assert.ok(store.alarm);
  await review(env, await reviewUrl(env, ORIGIN, 'lo1'), { method: 'POST', form: { action: 'reject' } });
  const quiet = mailbox(); store.alarm = null;
  await onAlarm(store, env, quiet.mail, { fetcher: empty });
  assert.deepEqual([quiet.sent.length, store.alarm], [0, null]);
});

test('yêu cầu gỡ chỉ gửi email, chặn mã ảnh có ký tự lạ', async () => {
  const send = async (fields) => {
    const box = mailbox();
    const response = await handleTakedown(new Request(`${ORIGIN}/api/go-anh`, { method: 'POST', headers: { Origin: ORIGIN, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fields) }), {}, { mail: box.mail });
    return { status: response.status, box };
  };
  const good = { photo: 'photo-gui-lo1-0', reason: 'Ảnh có người nhà tôi, xin gỡ.', senderContact: 'thu@example.com' };
  const ok = await send(good);
  assert.equal(ok.status, 200);
  assert.match(ok.box.sent[0].text, /npm run anh:go -- photo-gui-lo1-0/);
  for (const photo of ['a; rm -rf ~', '--xoa', '$(id)', '']) assert.equal((await send({ ...good, photo })).status, 422, photo);
});

test('lượt gửi và lượt duyệt lớn nhất vẫn dưới 50 thao tác', async () => {
  const env = environment();
  let calls = 0;
  for (const name of ['PENDING', 'PUBLIC'])
    for (const method of ['put', 'get', 'delete', 'list']) {
      const original = env[name][method].bind(env[name]);
      env[name][method] = (...args) => { calls++; return original(...args); };
    }
  await upload(env, { photos: Array(10).fill({ caption: 'Ảnh thử nghiệm' }) });
  assert.ok(calls <= 45, `gửi: ${calls}`);
  calls = 0;
  const sanity = sanityFake();
  await review(env, await reviewUrl(env, ORIGIN, 'lo1'), { method: 'POST', form: [...Array(10).keys()].map((n) => ['photo', String(n)]).concat([['action', 'approve']]), sanity });
  assert.equal(env.PUBLIC.files.size, 20);
  assert.ok(calls + sanity.calls.length <= 48, `duyệt: ${calls}`);
});
