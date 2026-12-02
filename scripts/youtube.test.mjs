import assert from 'node:assert/strict';
import { test } from 'node:test';
import { youtubeId } from '../shared/youtube.js';

test('đọc mã video từ các dạng liên kết YouTube', () => {
  for (const value of ['dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3', 'https://m.youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'])
    assert.equal(youtubeId(value), 'dQw4w9WgXcQ', value);
});

test('từ chối liên kết khác hoặc mã có ký tự lạ', () => {
  for (const value of ['', 'https://vimeo.com/1', 'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', '"><script>', 'https://youtu.be/ngan'])
    assert.equal(youtubeId(value), null, value);
});
