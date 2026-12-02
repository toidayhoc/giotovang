import React from 'react';
import { HEIGHT, ISLANDS, project, vietnamPath, WIDTH } from '../../src/lib/map';
import { PLACES } from './data';
import { C, SANS } from './theme';

const path = vietnamPath();

export const VietnamMap: React.FC<{ height: number; shown?: number; labels?: boolean; active?: number[]; pulse?: number }> = ({ height, shown = PLACES.length, labels = true, active, pulse = 0 }) => (
  <svg height={height} viewBox={`-70 -10 ${WIDTH + 90} ${HEIGHT + 20}`} style={{ overflow: 'visible' }}>
    <path d={path} fill="#5a2318" stroke={C.gold} strokeWidth="1" strokeLinejoin="round" />
    {ISLANDS.map((i) => (
      <g key={i.name}>
        {i.dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={C.gold} opacity="0.75" />)}
        <text x={i.label[0]} y={i.label[1]} textAnchor="middle" fill={C.muted} fontFamily={SANS} fontSize="13">
          <tspan x={i.label[0]}>Quần đảo {i.name}</tspan>
          <tspan x={i.label[0]} dy="16">(Việt Nam)</tspan>
        </text>
      </g>
    ))}
    {PLACES.slice(0, shown).map((p) => {
      const [x, y] = project(p.lng, p.lat);
      const left = p.side === 'left';
      const ty = y + (p.n === 1 ? -14 : p.n === 2 ? 16 : p.n === 6 ? 14 : 0);
      return (
        <g key={p.n} opacity={!active || active.includes(p.n) ? 1 : 0.25}>
          {active?.includes(p.n) && <circle cx={x} cy={y} r={19 + pulse * 22} fill="none" stroke={C.goldSoft} strokeWidth="2" opacity={1 - pulse} />}
          <circle cx={x} cy={y} r="19" fill={C.goldSoft} opacity="0.2" />
          <circle cx={x} cy={y} r="11" fill={C.goldSoft} stroke={C.ink} strokeWidth="2" />
          <text x={x} y={y + 5} textAnchor="middle" fontFamily={SANS} fontWeight="600" fontSize="13" fill={C.ink}>{p.n}</text>
          {labels && (
            <text x={x + (left ? -22 : 22)} y={ty + 5} textAnchor={left ? 'end' : 'start'} fontFamily={SANS} fontWeight="600" fontSize="17" fill="#fff3da" stroke={C.ink} strokeWidth="4" paintOrder="stroke">{p.name}</text>
          )}
        </g>
      );
    })}
  </svg>
);
