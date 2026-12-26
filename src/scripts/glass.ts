// The dirty window. The room is a normal SVG underneath; this paints grime on a
// canvas above it and lets the visitor rub it off. Without JavaScript the
// canvas stays empty and people simply see the clean room.

const SCENE_W = 1600;
const SCENE_H = 900;
const CLEAN_ENOUGH = 0.6;
const GRID_X = 36;
const GRID_Y = 18;

// "clean me", written with a finger. Drawn in a 460 x 110 box.
const WRITING = [
  'M48 55C40 43 14 44 12 72C10 100 38 106 52 92',
  'M74 6C72 40 72 70 76 100',
  'M96 74C112 74 136 70 134 56C131 42 98 42 97 74C96 104 126 106 140 92',
  'M196 56C184 42 156 48 156 76C156 104 186 104 196 78',
  'M197 48C196 70 196 88 206 100',
  'M222 50C224 68 224 84 223 101',
  'M224 68C232 48 262 42 263 66C264 80 262 90 265 101',
  'M318 50C320 68 320 84 319 101',
  'M320 68C326 48 350 44 352 66C353 80 352 90 352 101',
  'M352 68C358 48 383 44 385 66C386 80 385 90 388 101',
  'M408 74C424 74 448 70 446 56C443 42 410 42 409 74C408 104 438 106 452 92',
];

type Point = { x: number; y: number };

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function setupGlass(root: HTMLElement) {
  const glass = root.querySelector<HTMLElement>('[data-glass]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-grime]')!;
  const svg = glass.querySelector<SVGSVGElement>('svg')!;
  const pupils = svg.querySelector<SVGGElement>('[data-pupils]');
  const cloth = root.querySelector<HTMLElement>('[data-cloth]')!;
  const button = root.querySelector<HTMLButtonElement>('[data-wipe]')!;
  const status = root.querySelector<HTMLElement>('[data-wipe-status]')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneImage = new Image();
  let w = 0;
  let h = 0;
  let radius = 60;
  let clean = false;
  let last: Point | null = null;
  let frame = 0;
  let brush: HTMLCanvasElement;
  let wiped = new Set<number>();
  let trail: { x: number; y: number; angle: number }[] = []; // 0..1, replayed on resize

  // Bristle profile across the cloth: solid in the middle, streaky at the edges.
  function makeBrush() {
    const size = radius * 2;
    const c = makeCanvas(26, size);
    const b = c.getContext('2d')!;
    const rand = seeded(11);
    for (let y = 0; y < size; y += 2) {
      const edge = Math.abs(y - radius) / radius;
      const alpha = edge < 0.62 ? 0.75 : Math.max(0, (1 - edge) / 0.38) * rand() * 0.6;
      b.fillStyle = `rgba(0,0,0,${alpha})`;
      b.fillRect(0, y, 26, 2);
    }
    return c;
  }

  function paintGrime() {
    const g = ctx!;
    const rand = seeded(7);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);

    // Out-of-focus room: shrink the picture, then stretch it back in two steps.
    if (sceneImage.complete && sceneImage.naturalWidth) {
      const scale = Math.max(w / SCENE_W, h / SCENE_H);
      const small = makeCanvas(56, (56 * h) / w);
      const k = small.width / w;
      const s = small.getContext('2d')!;
      s.drawImage(sceneImage, ((w - SCENE_W * scale) / 2) * k, (h - SCENE_H * scale) * k, SCENE_W * scale * k, SCENE_H * scale * k);
      const mid = makeCanvas(small.width * 5, small.height * 5);
      const m = mid.getContext('2d')!;
      m.imageSmoothingQuality = 'high';
      m.drawImage(small, 0, 0, mid.width, mid.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(mid, 0, 0, w, h);
    }

    g.fillStyle = 'rgba(161,160,138,.74)';
    g.fillRect(0, 0, w, h);
    const settle = g.createLinearGradient(0, 0, 0, h);
    settle.addColorStop(0, 'rgba(88,84,62,.22)');
    settle.addColorStop(0.35, 'rgba(88,84,62,0)');
    settle.addColorStop(0.7, 'rgba(88,84,62,.08)');
    settle.addColorStop(1, 'rgba(74,68,46,.55)');
    g.fillStyle = settle;
    g.fillRect(0, 0, w, h);
    for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) {
      const corner = g.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.6);
      corner.addColorStop(0, 'rgba(70,64,44,.5)');
      corner.addColorStop(1, 'rgba(70,64,44,0)');
      g.fillStyle = corner;
      g.fillRect(0, 0, w, h);
    }

    // Rain that dried on its way down.
    const area = w * h;
    g.lineCap = 'round';
    for (let i = 0; i < w / 26; i++) {
      const x = rand() * w;
      const y = rand() * h * 0.7;
      const len = 40 + rand() * h * 0.4;
      const run = g.createLinearGradient(0, y, 0, y + len);
      run.addColorStop(0, 'rgba(232,230,208,0)');
      run.addColorStop(1, 'rgba(232,230,208,.3)');
      g.strokeStyle = run;
      g.lineWidth = 1.5 + rand() * 3;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (rand() - 0.5) * 10, y + len / 2, x + (rand() - 0.5) * 6, y + len);
      g.stroke();
    }
    for (let i = 0; i < area / 2600; i++) {
      const r = 1.5 + rand() * rand() * 9;
      g.beginPath();
      g.arc(rand() * w, rand() * h, r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(82,77,54,.13)';
      g.fill();
      g.strokeStyle = 'rgba(236,234,214,.3)';
      g.lineWidth = 1;
      g.stroke();
    }
    for (let i = 0; i < area / 420; i++) {
      g.fillStyle = rand() > 0.5 ? 'rgba(66,61,42,.3)' : 'rgba(240,238,220,.28)';
      g.fillRect(rand() * w, rand() * h, 1.4, 1.4);
    }
  }

  function dab(x: number, y: number, angle: number) {
    const g = ctx!;
    g.globalCompositeOperation = 'destination-out';
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.drawImage(brush, -13, -radius);
    g.restore();

    const cw = w / GRID_X;
    const ch = h / GRID_Y;
    const reach = radius * 0.8;
    for (let cy = Math.max(0, Math.floor((y - reach) / ch)); cy <= Math.min(GRID_Y - 1, (y + reach) / ch); cy++) {
      for (let cx = Math.max(0, Math.floor((x - reach) / cw)); cx <= Math.min(GRID_X - 1, (x + reach) / cw); cx++) {
        if (Math.hypot((cx + 0.5) * cw - x, (cy + 0.5) * ch - y) < reach) wiped.add(cy * GRID_X + cx);
      }
    }
  }

  function wipeTo(p: Point) {
    if (clean) return;
    if (last) {
      const dx = p.x - last.x;
      const dy = p.y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 3) return;
      const angle = Math.atan2(dy, dx);
      const count = Math.ceil(distance / 7);
      for (let i = 1; i <= count; i++) {
        const x = last.x + (dx * i) / count;
        const y = last.y + (dy * i) / count;
        dab(x, y, angle);
        trail.push({ x: x / w, y: y / h, angle });
      }
      cloth.style.setProperty('--turn', `${Math.max(-24, Math.min(24, dx * 0.9))}deg`);
    }
    last = p;
    moveCloth(p);
    look(p);
    if (wiped.size / (GRID_X * GRID_Y) > CLEAN_ENOUGH) finish();
  }

  function moveCloth(p: Point) {
    cloth.style.setProperty('--x', `${p.x}px`);
    cloth.style.setProperty('--y', `${p.y}px`);
  }

  function look(p: Point) {
    if (!pupils) return;
    const scale = Math.max(w / SCENE_W, h / SCENE_H);
    const dx = p.x - (w / 2 + (1072 - SCENE_W / 2) * scale);
    const dy = p.y - (h - (SCENE_H - 690) * scale);
    const reach = Math.min(1, Math.hypot(dx, dy) / 160);
    const angle = Math.atan2(dy, dx);
    pupils.setAttribute('transform', `translate(${(Math.cos(angle) * 7 * reach).toFixed(1)} ${(Math.sin(angle) * 5 * reach).toFixed(1)})`);
  }

  function write(animated: boolean) {
    const width = w < 640 ? w * 0.7 : Math.min(w * 0.4, 560);
    const scale = width / 460;
    const left = w < 640 ? w * 0.12 : w * 0.09;
    const top = w < 640 ? h * 0.12 : h * 0.2;
    const finger = Math.max(5, 8.5 * scale);
    const points: Point[] = [];
    for (const d of WRITING) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      const length = path.getTotalLength();
      for (let at = 0; at <= length; at += 1.6) {
        const p = path.getPointAtLength(at);
        points.push({ x: left + p.x * scale, y: top + p.y * scale });
      }
    }
    const draw = (from: number, to: number) => {
      const g = ctx!;
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,.42)';
      for (let i = from; i < to; i++) {
        g.beginPath();
        g.arc(points[i].x, points[i].y, finger * (0.92 + 0.12 * Math.sin(i * 0.35)), 0, Math.PI * 2);
        g.fill();
      }
    };
    if (!animated) return draw(0, points.length);

    const start = performance.now();
    let drawn = 0;
    const tick = (now: number) => {
      if (clean) return;
      const next = Math.min(points.length, Math.round(((now - start) / 1700) * points.length));
      draw(drawn, Math.max(drawn, next));
      drawn = Math.max(drawn, next);
      if (drawn < points.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function setState(isClean: boolean) {
    clean = isClean;
    root.dataset.state = isClean ? 'clean' : 'dirty';
    button.textContent = isClean ? 'Make it dirty again' : 'Wipe it for me';
    status.textContent = isClean ? 'Much better. Now picture your oven.' : 'Go on, wipe the glass.';
  }

  function finish() {
    if (clean) return;
    cancelAnimationFrame(frame);
    setState(true);
  }

  function dirty(animated: boolean) {
    cancelAnimationFrame(frame);
    wiped = new Set();
    trail = [];
    last = null;
    paintGrime();
    setState(false);
    write(animated);
  }

  function wipeForMe() {
    if (calm.matches) return finish();
    cancelAnimationFrame(frame);
    const rows = Math.max(2, Math.ceil(h / (radius * 1.45)));
    const start = performance.now();
    const time = 520 * rows;
    last = null;
    root.dataset.auto = '';
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / time);
      const row = Math.min(rows - 1, Math.floor(t * rows));
      const along = Math.min(1, t * rows - row);
      const eased = along * along * (3 - 2 * along);
      wipeTo({ x: w * (row % 2 ? 1 - eased : eased), y: ((row + 0.5) / rows) * h });
      if (t < 1 && !clean) frame = requestAnimationFrame(tick);
      else {
        delete root.dataset.auto;
        finish();
      }
    };
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const box = glass.getBoundingClientRect();
    if (Math.round(box.width) === w && Math.round(box.height) === h) return;
    w = Math.round(box.width);
    h = Math.round(box.height);
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = w < 640 ? 44 : 74;
    root.style.setProperty('--cloth', `${radius * 2}px`);
    brush = makeBrush();
    if (clean) return;
    cancelAnimationFrame(frame);
    wiped = new Set();
    paintGrime();
    write(false);
    for (const t of trail) dab(t.x * w, t.y * h, t.angle);
  }

  const at = (e: PointerEvent): Point => {
    const box = glass.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  // A mouse wipes just by moving. A finger has to drag, and up/down still scrolls.
  let touching = false;
  glass.addEventListener('pointerenter', (e) => {
    last = null;
    moveCloth(at(e));
  });
  glass.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    touching = true;
    root.dataset.touch = '';
    last = null;
    wipeTo(at(e));
  });
  glass.addEventListener('pointermove', (e) => {
    if (root.dataset.auto !== undefined) return;
    if (e.pointerType !== 'mouse' && !touching) return;
    const moves = e.getCoalescedEvents?.() ?? [];
    for (const move of moves.length ? moves : [e]) wipeTo(at(move));
  });
  const lift = () => {
    touching = false;
    last = null;
    delete root.dataset.touch;
  };
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) glass.addEventListener(type, lift);
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && look(at(e)), { passive: true });

  button.addEventListener('click', () => {
    if (root.dataset.auto !== undefined) return;
    if (clean) dirty(!calm.matches);
    else wipeForMe();
  });

  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('width', String(SCENE_W));
  copy.setAttribute('height', String(SCENE_H));
  sceneImage.onload = sceneImage.onerror = () => {
    resize();
    dirty(!calm.matches);
    root.dataset.ready = '';
    new ResizeObserver(resize).observe(glass);
  };
  sceneImage.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}
