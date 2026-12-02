import '@fontsource-variable/playfair-display';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from 'remotion';

export const C = {
  ink: '#170b08', lacquer: '#3a120d', lacquer2: '#4a1a12', son: '#8c2a1c',
  gold: '#d7a84c', goldSoft: '#f2d99a', paper: '#fbf6ec', paperDeep: '#f1e7d3', text: '#2c1e15', muted: '#cdb99a',
};
export const SERIF = "'Playfair Display Variable', serif";
export const SANS = "'Be Vietnam Pro', sans-serif";

// Chờ phông chữ tiếng Việt nạp xong rồi mới chụp khung hình.
export const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const sample = 'Giỗ Tổ nghề kim hoàn Đồng Xâm ữựỡợ';
    Promise.all([
      document.fonts.load(`600 40px ${SERIF}`, sample),
      document.fonts.load(`400 40px ${SANS}`, sample),
      document.fonts.load(`500 40px ${SANS}`, sample),
      document.fonts.load(`600 40px ${SANS}`, sample),
    ]).then(() => document.fonts.ready).then(() => continueRender(handle));
  }, [handle]);
};

export const Lacquer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 78% 8%, ${C.lacquer2}, transparent 60%), ${C.ink}`, color: C.paper, fontFamily: SANS }}>
    {children}
  </AbsoluteFill>
);

// Khung viền vàng đôi và hoạ tiết vòng tròn, dùng chung cho mọi ảnh.
export const Frame: React.FC<{ inset?: number }> = ({ inset = 28 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', inset, border: `2px solid ${C.gold}88` }} />
    <div style={{ position: 'absolute', inset: inset + 10, border: `1px solid ${C.gold}44` }} />
  </AbsoluteFill>
);

export const Seal: React.FC<{ size?: number; color?: string }> = ({ size = 56, color = C.gold }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.4">
    <circle cx="16" cy="16" r="14" /><circle cx="16" cy="16" r="9" /><circle cx="16" cy="16" r="3" />
  </svg>
);

export const Brand: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = C.goldSoft }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, fontFamily: SERIF, fontWeight: 600, fontSize: size, color }}>
    <Seal size={size * 1.5} /> Giỗ Tổ Ngành Vàng
  </div>
);

export const Eyebrow: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 22, color = C.gold }) => (
  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: size * 0.2, textTransform: 'uppercase', color }}>{children}</div>
);

export const Photo: React.FC<{ file: string; position?: string; filter?: string; style?: React.CSSProperties }> = ({ file, position = 'center', filter, style }) => (
  <Img src={staticFile(`anh/${file}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position, filter, ...style }} />
);
