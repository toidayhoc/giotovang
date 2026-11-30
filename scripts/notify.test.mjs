import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildMime, createMailer, FROM } from '../worker/notify.js';
import { arm, nextMorning, onAlarm, remind } from '../worker/reminder.js';
import { handleSubmission } from '../worker/submission.js';

const decode = (b64) => Buffer.from(b64, 'base64').toString('utf8');
const subjectOf = (mime) => [...mime.split('MIME-Version')[0].split('Subject: ')[1].split('\r\nDate:')[0].matchAll(/\?B\?([^?]+)\?=/g)].map((m) => decode(m[1])).join('');
const mailbox = (ok = true) => { const sent = []; return { sent, mail: async (subject, text) => { sent.push({ subject, text }); return ok; } }; };

test('email giữ đúng tiếng Việt và không cho chèn dòng tiêu đề', () => {
  const mime = buildMime({ to: 'a@example.com', subject: 'Mới chờ duyệt: Đình làng thờ Tổ nghề\r\nBcc: x@example.com', text: 'Nội dung có dấu: Huế', date: new Date(0), id: 'i' });
  assert.equal(subjectOf(mime), 'Mới chờ duyệt: Đình làng thờ Tổ nghề Bcc: x@example.com');
  assert.ok(!/^Bcc:/m.test(mime));
  assert.equal(decode(mime.split('\r\n\r\n')[1].replace(/\r\n/g, '')), 'Nội dung có dấu: Huế');
  assert.ok(mime.split('\r\n').every((line) => line.length <= 998));
});

test('chưa đặt hộp thư thì không gửi; lỗi gửi không làm hỏng yêu cầu', async () => {
  class Message { constructor(from, to, raw) { Object.assign(this, { from, to, raw }); } }
  const sent = [];
  assert.equal(await createMailer({ NOTIFY: { send: async (m) => sent.push(m) } }, Message)('s', 't'), false);
  assert.equal(await createMailer({ NOTIFY: { send: async (m) => sent.push(m) }, NOTIFY_TO: 'a@example.com' }, Message)('s', 't'), true);
  assert.deepEqual([sent.length, sent[0].from, sent[0].to], [1, FROM, 'a@example.com']);
  assert.equal(await createMailer({ NOTIFY: { send: async () => { throw new Error('x'); } }, NOTIFY_TO: 'a@example.com' }, Message)('s', 't'), false);
});

const ORIGIN = 'https://giotonganhvang.schoolsai.work';
const submit = (env, fetcher, mail, waitUntil, schedule) =>
  handleSubmission(
    new Request(`${ORIGIN}/api/noi-tho`, {
      method: 'POST',
      headers: { Origin: ORIGIN, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ name: 'Nơi thờ thử', kind: 'nha-tho', province: 'Huế', address: 'Địa chỉ thử nghiệm', source: 'Nguồn thử', senderName: 'Người Thử', senderContact: 'thu@example.com', consent: 'yes' }).toString(),
    }),
    env, { fetcher, mail, waitUntil, ...(schedule && { schedule }) },
  );

test('lưu được thì báo email, không kèm thông tin liên hệ', async () => {
  const box = mailbox(); const tasks = []; let scheduled = 0;
  const response = await submit({ SANITY_SUBMIT_TOKEN: 't' }, async (url) => Response.json(url.includes('/query/') ? { result: 0 } : {}), box.mail, (t) => tasks.push(t), async () => scheduled++);
  await Promise.all(tasks);
  assert.equal(response.status, 200);
  assert.equal(scheduled, 1);
  assert.equal(box.sent.length, 1);
  assert.match(box.sent[0].subject, /Mới chờ duyệt/);
  assert.match(box.sent[0].text, /structure\/pendingTemples/);
  assert.ok(!/thu@example\.com|Người Thử/.test(box.sent[0].text));
});

test('Sanity lỗi thì gửi đủ nội dung qua email và vẫn nhận', async () => {
  for (const fetcher of [async () => new Response('', { status: 500 }), async () => { throw new Error('mất mạng'); }]) {
    const box = mailbox();
    const response = await submit({ SANITY_SUBMIT_TOKEN: 't' }, fetcher, box.mail);
    assert.equal(response.status, 200);
    for (const part of ['Nơi thờ thử', 'Địa chỉ thử nghiệm', 'Nguồn thử', 'Người Thử', 'thu@example.com']) assert.ok(box.sent[0].text.includes(part), part);
  }
});

test('cả Sanity lẫn email đều lỗi thì báo người gửi thử lại', async () => {
  const response = await submit({ SANITY_SUBMIT_TOKEN: 't' }, async () => new Response('', { status: 500 }), mailbox(false).mail);
  assert.equal(response.status, 502);
});

test('nhắc việc: chỉ gửi khi còn mục chưa đăng', async () => {
  const answer = (result) => async () => Response.json({ result });
  const draft = (id) => ({ _id: `drafts.${id}`, name: id, province: 'Huế', _createdAt: '2026-11-30T00:00:00Z' });
  const none = mailbox();
  await remind({ SANITY_SUBMIT_TOKEN: 't' }, none.mail, answer({ drafts: [draft('a')], published: ['a'] }));
  assert.equal(none.sent.length, 0);
  const some = mailbox();
  await remind({ SANITY_SUBMIT_TOKEN: 't' }, some.mail, answer({ drafts: [draft('a'), draft('b')], published: ['a'] }));
  assert.equal(some.sent[0].subject, 'Còn 1 nơi thờ chờ duyệt');
  assert.match(some.sent[0].text, /- b \(Huế\), gửi ngày 30\/11\/2026/);
  const broken = mailbox();
  await remind({ SANITY_SUBMIT_TOKEN: 't' }, broken.mail, async () => new Response('', { status: 401 }));
  assert.match(broken.sent[0].subject, /Không kiểm tra được/);
});

const alarmStore = (alarm = null) => ({ alarm, getAlarm: async function () { return this.alarm; }, setAlarm: async function (t) { this.alarm = t; } });

test('hẹn giờ lúc 07:00 Việt Nam và không dời hẹn đã có', async () => {
  const now = Date.parse('2026-11-30T08:00:00Z');
  assert.equal(new Date(nextMorning(now)).toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(new Date(nextMorning(Date.parse('2026-12-01T00:00:00Z'))).toISOString(), '2026-12-02T00:00:00.000Z');
  const empty = alarmStore(); await arm(empty, now); assert.equal(empty.alarm, nextMorning(now));
  const set = alarmStore(123); await arm(set, now); assert.equal(set.alarm, 123);
});

test('còn mục chờ hoặc không đọc được thì hẹn tiếp, hết mục thì dừng', async () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  const run = async (fetcher) => { const store = alarmStore(); await onAlarm(store, { SANITY_SUBMIT_TOKEN: 't' }, mailbox().mail, { now, fetcher }); return store.alarm; };
  const answer = (drafts) => async () => Response.json({ result: { drafts, published: [] } });
  assert.equal(await run(answer([{ _id: 'drafts.a', name: 'a', province: 'Huế', _createdAt: '2026-11-30T00:00:00Z' }])), nextMorning(now));
  assert.equal(await run(async () => new Response('', { status: 500 })), nextMorning(now));
  assert.equal(await run(answer([])), null);
});
