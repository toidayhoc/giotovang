// Ảnh đóng góp: cất ở kho riêng tư (PENDING) tới khi admin duyệt; chỉ ảnh được duyệt sang kho công khai (PUBLIC).
import { PHOTO_URL, SANITY } from '../shared/config.js';
import { LICENSE, LIMITS, validateContribution } from '../shared/photos.js';
import { failer, guard, succeed } from './http.js';
import { sanitizeJpeg } from './jpeg.js';
import { sanity } from './sanity.js';
import { reviewUrl } from './sign.js';

// Gói Free giới hạn số thao tác mỗi yêu cầu, nên danh sách chờ đọc từ siêu dữ liệu, không mở từng tệp.
const MANIFESTS = 'luot/';
const PREFIX = 'cho-duyet/';
const manifestKey = (id) => `${MANIFESTS}${id}.json`;
const pendingKey = (id, n, small) => `${PREFIX}${id}/${n}${small ? '-nho' : ''}.jpg`;
export const publicKey = (id, n, small) => `p/${id}/${n}${small ? '-nho' : ''}.jpg`;
export const photoDocId = (id, n) => `photo-gui-${id}-${n}`;

export const readManifest = async (env, id) => (await env.PENDING.get(manifestKey(id)))?.json() ?? null;
const writeManifest = (env, manifest) =>
  env.PENDING.put(manifestKey(manifest.id), JSON.stringify(manifest), {
    httpMetadata: { contentType: 'application/json' },
    customMetadata: {
      status: manifest.status,
      credit: manifest.credit,
      count: String(manifest.photos.length),
      createdAt: manifest.createdAt,
    },
  });

// Các lượt gửi đang chờ duyệt, cũ trước.
export const listPending = async (env) => {
  const found = [];
  let cursor;
  do {
    const page = await env.PENDING.list({ prefix: MANIFESTS, cursor, include: ['customMetadata'] });
    for (const { key, customMetadata: meta } of page.objects)
      if (meta?.status === 'pending')
        found.push({ id: key.slice(MANIFESTS.length, -'.json'.length), credit: meta.credit, count: Number(meta.count), createdAt: meta.createdAt });
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return found.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
};

export const handleUpload = async (
  request,
  env,
  { id = () => crypto.randomUUID().replaceAll('-', '').slice(0, 20), now = () => new Date().toISOString(), mail = async () => false, schedule = async () => {}, waitUntil = () => {} } = {},
) => {
  const fail = failer(request);
  const done = () => succeed(request, '/dong-gop-anh/da-nhan/');
  const refused = await guard(request, env, 'multipart/form-data');
  if (refused) return refused;
  if (!env.PENDING || !env.SANITY_SUBMIT_TOKEN) return fail(503, 'Chức năng gửi ảnh chưa được bật. Vui lòng thử lại sau.');
  const declared = Number(request.headers.get('Content-Length') ?? 0);
  if (declared > LIMITS.bodyBytes) return fail(413, 'Tổng dung lượng quá lớn.');

  let form;
  try { form = await request.formData(); } catch { return fail(400, 'Không đọc được dữ liệu gửi lên.'); }
  if (form.get('website')) return done();

  const files = form.getAll('full');
  const thumbs = form.getAll('thumb');
  const { data, errors, ok } = validateContribution(Object.fromEntries([...form].filter(([, v]) => typeof v === 'string')), form.getAll('caption'));
  if (!ok) return fail(422, 'Vui lòng kiểm tra lại thông tin.', errors);
  const badPhoto = () => fail(422, 'Vui lòng kiểm tra lại ảnh.', { photos: 'Có ảnh không đọc được hoặc quá lớn. Hãy chọn lại.' });
  if (files.length !== data.captions.length || thumbs.length !== files.length) return badPhoto();

  // Kiểm hết mọi ảnh trước khi ghi bất kỳ ảnh nào.
  const photos = [];
  for (let n = 0; n < files.length; n++) {
    const pair = [[files[n], LIMITS.fullBytes, LIMITS.fullEdge], [thumbs[n], LIMITS.thumbBytes, LIMITS.thumbEdge]];
    const checked = [];
    for (const [file, maxBytes, maxEdge] of pair) {
      if (typeof file?.arrayBuffer !== 'function' || file.size > maxBytes) return badPhoto();
      const image = sanitizeJpeg(await file.arrayBuffer());
      if (!image || Math.max(image.width, image.height) > maxEdge) return badPhoto();
      checked.push(image);
    }
    photos.push({ full: checked[0], thumb: checked[1], caption: data.captions[n] });
  }

  if ((await listPending(env)).length >= LIMITS.pendingBatches) return fail(429, 'Đang có nhiều ảnh chờ duyệt. Vui lòng thử lại sau.');

  const batch = id();
  const manifest = {
    id: batch,
    status: 'pending',
    createdAt: now(),
    credit: data.credit,
    period: data.period ?? '',
    place: data.place ?? '',
    senderContact: data.senderContact,
    photos: photos.map((p, n) => ({ n, caption: p.caption, width: p.full.width, height: p.full.height })),
  };
  const jpeg = { httpMetadata: { contentType: 'image/jpeg' } };
  try {
    for (const [n, p] of photos.entries()) {
      await env.PENDING.put(pendingKey(batch, n), p.full.bytes, jpeg);
      await env.PENDING.put(pendingKey(batch, n, true), p.thumb.bytes, jpeg);
    }
    // Ghi sau cùng: chỉ lượt gửi đủ ảnh mới xuất hiện trong hàng chờ.
    await writeManifest(env, manifest);
  } catch (error) {
    console.error('upload failed:', error.message);
    return fail(502, 'Chưa lưu được ảnh. Vui lòng thử lại sau.');
  }

  const origin = new URL(request.url).origin;
  waitUntil((async () => mail(`Ảnh mới chờ duyệt: ${photos.length} ảnh từ ${data.credit}`,
    `Người ghi công: ${data.credit}\nĐịa điểm: ${data.place || '(không ghi)'}\nSố ảnh: ${photos.length}\n\nXem và duyệt:\n${await reviewUrl(env, origin, batch)}\n\nĐừng chuyển tiếp email này: ai có link đều duyệt được.`))());
  waitUntil(schedule().catch((error) => console.error('schedule failed:', error.message)));
  return done();
};

export const pendingImage = async (env, id, name) => (/^\d(-nho)?\.jpg$/.test(name) ? env.PENDING.get(`${PREFIX}${id}/${name}`) : null);

const removePendingImages = (env, manifest) =>
  env.PENDING.delete(manifest.photos.flatMap((p) => [pendingKey(manifest.id, p.n), pendingKey(manifest.id, p.n, true)]));

const mutate = (env, fetcher, mutations) =>
  sanity(env, fetcher, `mutate/${SANITY.dataset}`, { method: 'POST', body: JSON.stringify({ mutations }) });

export const approve = async (env, manifest, selected, { fetcher = fetch } = {}) => {
  const chosen = manifest.photos.filter((p) => selected.includes(p.n));
  if (!chosen.length) throw new Error('chưa chọn ảnh nào');
  // Lưu một ngày để khi gỡ, ảnh hết khỏi bộ đệm sớm.
  const meta = { httpMetadata: { contentType: 'image/jpeg', cacheControl: 'public, max-age=86400' } };
  const written = [];
  try {
    for (const p of chosen)
      for (const small of [false, true]) {
        const source = await env.PENDING.get(pendingKey(manifest.id, p.n, small));
        if (!source) throw new Error('thiếu tệp ảnh');
        await env.PUBLIC.put(publicKey(manifest.id, p.n, small), await source.arrayBuffer(), meta);
        written.push(publicKey(manifest.id, p.n, small));
      }
    await mutate(env, fetcher, chosen.map((p) => ({
      createIfNotExists: {
        _id: photoDocId(manifest.id, p.n),
        _type: 'photo',
        title: p.caption,
        url: `${PHOTO_URL}/${publicKey(manifest.id, p.n)}`,
        thumbUrl: `${PHOTO_URL}/${publicKey(manifest.id, p.n, true)}`,
        width: p.width,
        height: p.height,
        ...(manifest.period && { period: manifest.period }),
        ...(manifest.place && { place: manifest.place }),
        credit: manifest.credit,
        license: LICENSE,
        fromReader: true,
        sourcesChecked: true,
      },
    })));
  } catch (error) {
    // Không để ảnh nằm ở kho công khai khi chưa đăng được.
    if (written.length) await env.PUBLIC.delete(written);
    throw error;
  }
  await writeManifest(env, { ...manifest, status: 'approved', approved: chosen.map((p) => p.n) });
  await removePendingImages(env, manifest);
  return chosen.length;
};

export const reject = async (env, manifest) => {
  await writeManifest(env, { ...manifest, status: 'rejected' });
  await removePendingImages(env, manifest);
};

// Gỡ ảnh đã đăng: xoá mục trong Sanity trước (ẩn khỏi web), rồi xoá tệp.
export const takeDown = async (env, manifest, { fetcher = fetch } = {}) => {
  const approved = manifest.approved ?? [];
  await mutate(env, fetcher, approved.map((n) => ({ delete: { id: photoDocId(manifest.id, n) } })));
  await env.PUBLIC.delete(approved.flatMap((n) => [publicKey(manifest.id, n), publicKey(manifest.id, n, true)]));
  await writeManifest(env, { ...manifest, status: 'removed' });
};
