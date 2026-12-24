import { useEffect, useRef } from "react";

// Quiet weather behind the notes. It changes with the month and never takes clicks.
export type Weather = "snow" | "grass" | "blossom" | "fruit" | "beach" | "leaf";

const BY_MONTH: Weather[] = [
  "grass", "grass", "blossom", "blossom", "fruit", "fruit",
  "beach", "beach", "leaf", "leaf", "snow", "snow",
];

export const SEASONS = [...new Set(BY_MONTH)];

/** Such as "Jan–Feb". */
export function monthsOf(kind: Weather, lang: string): string {
  const first = BY_MONTH.indexOf(kind);
  const name = (m: number) => new Date(2026, m, 1).toLocaleDateString(lang, { month: "short" });
  return `${name(first)}–${name(first + 1)}`;
}

export function weatherOf(date: Date): Weather {
  return BY_MONTH[date.getMonth()]!;
}

type Bit = { x: number; y: number; r: number; v: number; p: number; h: number; ledge: Element | null | undefined; /** Seconds since something lying began to fade. */ age: number };

const STEP = 5; // width of one column of piled snow
const MAPLE = [
  [0, -1], [0.16, -0.62], [0.36, -0.74], [0.3, -0.3], [0.62, -0.56], [0.7, -0.38], [0.98, -0.36],
  [0.84, -0.1], [0.92, 0.04], [0.46, 0.34], [0.5, 0.5], [0.06, 0.44],
] as const;

// Six arms with two twigs each, in a circle of one.
const FLAKE = Array.from({ length: 6 }, (_, i) => {
  const at = (r: number, turn = 0) => [r * Math.cos((i * Math.PI) / 3 + turn), r * Math.sin((i * Math.PI) / 3 + turn)] as const;
  return [[[0, 0], at(1)], [at(0.86, 0.38), at(0.52), at(0.86, -0.38)]] as const;
}).flat();

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}

/** Fills its parent. Snow settles, grass grows and the beach stands on the visible `[data-ledge]`s inside it. */
export function WeatherLayer({ dark, calm, kind }: { dark: boolean; calm: boolean; kind: Weather }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const calmRef = useRef(calm);
  calmRef.current = calm;

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const c = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const piles = new Map<Element | null, number[]>();
    let bits: Bit[] = [];
    let ledges: { el: Element | null; x: number; y: number; w: number }[] = [];
    let w = 0, h = 0, t = 0, last = 0, measured = 0, raf = 0, alpha = 1;
    let layer = 0; // how many leaves or petals lie on the floor

    const make = (anywhere: boolean): Bit => ({
      x: rand(-20, w + 20),
      y: anywhere ? rand(0, h) : rand(-40, -12),
      r: kind === "snow" ? rand(5, 8.5) : kind === "leaf" ? rand(6, 10) : rand(3.2, 5.4),
      v: kind === "snow" ? rand(14, 34) : kind === "leaf" ? rand(16, 30) : rand(14, 27),
      p: rand(0, 6.28),
      h: rand(6, 38),
      ledge: undefined,
      age: 0,
    });

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = area.clientWidth;
      h = area.clientHeight;
      canvas.width = w * d;
      canvas.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      const per = { snow: 17000, blossom: 30000, leaf: 75000, beach: Infinity, grass: Infinity, fruit: Infinity }[kind];
      const most = { snow: 46, blossom: 34, leaf: 14, beach: 0, grass: 0, fruit: 0 }[kind];
      bits = Array.from({ length: Math.min(most, Math.ceil((w * h) / per)) }, () => make(true));
      // A layer lies there from the start, so nobody has to wait for it.
      layer = kind === "leaf" ? Math.floor(w / 26) : kind === "blossom" ? Math.floor(w / 16) : 0;
      for (let i = 0; i < layer; i++) {
        const b = make(true);
        bits.push({ ...b, y: h - b.r * 0.6, ledge: null });
      }
      measured = 0;
      if (still.matches) draw();
    };

    const measure = () => {
      const box = area.getBoundingClientRect();
      ledges = [{ el: null, x: 0, y: h, w }];
      for (const el of area.querySelectorAll("[data-ledge]")) {
        const r = el.getBoundingClientRect();
        if (r.top - box.top > 24 && r.top < box.bottom) ledges.push({ el, x: r.left - box.left + 12, y: r.top - box.top, w: r.width - 24 });
      }
      for (const key of piles.keys()) if (key && !key.isConnected) piles.delete(key);
    };

    const pileOf = (l: (typeof ledges)[number]) => {
      const n = Math.max(2, Math.ceil(l.w / STEP) + 1);
      let pile = piles.get(l.el);
      if (!pile || pile.length !== n) {
        const own = pile = Array.from({ length: n }, (_, i) => {
          const wave = 1 + 0.3 * Math.sin(i * 0.17 + l.y) + 0.25 * Math.sin(i * 0.07 + 1);
          return l.el ? 4 * wave * Math.min(1, Math.min(i, n - 1 - i) / 6) : 10 * wave;
        });
        piles.set(l.el, own);
      }
      return pile;
    };

    const settle = (b: Bit, from: number) => {
      for (const l of ledges) {
        if (b.x <= l.x || b.x >= l.x + l.w) continue;
        const pile = pileOf(l);
        const k = Math.round((b.x - l.x) / STEP);
        const top = l.y - (pile[k] ?? 0);
        if (from > top + 1 || b.y < top) continue;
        const most = l.el ? 9 : 20;
        for (let j = -5; j <= 5; j++) {
          const i = k + j;
          if (i < 0 || i >= pile.length) continue;
          // Lower towards the ends, so a pile has soft shoulders.
          const edge = l.el ? Math.min(1, Math.min(i, pile.length - 1 - i) / 6) : 1;
          pile[i] = Math.min(most * edge, pile[i]! + 0.09 * b.r * (1 - Math.abs(j) / 6));
        }
        return true;
      }
      return false;
    };

    const leaf = (x: number, y: number, r: number, turn: number, hue: number, a: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(r, r);
      c.fillStyle = `hsla(${hue}, ${dark ? 70 : 78}%, ${dark ? 56 : 50}%, ${a})`;
      c.beginPath();
      for (const [px, py] of MAPLE) c.lineTo(px, py);
      for (const [px, py] of [...MAPLE].reverse()) c.lineTo(-px, py);
      c.closePath();
      c.fill();
      c.fillRect(-0.05, 0.4, 0.1, 0.65);
      c.restore();
    };

    const umbrella = (x: number, y: number) => {
      const a = dark ? 0.45 : 0.6;
      c.save();
      c.translate(x, y + 3);
      c.rotate(-0.16 + Math.sin(t * 0.5) * 0.012);
      c.fillStyle = dark ? "rgba(200,190,175,.4)" : "rgba(150,125,95,.5)";
      c.fillRect(-1, -74, 2, 74);
      const R = 44;
      for (let i = 0; i < 6; i++) {
        // Six panels between the top and a scalloped rim.
        const l = -R + (i * 2 * R) / 6, r = l + (2 * R) / 6;
        c.fillStyle = i % 2 ? `rgba(255,248,238,${dark ? 0.4 : 0.95})` : `rgba(240,110,40,${a})`;
        c.beginPath();
        c.moveTo(0, -84);
        c.quadraticCurveTo(l * 0.86, -80, l, -50);
        c.quadraticCurveTo((l + r) / 2, -56, r, -50);
        c.quadraticCurveTo(r * 0.86, -80, 0, -84);
        c.fill();
      }
      c.strokeStyle = `rgba(240,110,40,${a * 0.7})`;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-R, -50);
      c.quadraticCurveTo(-R * 0.86, -80, 0, -84);
      c.quadraticCurveTo(R * 0.86, -80, R, -50);
      c.stroke();
      c.restore();
    };

    const ball = (x: number, y: number, r: number, turn: number) => {
      const a = dark ? 0.5 : 0.65;
      const paint = [`rgba(240,95,60,${a})`, `rgba(255,250,242,${dark ? 0.45 : 0.95})`, `rgba(70,150,215,${a})`, `rgba(255,250,242,${dark ? 0.45 : 0.95})`, `rgba(250,190,60,${a})`, `rgba(255,250,242,${dark ? 0.45 : 0.95})`];
      paint.forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, r, turn + (i * Math.PI) / 3, turn + ((i + 1) * Math.PI) / 3);
        c.fill();
      });
      c.strokeStyle = dark ? "rgba(255,255,255,.18)" : "rgba(120,90,60,.28)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.stroke();
    };

    const gull = (x: number, y: number, r: number, flap: number) => {
      c.strokeStyle = dark ? "rgba(225,230,238,.42)" : "rgba(70,86,108,.75)";
      c.lineWidth = dark ? 1.6 : 2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x - r, y - r * 0.35 * flap);
      c.quadraticCurveTo(x - r * 0.45, y - r * (0.5 + 0.25 * flap), x, y);
      c.quadraticCurveTo(x + r * 0.45, y - r * (0.5 + 0.25 * flap), x + r, y - r * 0.35 * flap);
      c.stroke();
    };

    // One petal with a small notch; `open` narrows it while it tumbles.
    const petal = (x: number, y: number, r: number, turn: number, open: number, a: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      const s = dark ? r : r * 1.2;
      c.scale(s * open, s);
      c.fillStyle = dark ? `rgba(255,190,210,${0.5 * a})` : `rgba(234,108,150,${0.72 * a})`;
      c.beginPath();
      c.moveTo(0, 1.1);
      c.bezierCurveTo(-1.1, 0.4, -0.9, -0.9, -0.25, -1);
      c.lineTo(0, -0.7);
      c.lineTo(0.25, -1);
      c.bezierCurveTo(0.9, -0.9, 1.1, 0.4, 0, 1.1);
      c.fill();
      c.restore();
    };

    const draw = () => {
      c.clearRect(0, 0, w, h);
      c.globalAlpha = alpha;
      if (kind === "snow") {
        // All flakes are one line, drawn at once.
        c.beginPath();
        for (const b of bits) {
          const cos = Math.cos(b.p + t * 0.25) * b.r, sin = Math.sin(b.p + t * 0.25) * b.r;
          for (const line of FLAKE) {
            line.forEach(([x, y], i) => {
              const px = b.x + x * cos - y * sin, py = b.y + x * sin + y * cos;
              if (i) c.lineTo(px, py);
              else c.moveTo(px, py);
            });
          }
        }
        c.lineWidth = 1.1;
        c.lineCap = "round";
        c.strokeStyle = dark ? "rgba(214,226,242,.5)" : "rgba(104,138,184,.8)";
        c.stroke();
        c.fillStyle = dark ? "rgba(214,226,242,.42)" : "rgba(142,174,214,.85)";
        for (const l of ledges) {
          const pile = pileOf(l);
          c.beginPath();
          c.moveTo(l.x, l.y);
          pile.forEach((p, i) => c.lineTo(Math.min(l.x + i * STEP, l.x + l.w), l.y - p));
          c.lineTo(l.x + l.w, l.y);
          c.fill();
        }
      } else if (kind === "blossom") {
        for (const b of bits) {
          const a = Math.max(0, 1 - b.age / 6);
          petal(b.x + (b.ledge === null ? 0 : Math.sin(t * 0.8 + b.p) * 22), b.y, b.r, t * (b.ledge === null ? 0 : 0.7) + b.p, b.ledge === null ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + b.p)), a);
        }
      } else if (kind === "leaf") {
        for (const b of bits) {
          const a = 0.5 * Math.max(0, 1 - b.age / 6);
          leaf(b.x + Math.sin(t * 0.9 + b.p) * (b.ledge === null ? 0 : 18), b.y, b.r, b.ledge === null ? b.p : Math.sin(t * 0.8 + b.p) * 0.9 + b.p, b.h, a);
        }
      } else if (kind === "beach") {
        const size = Math.max(300, Math.min(560, w * 0.55)) * (1 + Math.sin(t * 0.5) * 0.05);
        const g = c.createRadialGradient(w - 30, -10, 8, w - 30, -10, size);
        g.addColorStop(0, dark ? "rgba(255,176,84,.20)" : "rgba(255,200,100,.30)");
        g.addColorStop(1, "rgba(255,186,80,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        // A small patch of beach on the first card, or in the corner when there is none.
        const card = w > 700 ? ledges.find((l) => l.el) : undefined;
        const mid = card ? card.x + card.w * 0.57 : w - 96;
        const y = card ? card.y : h;
        c.save();
        c.translate(mid, y);
        c.fillStyle = dark ? "rgba(110,175,205,.26)" : "rgba(120,195,225,.45)";
        c.beginPath();
        c.moveTo(-150, 0);
        for (let x = -150; x <= -50; x += 5) c.lineTo(x + Math.sin(t * 0.6) * 4, -(5 + Math.sin(x / 11 + t * 1.3) * 1.2) * Math.min(1, (x + 150) / 40));
        c.lineTo(-40, 0);
        c.fill();
        c.fillStyle = dark ? "rgba(205,175,125,.3)" : "rgba(240,212,160,.85)";
        c.beginPath();
        c.moveTo(-100, 0);
        c.quadraticCurveTo(-30, -13, 30, -10);
        c.quadraticCurveTo(75, -8, 100, 0);
        c.fill();
        umbrella(18, -7);
        // The ball hops now and then.
        const beat = t % 7;
        const hop = beat < 1 ? Math.sin(beat * Math.PI) * 14 : beat < 1.6 ? Math.sin(((beat - 1) / 0.6) * Math.PI) * 4 : 0;
        ball(-38, -17 - hop, 8, Math.sin(t * 0.45) * 0.6);
        c.restore();
        for (let i = 0; i < 3; i++) {
          // They circle near the sun and never cross the whole page.
          const x = w - 90 - i * 46 + Math.sin(t * (0.16 + i * 0.03) + i * 2) * 60;
          gull(x, 40 + i * 26 + Math.sin(t * 0.5 + i * 2) * 8, 11 - i * 1.6, Math.sin(t * (2.6 + i * 0.4) + i));
        }
      } else if (kind === "fruit") {
        // Small oranges on twigs. They ripen slowly and swing from side to side.
        const grown = still.matches ? 1 : 0.35 + 0.65 * Math.min(1, t / 12);
        for (let i = 0, x = 26; x < w - 10; i++, x += 74 + ((i * 47) % 61)) {
          const middle = 1 - Math.abs(x / w - 0.5) * 2;
          const stem = 12 + ((i * 29) % 26) * (1 - middle * 0.6);
          const r = (6 + ((i * 5) % 4)) * grown;
          c.save();
          c.translate(x, -1);
          c.rotate(Math.sin(t * 0.9 + i * 1.7) * 0.13);
          c.strokeStyle = dark ? "rgba(150,170,110,.5)" : "rgba(110,135,70,.55)";
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(0, stem);
          c.stroke();
          c.fillStyle = dark ? "rgba(130,175,95,.5)" : "rgba(105,155,70,.55)";
          for (const side of i % 2 ? [-1, 1] : [1]) {
            c.beginPath();
            c.moveTo(0, stem - 1);
            c.quadraticCurveTo(side * 4, stem - 9, side * 12, stem - 6);
            c.quadraticCurveTo(side * 7, stem + 1, 0, stem - 1);
            c.fill();
          }
          c.fillStyle = dark ? "rgba(255,150,60,.6)" : "rgba(250,145,40,.68)";
          c.beginPath();
          c.arc(0, stem + r, r, 0, 7);
          c.fill();
          c.fillStyle = "rgba(255,255,255,.3)";
          c.beginPath();
          c.arc(-r * 0.35, stem + r * 0.65, r * 0.24, 0, 7);
          c.fill();
          c.restore();
        }
      } else {
        const grown = still.matches ? 1 : Math.min(1, t / 6);
        c.lineCap = "round";
        c.lineWidth = 1.8;
        for (const l of ledges) {
          for (let i = 0, x = 4; x < l.w - 2; i++, x += 7 + ((i * 13) % 6)) {
            // Tufts: tall in places, low between them.
            const tuft = 0.45 + 0.55 * Math.sin(x / 47 + 1) ** 2;
            const tall = (9 + ((i * 37) % 17)) * grown * tuft;
            const bend = Math.sin(t * 1.1 + x / 60) * 4 + ((i * 7) % 5) - 2;
            c.strokeStyle = `hsla(${92 + ((i * 11) % 34)}, ${dark ? 42 : 48}%, ${dark ? 52 : 40}%, ${dark ? 0.4 : 0.62})`;
            c.beginPath();
            c.moveTo(l.x + x, l.y);
            c.quadraticCurveTo(l.x + x, l.y - tall * 0.55, l.x + x + bend, l.y - tall);
            c.stroke();
          }
        }
      }
      c.globalAlpha = 1;
    };

    const step = (dt: number) => {
      t += dt;
      const want = calmRef.current ? 0.65 : 1;
      alpha += (want - alpha) * Math.min(1, dt * 2);
      for (let i = 0; i < bits.length; i++) {
        const b = bits[i]!;
        if (b.ledge === null) {
          if (b.age > 0) b.age += dt;
          continue;
        }
        const from = b.y;
        b.y += b.v * dt;
        if (kind === "snow") {
          b.x += Math.sin(t * 0.7 + b.p) * 8 * dt;
          if (settle(b, from) || b.y > h + 6) bits[i] = make(false);
        } else if (b.y > h - b.r * 0.6) {
          // It stays where it is drawn: same place, same turn.
          b.x += kind === "leaf" ? Math.sin(t * 0.9 + b.p) * 18 : Math.sin(t * 0.8 + b.p) * 22;
          b.p = kind === "leaf" ? Math.sin(t * 0.8 + b.p) * 0.9 + b.p : t * 0.7 + b.p;
          b.y = h - b.r * 0.6;
          // The one that lay there longest makes room.
          const lying = bits.filter((o) => o.ledge === null && o.age === 0);
          if (lying.length >= layer && lying[0]) lying[0].age = 0.01;
          b.ledge = null;
          bits[i] = make(false);
          bits.push(b);
        }
      }
      bits = bits.filter((b) => b.age <= 6);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Thirty pictures a second are enough for something this slow.
      if (now - last < 32) return;
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      if (now - measured > 400) {
        measured = now;
        measure();
      }
      step(dt);
      draw();
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still.matches || document.hidden) {
        if (still.matches) { measure(); draw(); }
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    // A pile moves with its card while the page scrolls.
    const onScroll = () => { measure(); if (still.matches) draw(); };

    const watch = new ResizeObserver(resize);
    watch.observe(area);
    resize();
    run();
    area.addEventListener("scroll", onScroll, true);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      area.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, [kind, dark]);

  return <canvas ref={ref} aria-hidden='true' className='absolute inset-0 w-full h-full pointer-events-none' style={{ zIndex: 0 }} />;
}
