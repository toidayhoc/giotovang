// Đọc lời thuyết minh bằng giọng tiếng Việt "Linh" có sẵn trên macOS, đo thời lượng từng cảnh.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const scenes = JSON.parse(readFileSync('content/kich-ban.json', 'utf8'));
mkdirSync('public/giong', { recursive: true });
const rate = process.argv[2] ?? '185';
const seconds = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
const result = scenes.map((scene, i) => {
  const id = String(i + 1).padStart(2, '0');
  // Tách câu để phụ đề đi đúng nhịp giọng đọc.
  const sentences = scene.voice.match(/[^.?!]+[.?!]+/g).map((s) => s.trim());
  const parts = sentences.map((text, n) => {
    const base = `public/giong/${id}-${n}`;
    execFileSync('say', ['-v', 'Linh', '-r', rate, '-o', `${base}.aiff`, text]);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.aiff`, '-ar', '48000', '-ac', '1', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', `${base}.wav`]);
    return { text, file: `giong/${id}-${n}.wav`, seconds: seconds(`${base}.wav`) };
  });
  return { ...scene, parts };
});
writeFileSync('content/canh.json', JSON.stringify(result, null, 2) + '\n');
const total = result.reduce((sum, s) => sum + s.parts.reduce((a, p) => a + p.seconds, 0), 0);
console.log(`giọng đọc ${total.toFixed(1)} giây, ${result.flatMap((s) => s.parts).length} câu`);
