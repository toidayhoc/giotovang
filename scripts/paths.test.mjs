import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathError } from '../shared/paths.js';
import { sectionOf, SECTIONS } from '../shared/sections.js';

test('bài không được trùng trang cụm hay trang danh sách, nhưng được nằm trong cụm', () => {
  for (const path of ['bai-viet', 'bai-viet/2', ...SECTIONS.map((s) => s.slug)]) assert.ok(pathError(path), path);
  for (const path of ['lich-gio-to/2027', 'dia-diem/le-chau-hoi-quan', 'to-nghe-kim-hoan']) assert.equal(pathError(path), null, path);
});

test('cụm lấy từ đoạn đầu của đường dẫn', () => {
  assert.equal(sectionOf('lang-nghe/dinh-cong').slug, 'lang-nghe');
  assert.equal(sectionOf('to-nghe-kim-hoan'), undefined);
  assert.equal(sectionOf('khac/bai'), undefined);
});
