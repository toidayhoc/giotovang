// Chuyển Markdown đơn giản sang Portable Text: đoạn văn, ## và ###, danh sách,
// trích dẫn, **đậm** và [liên kết](https://… hoặc /đường-dẫn/).
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]*)\)/g;

const inline = (text, key) => {
  const children = [];
  const markDefs = [];
  const add = (t, marks = []) => {
    if (t) children.push({ _type: 'span', _key: `${key}s${children.length}`, text: t, marks });
  };
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    add(text.slice(last, m.index));
    if (m[1]) add(m[1], ['strong']);
    else {
      const markKey = `${key}l${markDefs.length}`;
      markDefs.push({ _type: 'link', _key: markKey, href: m[3] });
      add(m[2], [markKey]);
    }
    last = m.index + m[0].length;
  }
  add(text.slice(last));
  return { children, markDefs };
};

export const toBlocks = (markdown = '') => {
  const blocks = [];
  let paragraph = [];
  const push = (text, style = 'normal', listItem) => {
    const key = `b${blocks.length}`;
    blocks.push({
      _type: 'block',
      _key: key,
      style,
      ...(listItem ? { listItem, level: 1 } : {}),
      ...inline(text, key),
    });
  };
  const flush = () => {
    if (paragraph.length) push(paragraph.join(' '));
    paragraph = [];
  };
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    let m;
    if (!line) flush();
    else if ((m = line.match(/^(##|###)\s+(.*)$/))) { flush(); push(m[2], m[1] === '##' ? 'h2' : 'h3'); }
    else if ((m = line.match(/^[-*]\s+(.*)$/))) { flush(); push(m[1], 'normal', 'bullet'); }
    else if ((m = line.match(/^\d+\.\s+(.*)$/))) { flush(); push(m[1], 'normal', 'number'); }
    else if ((m = line.match(/^>\s?(.*)$/))) { flush(); push(m[1], 'blockquote'); }
    else paragraph.push(line);
  }
  flush();
  return blocks;
};
