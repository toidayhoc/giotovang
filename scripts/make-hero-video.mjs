// Dựng video banner tạm "ánh vàng": sợi chỉ vàng và bụi vàng trên nền sơn son, lặp liền mạch.
//   node scripts/make-hero-video.mjs     (cần ffmpeg)
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';

const W = 1280, H = 720, FPS = 24, SECONDS = 12, FRAMES = FPS * SECONDS;
const TAU = Math.PI * 2;
let seed = 7;
const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);

// Nền: son đỏ sẫm, sáng nhẹ lệch phải.
const base = new Float32Array(W * H * 3);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - W * 0.68) / W, (y - H * 0.45) / H);
    const g = Math.max(0, 1 - d * 1.5) ** 2;
    base.set([14 + 56 * g, 7 + 16 * g, 6 + 8 * g], (y * W + x) * 3);
  }

// Mọi chuyển động dùng số chu kỳ nguyên trong một vòng lặp.
const dust = Array.from({ length: 260 }, () => {
  const big = rand() < 0.07;
  return {
    x: rand() * W, y: rand() * (H + 80), r: big ? 12 + rand() * 22 : 0.8 + rand() * 2.2,
    a: big ? 0.07 + rand() * 0.1 : 0.35 + rand() * 0.6, rise: rand() < 0.75 ? 1 : 2,
    sway: 6 + rand() * 30, swayN: 1 + Math.floor(rand() * 2), p: rand() * TAU, tw: 2 + Math.floor(rand() * 4),
  };
});
const threads = Array.from({ length: 9 }, (_, i) => ({
  y: H * (0.5 + (i - 4) * 0.026), a1: 70 + rand() * 60, f1: 0.7 + rand() * 0.5, a2: 15 + rand() * 35, f2: 1.6 + rand() * 1.2,
  p1: i * 0.33 + rand() * 0.3, p2: rand() * TAU, dir: i % 2 ? 1 : -1, k: 0.22 + rand() * 0.4,
}));

const frame = new Float32Array(W * H * 3);
const out = Buffer.alloc(W * H * 3);
const GOLD = [255, 196, 92];

const add = (x, y, v) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  frame[i] += GOLD[0] * v; frame[i + 1] += GOLD[1] * v; frame[i + 2] += GOLD[2] * v;
};

const draw = (t) => {
  frame.set(base);
  for (const s of threads) {
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const y = s.y + s.a1 * Math.sin(TAU * (s.f1 * u + s.dir * t) + s.p1) + s.a2 * Math.sin(TAU * (s.f2 * u - t) + s.p2);
      // Mờ dần về bên trái để chữ dễ đọc; ánh sáng chạy dọc sợi.
      const fade = Math.min(1, Math.max(0, (u - 0.08) * 1.5));
      const glint = 0.55 + 0.45 * Math.sin(TAU * (u * 1.3 - t * 2) + s.p2) ** 8 * 1.6;
      const k = s.k * fade * glint;
      for (let dy = -7; dy <= 7; dy++) {
        const yy = Math.round(y) + dy, d = yy - y;
        add(x, yy, k * (Math.exp(-d * d / 0.9) + 0.14 * Math.exp(-d * d / 18)));
      }
    }
  }
  for (const d of dust) {
    const span = H + 80;
    const y = ((((d.y - t * span * d.rise) % span) + span) % span) - 40;
    const x = d.x + d.sway * Math.sin(TAU * d.swayN * t + d.p);
    const a = d.a * (0.65 + 0.35 * Math.sin(TAU * d.tw * t + d.p));
    const R = Math.ceil(d.r * 1.6);
    for (let dy = -R; dy <= R; dy++)
      for (let dx = -R; dx <= R; dx++) {
        const q = Math.hypot(dx + Math.round(x) - x, dy + Math.round(y) - y) / d.r;
        const v = d.r > 8 ? Math.max(0, Math.min(1, (1.15 - q) * 3)) : Math.exp(-q * q * 1.8);
        if (v > 0.01) add(Math.round(x) + dx, Math.round(y) + dy, a * v);
      }
  }
  for (let i = 0; i < out.length; i++) out[i] = frame[i] > 255 ? 255 : frame[i];
};

const mp4 = 'public/media/hero.mp4';
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-',
  '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let f = 0; f < FRAMES; f++) {
  draw(f / FRAMES);
  if (!ff.stdin.write(Buffer.from(out))) await once(ff.stdin, 'drain');
}
ff.stdin.end();
const [code] = await once(ff, 'close');
if (code) process.exit(code);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '3', '-i', mp4, '-frames:v', '1', '-q:v', '5', 'public/media/hero-poster.jpg']);
console.log('đã tạo', mp4);
