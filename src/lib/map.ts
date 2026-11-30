// Vẽ bản đồ Việt Nam thành SVG tại lúc build, không cần JavaScript hay dịch vụ bản đồ.
// Đường bờ biển và biên giới: Natural Earth (phạm vi công cộng) qua gói world-atlas.
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { MultiPolygon, Polygon, Position } from 'geojson';
import atlas from 'world-atlas/countries-10m.json';
import type { Temple } from './types';

const BOUNDS = { west: 101.6, east: 116.2, south: 6.8, north: 23.8 };
const SCALE = 40;
const K = Math.cos((16 * Math.PI) / 180);

export const WIDTH = Math.round((BOUNDS.east - BOUNDS.west) * K * SCALE);
export const HEIGHT = Math.round((BOUNDS.north - BOUNDS.south) * SCALE);

export const project = (lng: number, lat: number): [number, number] => [
  +((lng - BOUNDS.west) * K * SCALE).toFixed(1),
  +((BOUNDS.north - lat) * SCALE).toFixed(1),
];

export const vietnamPath = () => {
  const topology = atlas as unknown as Topology<{ countries: GeometryCollection }>;
  const vietnam = topology.objects.countries.geometries.find((g) => String(g.id) === '704');
  if (!vietnam) throw new Error('Không tìm thấy Việt Nam trong dữ liệu bản đồ');
  const geometry = (feature(topology, vietnam) as unknown as { geometry: Polygon | MultiPolygon }).geometry;
  const polygons: Position[][][] = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons
    .flatMap((rings) => rings.map((ring) => `M${ring.map(([lng, lat]) => project(lng, lat).join(',')).join('L')}Z`))
    .join('');
};

// Hai quần đảo được đánh dấu bằng cụm điểm tại vị trí tương đối.
export const ISLANDS = [
  {
    name: 'Hoàng Sa',
    label: project(112.1, 15.35),
    dots: [[111.6, 16.5], [112.0, 16.85], [112.35, 16.55], [112.75, 16.3], [111.75, 16.05], [112.3, 16.0]].map(([x, y]) => project(x, y)),
  },
  {
    name: 'Trường Sa',
    label: project(113.4, 7.55),
    dots: [[111.9, 8.65], [112.9, 9.4], [114.35, 10.4], [113.3, 8.9], [114.2, 9.7], [112.3, 8.0], [114.5, 11.0], [113.8, 8.4]].map(([x, y]) => project(x, y)),
  },
];

export interface Marker {
  x: number;
  y: number;
  label: string;
  side: 'left' | 'right';
  items: Temple[];
}

const LEFT = new Set(['Hà Nội', 'Huế', 'Cần Thơ']);

// Gộp các nơi thờ nằm sát nhau để dấu trên bản đồ không đè lên nhau.
export const markers = (temples: Temple[], distance = 30): Marker[] => {
  const result: Marker[] = [];
  for (const temple of temples) {
    const [x, y] = project(temple.location.lng, temple.location.lat);
    const near = result.find((m) => Math.hypot(m.x - x, m.y - y) < distance);
    if (near) {
      near.items.push(temple);
      // Khi dấu gộp nơi thờ của nhiều tỉnh thì ghi đủ tên.
      if (!near.label.split(' · ').includes(temple.province)) near.label += ` · ${temple.province}`;
    }
    else result.push({ x, y, label: temple.province, side: LEFT.has(temple.province) ? 'left' : 'right', items: [temple] });
  }
  return result;
};

export const anchor = (temple: Temple) => `noi-tho-${temple._id.replace(/^(drafts\.)?temple-/, '').replace(/[^a-z0-9-]/gi, '-')}`;
