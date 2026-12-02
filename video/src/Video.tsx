import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import scenes from '../content/canh.json';
import { CREDITS, DISCLAIMER, TIMELINE } from './data';
import { Brand, C, Eyebrow, Frame, Lacquer, Photo, SANS, SERIF, useFonts } from './theme';
import { VietnamMap } from './VietnamMap';

export const FPS = 30;
const LEAD = 18, GAP = 8, TAIL = 20, FADE = 14;

// Thời lượng mỗi cảnh tính theo giọng đọc thật.
export const LAYOUT = (() => {
  let start = 0;
  return scenes.map((scene) => {
    let at = LEAD;
    const parts = scene.parts.map((p) => {
      const frames = Math.ceil(p.seconds * FPS);
      const part = { ...p, from: at, frames };
      at += frames + GAP;
      return part;
    });
    const duration = at - GAP + TAIL;
    const item = { ...scene, parts, from: start, duration };
    start += duration;
    return item;
  });
})();
export const TOTAL = LAYOUT.reduce((sum, s) => sum + s.duration, 0);

type Visual = { kind: 'photo'; file: string; position?: string } | { kind: 'map'; active: number[] } | { kind: 'timeline' } | { kind: 'sources' };
const VISUALS: Visual[] = [
  { kind: 'photo', file: 'tien-bao-1920.jpg' },
  { kind: 'timeline' },
  { kind: 'photo', file: 'le-chau-mat-tien.jpg', position: 'center 60%' },
  { kind: 'photo', file: 'le-chau-chinh-dien.jpg' },
  { kind: 'map', active: [3] },
  { kind: 'map', active: [3] },
  { kind: 'sources' },
  { kind: 'map', active: [5, 6] },
  { kind: 'photo', file: 'hang-bac-2023.jpg' },
  { kind: 'photo', file: 'kim-ngan-san.jpg' },
  { kind: 'photo', file: 'kim-ngan-nghe-da.jpg' },
];

const rise = (frame: number, fps: number, delay: number) => {
  const v = spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 22 });
  return { opacity: v, transform: `translateY(${(1 - v) * 28}px)` };
};

const RightVisual: React.FC<{ visual: Visual; duration: number }> = ({ visual, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (visual.kind === 'photo') {
    const scale = interpolate(frame, [0, duration], [1.0, 1.05]);
    return (
      <>
        <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 1180, overflow: 'hidden' }}>
          <Photo file={visual.file} position={visual.position} filter="saturate(0.92) contrast(1.07) brightness(0.9)" style={{ transform: `scale(${scale})` }} />
        </div>
        <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.ink} 0%, ${C.ink} 38%, ${C.ink}cc 48%, ${C.ink}00 68%)` }} />
        <div style={{ position: 'absolute', right: 56, top: 52, fontSize: 19, background: '#170b08b0', padding: '6px 14px', color: '#f4e6cbd0' }}>{CREDITS[visual.file]}</div>
      </>
    );
  }
  if (visual.kind === 'map')
    return (
      <div style={{ position: 'absolute', right: 150, top: 80, ...rise(frame, fps, 4) }}>
        <VietnamMap height={800} active={visual.active} pulse={(frame % 45) / 45} />
      </div>
    );
  if (visual.kind === 'timeline')
    return (
      <div style={{ position: 'absolute', right: 100, top: 90, width: 880 }}>
        {TIMELINE.map((t, i) => (
          <div key={t.date} style={{ display: 'flex', alignItems: 'center', gap: 30, height: 96, padding: '0 26px', borderBottom: `1px solid ${C.gold}44`, background: t.main ? C.gold : 'transparent', color: t.main ? C.ink : C.paper, ...rise(frame, fps, 10 + i * 14) }}>
            <div style={{ width: 210, fontFamily: SERIF, fontSize: 40, fontWeight: 600, color: t.main ? C.ink : C.goldSoft }}>{t.date}</div>
            <div style={{ fontSize: 26, fontWeight: t.main ? 600 : 400 }}>{t.place}</div>
          </div>
        ))}
      </div>
    );
  return (
    <div style={{ position: 'absolute', right: 100, top: 190, width: 880, display: 'flex', gap: 28 }}>
      {[
        { who: 'Báo Thanh Niên (2026)', rows: [['7/2 âm lịch', 'Cao Đình Độ'], ['27/2 âm lịch', 'Cao Đình Hương']] },
        { who: 'SGGP, Văn Nghệ Huế', rows: [['27/2 âm lịch', 'Cao Đình Độ'], ['7/2 âm lịch', 'Cao Đình Hương']] },
      ].map((s, i) => (
        <div key={s.who} style={{ flex: 1, border: `2px solid ${C.gold}88`, background: '#ffffff0a', ...rise(frame, fps, 30 + i * 110) }}>
          <div style={{ background: C.gold, color: C.ink, fontWeight: 600, fontSize: 28, padding: '18px 26px' }}>{s.who}</div>
          {s.rows.map(([d, n]) => (
            <div key={n} style={{ padding: '38px 26px', borderTop: `1px solid ${C.gold}44` }}>
              <div style={{ fontSize: 26, color: C.muted }}>{d}</div>
              <div style={{ fontFamily: SERIF, fontSize: 46, color: C.goldSoft, fontWeight: 600 }}>{n}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

const Scene: React.FC<{ index: number }> = ({ index }) => {
  const scene = LAYOUT[index];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = Math.min(
    interpolate(frame, [0, FADE], [index === 0 ? 1 : 0, 1], { extrapolateRight: 'clamp' }),
    interpolate(frame, [scene.duration - FADE, scene.duration], [1, index === LAYOUT.length - 1 ? 1 : 0], { extrapolateLeft: 'clamp' }),
  );
  const current = scene.parts.find((p) => frame >= p.from - GAP / 2 && frame < p.from + p.frames + GAP / 2);
  const step = (scene.duration - 90) / Math.max(1, scene.points.length);
  const intro = index === 0;
  const outro = index === LAYOUT.length - 1;
  // Phụ đề viết số bằng chữ như lời đọc, đặt trên dải tối riêng.
  return (
    <AbsoluteFill style={{ opacity }}>
      <Lacquer>
        <RightVisual visual={VISUALS[index]} duration={scene.duration} />
        <div style={{ position: 'absolute', left: 100, top: 130, width: 760 }}>
          <div style={rise(frame, fps, 0)}><Eyebrow size={24}>{intro ? 'Đinh Mùi 2027' : `Phần ${index} / ${LAYOUT.length - 1}`}</Eyebrow></div>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: intro ? 84 : 64, lineHeight: 1.16, color: C.goldSoft, marginTop: 18, ...rise(frame, fps, 5) }}>{scene.title}</div>
          <div style={{ width: 110, height: 9, borderTop: `2px solid ${C.gold}`, borderBottom: `2px solid ${C.gold}`, marginTop: 28 }} />
          <div style={{ marginTop: 34 }}>
            {scene.points.map((point, i) => (
              <div key={point} style={{ display: 'flex', gap: 18, padding: '12px 0', fontSize: 32, lineHeight: 1.4, ...rise(frame, fps, 24 + i * step * 0.8) }}>
                <div style={{ width: 12, height: 12, marginTop: 17, flex: 'none', transform: 'rotate(45deg)', background: C.gold }} />
                {point}
              </div>
            ))}
          </div>
          {outro && <div style={{ marginTop: 36, display: 'inline-block', background: C.gold, color: C.ink, fontWeight: 600, fontSize: 32, padding: '18px 30px', ...rise(frame, fps, 90) }}>giotonganhvang.schoolsai.work</div>}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#0e0604e6', borderTop: `1px solid ${C.gold}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 120px' }}>
          <div style={{ fontFamily: SANS, fontSize: 31, lineHeight: 1.45, textAlign: 'center', color: '#fff8ea' }}>{current?.text}</div>
        </div>
        <div style={{ position: 'absolute', left: 100, top: 52 }}><Brand size={22} /></div>
        {index === 1 && <div style={{ position: 'absolute', right: 100, top: 880 - 4, fontSize: 18, color: C.muted }}>{DISCLAIMER}</div>}
        <Frame inset={20} />
      </Lacquer>
      {scene.parts.map((p) => (
        <Sequence key={p.file} from={p.from} durationInFrames={p.frames + GAP}>
          <Audio src={staticFile(p.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {LAYOUT.map((s, i) => (
        <Sequence key={s.title} from={s.from} durationInFrames={s.duration}>
          <Scene index={i} />
        </Sequence>
      ))}
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(frame / TOTAL) * 100}%`, background: C.gold }} />
    </AbsoluteFill>
  );
};
