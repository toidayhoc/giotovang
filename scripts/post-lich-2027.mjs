// Đưa bài "Lịch giỗ Tổ 2027" (ảnh, video) và các mục Lịch lễ vào Sanity ở dạng NHÁP.
//   npm run drafts:lich-2027 -- --video https://youtu.be/<mã>
// Không Publish. Chạy lại sẽ ghi đè bản nháp của đúng bài này; mục Lịch lễ đã có được giữ nguyên.
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { createClient } from '@sanity/client';
import { SANITY } from '../shared/config.js';
import { postId } from '../shared/paths.js';
import { youtubeId } from '../shared/youtube.js';
import { toBlocks } from './markdown.mjs';

const { values } = parseArgs({ options: { video: { type: 'string' }, 'dry-run': { type: 'boolean' } } });
const videoId = youtubeId(values.video ?? '');
if (!videoId) throw new Error('Cần --video <liên kết YouTube>');
const client = createClient({ ...SANITY, token: process.env.SANITY_WRITE_TOKEN, useCdn: false });
const PATH = 'lich-gio-to/2027';
const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

const ALT = {
  cover: 'Lịch giỗ Tổ ngành kim hoàn 2027: chánh giỗ Chủ Nhật 14/03/2027',
  'ban-do': 'Bản đồ ngày giỗ Tổ nghề kim hoàn 2027 tại Châu Khê, Đồng Xâm, Huế, TP.HCM, Cần Thơ, Sóc Trăng',
  infographic: 'Infographic lịch giỗ Tổ nghề kim hoàn năm 2027 theo thời gian, từ 11/02 đến 17/09',
  'le-chau-lich': 'Lệ Châu Hội Quán tổ chức lễ từ 13 đến 15/03/2027, địa chỉ 586 Trần Hưng Đạo',
  'le-chau-tho': 'Chính điện Lệ Châu Hội Quán và các vị Tổ được thờ',
  hue: 'Trình tự ngày 14/03 tại Huế: lễ cáo tại lăng, chánh tế tại từ đường',
  'hai-to-su': 'Hai cách ghi ngày giỗ Cao Đình Độ và Cao Đình Hương giữa các nguồn',
  'mien-tay': 'Lịch giỗ Tổ tại Cần Thơ và Sóc Trăng ngày 18 và 19/03/2027',
  'lang-nghe': 'Ngày giỗ tổ nghề tại Châu Khê, Đồng Xâm và Kiêu Kỵ năm 2027',
  'luu-y': 'Sáu điều nên nhớ trước khi dự lễ giỗ Tổ nghề kim hoàn',
};

const S = (title, url) => ({ title, url });
const SOURCES = {
  wiki: S('Wikipedia tiếng Việt: Hội quán Lệ Châu', 'https://vi.wikipedia.org/wiki/H%E1%BB%99i_qu%C3%A1n_L%E1%BB%87_Ch%C3%A2u'),
  hoi: S('Hội Mỹ nghệ Kim hoàn Đá quý TP.HCM: Lễ giỗ tổ', 'https://hoikimhoansaigon.vn/le-gio-to-kim-hoan-viet-nam_den-tho-le-chau-hoi-quan/'),
  tnLe: S('Thanh Niên (2026): Lễ giỗ tổ nghề nâng cấp thành lễ hội?', 'https://thanhnien.vn/tram-nam-dat-to-kim-hoan-le-gio-to-nghe-nang-cap-thanh-le-hoi-185260610173052896.htm'),
  tnTuDuong: S('Thanh Niên (2026): Từ đường độc nhất vô nhị', 'https://thanhnien.vn/tram-nam-dat-to-kim-hoan-tu-duong-doc-nhat-vo-nhi-185260609221715618.htm'),
  tnKeMon: S('Thanh Niên (2026): Làng Kế Môn và duyên phận với vàng', 'https://thanhnien.vn/tram-nam-dat-to-kim-hoan-lang-ke-mon-va-duyen-phan-voi-vang-185260607215147626.htm'),
  vnh: S('Văn Nghệ Huế (2020): Lăng mộ tổ nghề kim hoàn Việt Nam', 'http://vannghehue.vn/tin-tuc/p0/c162/n2654/lang-mo-to-nghe-kim-hoan-viet-nam-lich-su-kien-truc-va-le-te-to-nghe.html'),
  sggp: S('Sài Gòn Giải Phóng (2007): Ông tổ là người Việt?', 'https://www.sggp.org.vn/ong-to-la-nguoi-viet-post105917.html'),
  canTho: S('Báo Cần Thơ (2017): Tín ngưỡng thờ tổ nghề kim hoàn ở Cần Thơ', 'https://baocantho.com.vn/tin-nguong-tho-to-nghe-kim-hoan-o-can-tho-a90207.html'),
  socTrang: S('Báo Sóc Trăng (2020): Miếu Kim Hoàn', 'https://baosoctrang.org.vn/van-hoa-the-thao/202003/mieu-kim-hoan-tin-nguong-tho-to-nghe-cua-nguoi-hoa-o-soc-trang-a85224c/'),
  mia: S('Mia.vn: Miếu Kim Hoàn Sóc Trăng', 'https://mia.vn/cam-nang-du-lich/mieu-kim-hoan-soc-trang-tin-nguong-tho-to-nghe-cua-nguoi-hoa-10755'),
  chauKhe: S('Văn hoá Nghệ thuật: Làng chạm bạc Châu Khê và phố Hàng Bạc', 'https://vanhoanghethuat.vn/lang-nghe-cham-bac-chau-khe-trong-tuong-quan-voi-pho-hang-bac-77748277.html'),
  haiPhong: S('Báo Hải Phòng (2024): Giỗ tổ làng nghề vàng bạc Châu Khê', 'https://baohaiphong.vn/gio-to-lang-nghe-vang-bac-hon-500-nam-tuoi-chau-khe-374102.html'),
  kieuKy: S('Pháp luật Việt Nam (2021): Làng nghề quỳ vàng bạc Kiêu Kỵ', 'https://baophapluat.vn/lap-lanh-lang-nghe-quy-vang-bac-kieu-ky-dat-thang-long-post400075.html'),
  dongXam: S('Người Quan Sát (2026): Đồng Xâm, tinh hoa chạm bạc', 'https://nguoiquansat.vn/dong-xam-tinh-hoa-cham-bac-hon-600-nam-291021.html'),
};
const photos = JSON.parse(await readFile(new URL('../video/content/anh-tu-lieu.json', import.meta.url), 'utf8'));
const USED = ['photo-le-chau-mat-tien', 'photo-le-chau-chinh-dien', 'photo-kim-ngan-san', 'photo-kim-ngan-nghe-da', 'photo-hang-bac-2023', 'photo-tien-bao-1920'];
const photoSources = USED.map((id) => photos.find((p) => p._id === id)).map((p) =>
  S(`Ảnh trong hình ghép và video: ${p.title}. ${p.credit}, ${p.license}${p.license.startsWith('CC BY-SA') ? ' (đã chỉnh sửa, chia sẻ theo cùng giấy phép)' : ''}`, p.sourceUrl));

// Lịch lễ: mỗi nơi một mục, trạng thái "dự kiến".
const CEREMONIES = [
  ['hue-minh-nien', 'hue', 'Ngày 6 tháng Giêng (Minh niên)', '2027-02-11', null, ['tnTuDuong', 'tnLe']],
  ['chau-khe', 'chau-khe', 'Ngày 18–19 tháng Giêng', '2027-02-23', '2027-02-24', ['chauKhe', 'haiPhong']],
  ['le-chau', 'le-chau-hoi-quan', 'Ngày 6–8 tháng 2 (chánh tế mùng 7)', '2027-03-13', '2027-03-15', ['wiki', 'hoi']],
  ['hue', 'hue', 'Ngày 7 tháng 2', '2027-03-14', null, ['tnLe', 'vnh']],
  ['can-tho', 'can-tho', 'Ngày 11–12 tháng 2', '2027-03-18', '2027-03-19', ['canTho']],
  ['soc-trang', 'soc-trang', 'Ngày 11–12 tháng 2 (chánh tế trưa 12)', '2027-03-18', '2027-03-19', ['socTrang']],
  ['hue-27', 'hue', 'Ngày 27 tháng 2', '2027-04-03', null, ['tnTuDuong']],
  ['ke-mon', 'ke-mon', 'Ngày 27 tháng 2', '2027-04-03', null, ['tnKeMon']],
  ['kieu-ky', 'kieu-ky', 'Ngày 17 tháng 8', '2027-09-17', null, ['kieuKy']],
];
const keyed = (list) => list.map((s, i) => ({ _type: 'source', _key: `n${i}`, ...s }));

const markdown = await readFile(new URL('../video/content/bai-1.md', import.meta.url), 'utf8');
const chunks = markdown.split(/^\[\[([a-z]+(?::[a-z0-9-]+)?)\]\]$/m);
const images = chunks.filter((c, i) => i % 2 && c.startsWith('anh:')).map((c) => c.slice(4));
console.log(`${images.length} ảnh trong bài, ${CEREMONIES.length} mục lịch, video ${videoId}`);
if (values['dry-run']) process.exit(0);

const upload = async (name) => {
  const asset = await client.assets.upload('image', createReadStream(new URL(`../video/out/anh/${name}.jpg`, import.meta.url)), { filename: `lich-gio-to-2027-${name}.jpg` });
  return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
};

const body = [];
for (let i = 0; i < chunks.length; i++) {
  if (i % 2 === 0) body.push(...toBlocks(chunks[i]).map((b, n) => ({ ...b, _key: `c${i}${b._key}n${n}` })));
  else if (chunks[i] === 'video')
    body.push({ _type: 'youtube', _key: `v${i}`, url: `https://youtu.be/${videoId}`, title: 'Lịch giỗ Tổ ngành kim hoàn 2027', caption: 'Video tóm tắt lịch giỗ Tổ ngành kim hoàn năm 2027.', uploadDate: today });
  else body.push({ ...(await upload(chunks[i].slice(4))), _key: `a${i}`, alt: ALT[chunks[i].slice(4)] });
}

const draft = {
  _id: `drafts.${postId(PATH)}`,
  _type: 'post',
  title: 'Lịch giỗ Tổ ngành kim hoàn 2027: ngày âm và ngày dương từng nơi',
  path: PATH,
  excerpt: 'Chánh giỗ Tổ nghề kim hoàn 2027 là Chủ Nhật 14/3 (7/2 âm lịch). Lịch dự kiến tại TP.HCM, Huế, Cần Thơ, Sóc Trăng và các làng nghề vàng bạc.',
  seoTitle: 'Giỗ Tổ kim hoàn ngày nào? Lịch giỗ Tổ 2027 từng nơi',
  seoDescription: 'Giỗ Tổ ngành kim hoàn 2027 vào ngày 14/3 dương lịch (7/2 âm). Xem lịch Lệ Châu, Huế, Cần Thơ, Sóc Trăng, Châu Khê, Kiêu Kỵ kèm nguồn.',
  mainImage: { ...(await upload('cover')), alt: ALT.cover },
  body,
  calendar: { year: 2027 },
  sources: keyed([...Object.values(SOURCES), ...photoSources]),
  sourcesChecked: false,
  publishedAt: new Date().toISOString(),
};
await client.createOrReplace(draft);
console.log('đã ghi bản nháp', draft._id);

for (const [id, place, lunarDate, solarDate, solarEndDate, refs] of CEREMONIES) {
  const _id = `ceremony-2027-${id}`;
  const exists = await client.fetch('count(*[_id in [$id, "drafts." + $id]])', { id: _id }, { perspective: 'raw' });
  if (exists) { console.log('giữ nguyên', _id); continue; }
  await client.create({ _id: `drafts.${_id}`, _type: 'ceremony', place, year: 2027, lunarDate, solarDate, ...(solarEndDate && { solarEndDate }), status: 'expected', sources: keyed(refs.map((r) => SOURCES[r])), verifiedAt: today, note: 'Dự kiến theo ngày lễ truyền thống.' });
  console.log('tạo nháp lịch', _id);
}
