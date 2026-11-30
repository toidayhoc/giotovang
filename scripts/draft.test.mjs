import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildDraft } from './draft.mjs';
import { toBlocks } from './markdown.mjs';

test('ID nháp cố định theo đường dẫn và không có dấu chấm sau tiền tố', () => {
  const a = buildDraft({ title: 'A', path: 'lich-gio-to/2027' });
  assert.equal(a._id, 'drafts.post-lich-gio-to--2027');
  assert.deepEqual(a, buildDraft({ title: 'A', path: 'lich-gio-to/2027' }));
});

test('nháp luôn chưa kiểm nguồn, kể cả khi đầu vào nói đã kiểm', () => {
  assert.equal(buildDraft({ title: 'A', path: 'a', sourcesChecked: true }).sourcesChecked, false);
});

test('từ chối đường dẫn sai', () => {
  for (const path of ['/a', 'a/', 'Bài', 'a//b', '404', '']) {
    assert.throws(() => buildDraft({ title: 'A', path }), path);
  }
});

test('chuyển tiêu đề, danh sách và liên kết', () => {
  const [h, p, li] = toBlocks('## Mục\n\nXem [lịch](/lich-gio-to/2027/) và **chú ý**.\n- một');
  assert.equal(h.style, 'h2');
  assert.equal(p.markDefs[0].href, '/lich-gio-to/2027/');
  assert.ok(p.children.some((c) => c.marks.includes('strong')));
  assert.equal(li.listItem, 'bullet');
});

test('không nhận liên kết javascript:', () => {
  assert.equal(toBlocks('[x](javascript:alert(1))')[0].markDefs.length, 0);
});
