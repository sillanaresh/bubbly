// Rain, clouds, butterflies, the cannon and sparkles, as the Mac app draws them (EffectOverlayView.swift).
// They cross the whole page on one canvas, which is only there while something is falling, drifting or glowing.

const shape = (d, size) => ({ path: new Path2D(d), size });
const DROP = shape('M0-10C4-4 7-.5 7 3.5A7 7 0 0 1-7 3.5C-7-.5-4-4 0-10Z', 20);
const LEAF = shape('M9-9C-3-10-9-4-8 4-6 9 5 9 8 1 9-2 9-6 9-9ZM-9.6 9.6-4 3', 20);
const PLANE = shape('M10-10-10-2-3 1.6 8-7-.4 3.6 1.4 10Z', 20);
const SPARK = shape('M0-10C1.4-3 3-1.4 10 0 3 1.4 1.4 3 0 10-1.4 3-3 1.4-10 0-3-1.4-1.4-3 0-10Z', 20);
const STAR = shape('M0-10 2.9-3.6 9.7-2.9 4.6 1.8 6 8.6 0 5.1-6 8.6-4.6 1.8-9.7-2.9-2.9-3.6Z', 20);

const ease = (p) => {
    // The Mac's "ease in and out", a curve through .42 0 and .58 1.
    let t = p;
    for (let i = 0; i < 5; i++) {
        const x = 3 * 0.42 * t * (1 - t) ** 2 + 3 * 0.58 * t * t * (1 - t) + t ** 3;
        const slope = 3 * 0.42 * (1 - t) ** 2 + 6 * 0.16 * t * (1 - t) + 3 * 0.42 * t * t;
        t -= (x - p) / Math.max(slope, 0.001);
    }
    return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function pieces(kind, w, h, from, seed) {
    const random = (i, salt) => { const v = Math.sin(i * 12.9898 + (salt + seed) * 78.233) * 43758.5453; return v - Math.floor(v); };
    const both = (i, salt) => random(i, salt) * 2 - 1;
    const turn = Math.PI / 180;
    const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
    // A phone is a third as wide as a Mac, so it needs fewer to look the same.
    const crowd = Math.min(Math.max(w / 1200, 0.45), 1);
    switch (kind) {
        case 'rain': return many(Math.round(130 * crowd), (i) => {
            const x = random(i, 11) * w, drift = both(i, 12) * 90, size = 8 + random(i, 16) * 10, angle = (8 + both(i, 18) * 10) * turn;
            return { ...DROP, color: 'rgb(77 158 242)', x: [x - drift * 0.18, x + drift], y: [-80 - random(i, 13) * h * 0.95, h + 90 + random(i, 14) * 180], alpha: [0.32 + random(i, 15) * 0.42, 0.04], scale: [size, size], angle: [angle, angle] };
        });
        case 'cloud': return many(28, (i) => {
            const c = Math.floor(i / 5), size = 46 + random(i, 26) * 74;
            const x = random(c, 22) * w + both(i, 24) * (90 + c * 8), y = h * (0.1 + random(c, 23) * 0.42) + both(i, 25) * (34 + c * 3);
            return { round: size / 2, soft: true, color: 'rgb(209 235 255)', x: [x - 40, x + 90 + random(i, 27) * 80], y: [y, y - 18 - random(i, 28) * 36], alpha: [0.86, 0] };
        });
        case 'butterflies': return many(28, (i) => {
            const x = random(i, 31) * w, y = h * (0.32 + random(i, 32) * 0.58), size = 14 + random(i, 35) * 14;
            return { ...(i % 2 ? PLANE : LEAF), color: ['#ff2d55', '#af52de', '#ff9500', '#00c7be'][i % 4], x: [x, x + both(i, 33) * 190], y: [y, y - 120 - random(i, 34) * 260], alpha: [0.86, 0], scale: [size, size], angle: [both(i, 37) * 80 * turn, (i * 28 + both(i, 36) * 90) * turn] };
        });
        case 'cannon': return many(34, (i) => {
            const a = (i * Math.PI) / 17;
            return { round: [9, 13, 7, 11, 15, 8][i % 6] / 2, color: ['#ff9500', '#ffcc00', '#ff3b30', '#ff2d55'][i % 4], x: [from.x + Math.cos(a) * 28, from.x + Math.cos(a) * Math.min(w, 760) * 0.42], y: [from.y + Math.sin(a) * 22, from.y + Math.sin(a) * Math.min(h, 520) * 0.42], alpha: [0.92, 0] };
        });
        case 'sparkles': return many(34, (i) => {
            const size = 12 + random(i, 53) * 18, x = random(i, 51) * w, y = h * (0.1 + random(i, 52) * 0.78);
            return { ...(i % 3 ? STAR : SPARK), color: ['#ffcc00', '#32ade6', '#af52de', '#ffffff'][i % 4], x: [x, x], y: [y, y], alpha: [0.9, 0], scale: [size * (0.35 + random(i, 55) * 0.35), size * (1.4 + random(i, 54) * 0.9)], angle: [0, 0] };
        });
    }
    return [];
}

export function createEffects(canvas) {
    const pen = canvas.getContext('2d');
    let showing = [];
    let frame = 0;

    function draw(now) {
        const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, canvas.width, canvas.height);
        showing = showing.filter((show) => now - show.start < show.lasts);
        for (const show of showing) {
            const p = (now - show.start) / show.lasts;
            const t = show.still ? 0 : ease(p);
            for (const piece of show.pieces) {
                pen.globalAlpha = show.still ? Math.sin(p * Math.PI) * piece.alpha[0] : mix(...piece.alpha, t);
                pen.fillStyle = piece.color;
                pen.setTransform(dpr, 0, 0, dpr, mix(...piece.x, t) * dpr, mix(...piece.y, t) * dpr);
                if (piece.round) {
                    pen.shadowColor = piece.soft ? 'rgb(51 97 143 / .14)' : 'transparent';
                    pen.shadowBlur = piece.soft ? 12 * dpr : 0;
                    pen.beginPath();
                    pen.arc(0, 0, piece.round, 0, 7);
                    pen.fill();
                } else {
                    pen.shadowColor = 'transparent';
                    pen.rotate(mix(...piece.angle, t));
                    const scale = mix(...piece.scale, t) / piece.size;
                    pen.scale(scale, scale);
                    pen.fill(piece.path);
                }
            }
        }
        frame = showing.length ? requestAnimationFrame(draw) : 0;
        canvas.hidden = !frame;
    }

    return (kind, from) => {
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (showing.length >= 6) showing.shift();
        showing.push({ pieces: pieces(still && kind === 'rain' ? 'sparkles' : kind, innerWidth, innerHeight, from, Math.random() * 10000), start: performance.now(), lasts: kind === 'rain' ? 2000 : 1700, still });
        canvas.hidden = false;
        frame ||= requestAnimationFrame(draw);
    };
}
