// The city map on the billboard, shared by the ogl city and the picture city.
import { rng } from './city/pick';

export const PINS = [
  { name: 'Arasaka Tower', uv: [.34, .6] },
  { name: 'Sector 5D', uv: [.6, .42] },
  { name: 'Hongya Cave', uv: [.47, .72] },
  { name: 'Skyport', uv: [.78, .63] },
] as const;

export function drawMap(canvas: HTMLCanvasElement, sel: number) {
  const x = canvas.getContext('2d')!;
  const W = canvas.width, H = canvas.height;
  const r = rng(5);
  x.fillStyle = '#01081a';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(60,200,255,.1)';
  x.lineWidth = 1;
  for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let i = 0; i < H; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
  // Yangtze and Jialing meeting at the Yuzhong peninsula.
  x.lineCap = 'round';
  for (const [w, a] of [[34, .18], [18, .55]] as const) {
    x.strokeStyle = `rgba(30,150,255,${a})`;
    x.lineWidth = w;
    x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(260, 560, 380, 380, 560, 420); x.bezierCurveTo(720, 460, 820, 300, 1024, 330); x.stroke();
    x.beginPath(); x.moveTo(90, 0); x.bezierCurveTo(200, 180, 420, 120, 560, 420); x.stroke();
  }
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = i % 5 ? 'rgba(120,230,255,.45)' : 'rgba(255,60,180,.75)';
    x.lineWidth = i % 5 ? 2 : 4;
    x.beginPath();
    let px = r() * W, py = r() * H;
    x.moveTo(px, py);
    for (let j = 0; j < 4; j++) { px += (r() - .5) * 300; py += (r() - .5) * 200; x.lineTo(px, py); }
    x.stroke();
  }
  for (let i = 0; i < 14; i++) {
    x.strokeStyle = 'rgba(255,60,180,.28)';
    x.lineWidth = 2;
    x.strokeRect(r() * W, r() * H, 40 + r() * 120, 30 + r() * 80);
  }
  x.fillStyle = 'rgba(140,230,255,.75)';
  x.font = '600 22px "Chakra Petch", monospace';
  [['YUZHONG', 520, 330], ['JIANGBEI', 300, 140], ["NAN'AN", 760, 520], ['JIEFANGBEI', 600, 250]].forEach(([t, px, py]) => x.fillText(t as string, px as number, py as number));
  x.fillStyle = '#bff6ff';
  x.font = 'bold 40px "Chakra Petch", monospace';
  x.fillText('CHONGQING // 5D GRID', 34, 60);
  x.fillStyle = '#ff3b5c';
  x.beginPath(); x.arc(W - 120, 46, 9, 0, 7); x.fill();
  x.fillText('LIVE', W - 100, 60);
  PINS.forEach((p, i) => {
    const px = p.uv[0] * W, py = (1 - p.uv[1]) * H;
    x.fillStyle = i === sel ? '#ff5cc6' : 'rgba(190,245,255,.9)';
    x.font = `600 ${i === sel ? 26 : 20}px "Chakra Petch", monospace`;
    x.fillText(p.name.toUpperCase(), px + 22, py - 14);
  });
  const label = sel >= 0 ? `TARGET › ${PINS[sel].name.toUpperCase()}` : 'SELECT TARGET';
  x.fillStyle = 'rgba(2,10,30,.85)';
  x.fillRect(30, H - 96, 620, 66);
  x.strokeStyle = sel >= 0 ? '#ff3fb4' : '#4de1ff';
  x.lineWidth = 3;
  x.strokeRect(30, H - 96, 620, 66);
  x.fillStyle = sel >= 0 ? '#ffc2ea' : '#bff6ff';
  x.font = 'bold 36px "Chakra Petch", monospace';
  x.fillText(label, 50, H - 50);
}
