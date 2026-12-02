import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CREDITS, DISCLAIMER, PLACES, TIMELINE } from '../data';
import { Brand, C, Eyebrow, Frame, Lacquer, Photo, SANS, Seal, SERIF, useFonts } from '../theme';
import { VietnamMap } from '../VietnamMap';

const Credit: React.FC<{ file: string }> = ({ file }) => (
  <div style={{ position: 'absolute', right: 52, bottom: 46, fontSize: 17, color: '#f4e6cbcc', background: '#170b08aa', padding: '6px 12px', fontFamily: SANS }}>{CREDITS[file]}</div>
);

const Title: React.FC<{ eyebrow: string; children: React.ReactNode; size?: number }> = ({ eyebrow, children, size = 64 }) => (
  <div>
    <Eyebrow>{eyebrow}</Eyebrow>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.15, color: C.goldSoft, marginTop: 14 }}>{children}</div>
    <div style={{ width: 96, height: 8, borderTop: `2px solid ${C.gold}`, borderBottom: `2px solid ${C.gold}`, marginTop: 24 }} />
  </div>
);

// Ảnh nền bên phải, chữ bên trái.
const PhotoCard: React.FC<{ file: string; eyebrow: string; title: React.ReactNode; children: React.ReactNode; position?: string }> = ({ file, eyebrow, title, children, position }) => {
  useFonts();
  return (
    <Lacquer>
      <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '64%' }}>
        <Photo file={file} position={position} filter="saturate(0.92) contrast(1.08) brightness(0.96)" />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.ink} 0%, ${C.ink} 37%, ${C.ink}d9 46%, ${C.ink}00 66%)` }} />
      <div style={{ position: 'absolute', left: 80, top: 80, width: 640 }}>
        <Title eyebrow={eyebrow} size={56}>{title}</Title>
        <div style={{ marginTop: 34, fontSize: 28, lineHeight: 1.55 }}>{children}</div>
      </div>
      <div style={{ position: 'absolute', left: 80, bottom: 62 }}><Brand size={22} /></div>
      <Credit file={file} />
      <Frame />
    </Lacquer>
  );
};

const Badge: React.FC<{ big: string; small: string }> = ({ big, small }) => (
  <div style={{ display: 'inline-block', border: `2px solid ${C.gold}`, padding: '16px 28px', marginBottom: 26, background: '#d7a84c1f' }}>
    <div style={{ fontFamily: SERIF, fontSize: 62, fontWeight: 600, color: C.goldSoft, lineHeight: 1.1 }}>{big}</div>
    <div style={{ fontSize: 22, color: C.muted, marginTop: 4 }}>{small}</div>
  </div>
);

export const Cover: React.FC = () => {
  useFonts();
  return (
    <Lacquer>
      <Photo file="tien-bao-1920.jpg" position="center 35%" filter="sepia(0.55) contrast(1.05) brightness(0.72)" />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.ink}f2 0%, ${C.ink}b3 48%, ${C.ink}22 80%)` }} />
      <div style={{ position: 'absolute', left: 90, top: 110, width: 900 }}>
        <Title eyebrow="Đinh Mùi 2027" size={82}>Lịch giỗ Tổ ngành kim hoàn 2027</Title>
        <div style={{ marginTop: 36 }}><Badge big="14/03/2027" small="Chủ Nhật · chánh giỗ ngày 7 tháng 2 âm lịch" /></div>
        <div style={{ fontSize: 28, color: C.paper }}>Ngày âm và ngày dương từng nơi</div>
      </div>
      <div style={{ position: 'absolute', left: 90, bottom: 66 }}><Brand size={26} /></div>
      <Credit file="tien-bao-1920.jpg" />
      <Frame />
    </Lacquer>
  );
};

export const Infographic: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: SANS, color: C.text }}>
      <div style={{ background: C.ink, padding: '66px 90px 50px', height: 360 }}>
        <Eyebrow>Infographic</Eyebrow>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 68, color: C.goldSoft, lineHeight: 1.18, marginTop: 14 }}>Lịch giỗ Tổ nghề<br />kim hoàn năm 2027</div>
        <div style={{ position: 'absolute', right: 90, top: 90 }}><Seal size={180} /></div>
      </div>
      <div style={{ padding: '30px 70px', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 375, top: 60, bottom: 60, width: 4, background: C.gold }} />
        {TIMELINE.map((t) => (
          <div key={t.date} style={{ display: 'flex', alignItems: 'center', height: 166, borderRadius: 10, ...(t.main ? { background: C.lacquer, color: C.paper } : {}) }}>
            <div style={{ width: 270, textAlign: 'right' }}>
              <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: t.date.length > 6 ? 42 : 52, color: t.main ? C.goldSoft : C.son, lineHeight: 1.1 }}>{t.date}</div>
              <div style={{ fontSize: 21, opacity: 0.8 }}>{t.day}</div>
            </div>
            <div style={{ width: 28, height: 28, flex: 'none', boxSizing: 'border-box', borderRadius: 28, background: t.main ? C.goldSoft : C.paper, border: `5px solid ${C.gold}`, marginLeft: 23, marginRight: 36, zIndex: 1 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 31, lineHeight: 1.3 }}>{t.event}</div>
              <div style={{ fontSize: 25, marginTop: 6, opacity: 0.85 }}>{t.place} · âm lịch {t.lunar}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: C.ink, color: C.muted, padding: '0 70px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 40, fontSize: 22 }}>
        <div style={{ maxWidth: 700 }}>{DISCLAIMER}</div>
        <div style={{ color: C.goldSoft, fontFamily: SERIF, fontSize: 28 }}>giotonganhvang.schoolsai.work</div>
      </div>
    </AbsoluteFill>
  );
};

export const MapStill: React.FC = () => {
  useFonts();
  return (
    <Lacquer>
      <div style={{ position: 'absolute', left: 90, top: 45 }}><VietnamMap height={800} /></div>
      <div style={{ position: 'absolute', right: 90, top: 80, width: 640 }}>
        <Title eyebrow="Bản đồ 2027" size={52}>Giỗ Tổ ở đâu, ngày nào</Title>
        <div style={{ marginTop: 30 }}>
          {PLACES.map((p) => (
            <div key={p.n} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '13px 0', borderBottom: `1px solid ${C.gold}44`, fontSize: 28 }}>
              <div style={{ width: 40, height: 40, borderRadius: 40, background: C.goldSoft, color: C.ink, display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 20 }}>{p.n}</div>
              <div style={{ flex: 1 }}>{p.name}</div>
              <div style={{ color: C.goldSoft, fontWeight: 600 }}>{p.date}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 22, fontSize: 20, color: C.muted }}>Ngày dương lịch 2027, dự kiến. Vị trí trên bản đồ là gần đúng.</div>
      </div>
      <Frame />
    </Lacquer>
  );
};

export const LeChauLich: React.FC = () => (
  <PhotoCard file="le-chau-mat-tien.jpg" eyebrow="TP. Hồ Chí Minh" title="Lệ Châu Hội Quán" position="center 62%">
    <Badge big="13–15/03" small="6–8 tháng 2 âm lịch · chánh tế 14/03" />
    <div>586 Trần Hưng Đạo,<br />phường Chợ Lớn</div>
  </PhotoCard>
);

export const LeChauTho: React.FC = () => (
  <PhotoCard file="le-chau-chinh-dien.jpg" eyebrow="Di tích quốc gia 1998" title="Các vị Tổ được thờ">
    <div style={{ color: C.goldSoft, fontWeight: 600 }}>Gian giữa</div>
    <div>Đệ nhất Tổ sư Cao Đình Độ<br />Đệ nhị Tổ sư Cao Đình Hương</div>
    <div style={{ color: C.goldSoft, fontWeight: 600, marginTop: 24 }}>Hai khám bên</div>
    <div>Ba anh em họ Trần<br />Ba anh em họ Huỳnh</div>
    <div style={{ marginTop: 30, color: C.muted, fontSize: 24 }}>Khởi dựng 1892, hoàn thành 1896</div>
  </PhotoCard>
);

const Box: React.FC<{ title: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ title, children, style }) => (
  <div style={{ border: `2px solid ${C.gold}88`, background: '#ffffff0a', padding: '30px 34px', ...style }}>
    <div style={{ fontFamily: SERIF, fontSize: 38, color: C.goldSoft, fontWeight: 600, marginBottom: 14 }}>{title}</div>
    <div style={{ fontSize: 26, lineHeight: 1.55 }}>{children}</div>
  </div>
);

export const HueProcess: React.FC = () => {
  useFonts();
  return (
    <Lacquer>
      <div style={{ position: 'absolute', left: 90, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', right: 90 }}>
        <Title eyebrow="Huế" size={50}>Ngày 14/03: lễ cáo tại lăng, chánh tế tại từ đường</Title>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 26, marginTop: 38 }}>
          <Box title="1. Khu lăng mộ" style={{ flex: 1 }}>Sáng sớm 7/2 âm lịch, các nghệ nhân làm lễ cáo<br />Khu vực Trường An</Box>
          <div style={{ alignSelf: 'center', fontSize: 70, color: C.gold }}>→</div>
          <Box title="2. Từ đường" style={{ flex: 1 }}>Trở về làm lễ chánh tế<br />5 Chùa Ông, phường Phú Xuân<br /><span style={{ color: C.muted, fontSize: 22 }}>Một số tài liệu cũ ghi số 7</span></Box>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 30 }}>
          {[['11/02', '6/1 âm · Minh niên'], ['14/03', '7/2 âm'], ['03/04', '27/2 âm']].map(([d, l]) => (
            <div key={d} style={{ flex: 1, background: C.gold, color: C.ink, padding: '14px 24px', textAlign: 'center' }}>
              <div style={{ fontFamily: SERIF, fontSize: 46, fontWeight: 600 }}>{d}</div>
              <div style={{ fontSize: 22 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, fontSize: 20, color: C.muted }}>Theo báo Thanh Niên (2026). Xếp hạng di tích quốc gia: Quyết định 168-QĐ/VH ngày 2/3/1990.</div>
      </div>
      <Frame />
    </Lacquer>
  );
};

export const HaiToSu: React.FC = () => {
  useFonts();
  return (
    <Lacquer>
      <div style={{ position: 'absolute', left: 90, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', right: 90 }}>
        <Title eyebrow="Hai nguồn, hai cách ghi" size={52}>Ngày giỗ riêng của hai Tổ sư</Title>
        <div style={{ display: 'flex', gap: 34, marginTop: 44 }}>
          {[
            { who: 'Báo Thanh Niên (2026)', rows: [['7/2 âm lịch', 'Cao Đình Độ'], ['27/2 âm lịch', 'Cao Đình Hương']] },
            { who: 'SGGP (2007), Văn Nghệ Huế (2020)', rows: [['27/2 âm lịch', 'Cao Đình Độ'], ['7/2 âm lịch', 'Cao Đình Hương']] },
          ].map((s) => (
            <div key={s.who} style={{ flex: 1, border: `2px solid ${C.gold}88`, background: '#ffffff0a' }}>
              <div style={{ background: C.gold, color: C.ink, fontWeight: 600, fontSize: 26, padding: '16px 28px' }}>{s.who}</div>
              {s.rows.map(([d, n]) => (
                <div key={n} style={{ padding: '24px 28px', borderTop: `1px solid ${C.gold}44` }}>
                  <div style={{ fontSize: 24, color: C.muted }}>{d}</div>
                  <div style={{ fontFamily: SERIF, fontSize: 40, color: C.goldSoft, fontWeight: 600 }}>{n}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 34, fontSize: 27 }}>Cả 7/2 và 27/2 âm lịch đều là ngày lễ quan trọng tại Huế.</div>
      </div>
      <Frame />
    </Lacquer>
  );
};

export const MienTay: React.FC = () => {
  useFonts();
  return (
    <Lacquer>
      <div style={{ position: 'absolute', left: 90, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', right: 90 }}>
        <Title eyebrow="Miền Tây Nam Bộ" size={52}>Cần Thơ và Sóc Trăng: 18–19/03/2027</Title>
        <div style={{ display: 'flex', gap: 34, marginTop: 44 }}>
          <Box title="Nhà thờ Tổ Cần Thơ" style={{ flex: 1, minHeight: 350 }}>Lô 14 khu biệt thự Cồn Khương,<br />phường Cái Khế<br /><br /><b style={{ color: C.goldSoft }}>11–12/2 âm lịch</b><br />18 và 19/03/2027<br /><span style={{ color: C.muted, fontSize: 21 }}>Theo Báo Cần Thơ (2017)</span></Box>
          <Box title="Miếu Kim Hoàn Sóc Trăng" style={{ flex: 1, minHeight: 350 }}>Tinh Bảo Miếu, đường Lê Lợi<br /><span style={{ color: C.muted, fontSize: 21 }}>Số 61 (Báo Sóc Trăng) hoặc 34 (trang du lịch)</span><br /><br /><b style={{ color: C.goldSoft }}>Bắt đầu lễ: 18/03</b><br /><b style={{ color: C.goldSoft }}>Chánh tế: trưa 19/03</b></Box>
        </div>
        <div style={{ marginTop: 30, fontSize: 22, color: C.muted }}>{DISCLAIMER}</div>
      </div>
      <Frame />
    </Lacquer>
  );
};

export const LangNghe: React.FC = () => (
  <PhotoCard file="hang-bac-2023.jpg" eyebrow="Làng nghề vàng bạc" title="Giỗ Tổ ở làng nghề">
    {[['23–24/02', 'Châu Khê, Hải Phòng', 'Lưu Xuân Tín'], ['Đầu 05', 'Đồng Xâm, Hưng Yên', 'Nguyễn Kim Lâu'], ['17/09', 'Kiêu Kỵ, Hà Nội', 'Nguyễn Quý Trị']].map(([d, p, n]) => (
      <div key={p} style={{ borderBottom: `1px solid ${C.gold}55`, padding: '12px 0' }}>
        <div style={{ fontFamily: SERIF, fontSize: 38, color: C.goldSoft, fontWeight: 600 }}>{d}</div>
        <div style={{ fontSize: 24 }}>{p} · tổ nghề {n}</div>
      </div>
    ))}
    <div style={{ marginTop: 14, fontSize: 19, color: C.muted }}>Ảnh minh hoạ: phố Hàng Bạc, Hà Nội</div>
  </PhotoCard>
);

export const LuuY: React.FC = () => (
  <PhotoCard file="kim-ngan-san.jpg" eyebrow="Trước khi đi" title="6 điều nên nhớ">
    {['Xác định đúng nơi thờ và ngày lễ', 'Phân biệt ngày mở lễ và ngày chánh tế', 'Kiểm tra lại địa chỉ', 'Lễ vật theo phong tục nơi đó', 'Giữ trang nghiêm, tôn trọng nghi thức', 'Xác nhận lịch chính thức 2027'].map((t, i) => (
      <div key={t} style={{ display: 'flex', gap: 18, padding: '9px 0', fontSize: 26 }}>
        <div style={{ width: 38, height: 38, flex: 'none', borderRadius: 38, background: C.goldSoft, color: C.ink, display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 19 }}>{i + 1}</div>
        {t}
      </div>
    ))}
  </PhotoCard>
);

export const STILLS = [
  { id: 'cover', component: Cover, width: 1600, height: 900 },
  { id: 'infographic', component: Infographic, width: 1400, height: 1860 },
  { id: 'ban-do', component: MapStill, width: 1600, height: 900 },
  { id: 'le-chau-lich', component: LeChauLich, width: 1600, height: 900 },
  { id: 'le-chau-tho', component: LeChauTho, width: 1600, height: 900 },
  { id: 'hue', component: HueProcess, width: 1600, height: 900 },
  { id: 'hai-to-su', component: HaiToSu, width: 1600, height: 900 },
  { id: 'mien-tay', component: MienTay, width: 1600, height: 900 },
  { id: 'lang-nghe', component: LangNghe, width: 1600, height: 900 },
  { id: 'luu-y', component: LuuY, width: 1600, height: 900 },
];
