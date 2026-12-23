// Bubbly, drawn and moved by the same numbers as the Mac app.
// The drawing follows Sources/HabibiFloat/BubbleView.swift, the wandering FloatingBubbleController.swift
// and the sounds BubbleSoundPlayer.swift. One unit is one point on the Mac.

export const THEMES = ['ocean', 'strawberry', 'mint', 'sunset', 'lavender'];

export const MOODS = {
    happy: { breath: [2, 0.025], bob: [2.4, 4], saturation: 1, eyes: [0, -8], smile: [0, 19, 30, 18], eye: (t) => (t % 4.7 > 4.48 ? 3 : 19) },
    sleepy: { breath: [1.1, 0.018], bob: [1, 2], saturation: 0.7, eyes: [0, -3], smile: [0, 18, 22, 9], eye: () => 4 },
    shy: { breath: [1.7, 0.014], bob: [1.5, 2.5], saturation: 0.88, eyes: [-2, -6], smile: [-4, 18, 18, 12], eye: (t) => (t % 5.5 > 5.2 ? 3 : 15) },
    focus: { breath: [0.9, 0.008], bob: [0.7, 1], saturation: 0.82, eyes: [0, -9], smile: [0, 18, 18, 7], eye: () => 12 }
};

/** Where a cat's or a dog's eyelids are, for a blink. */
const LIDS = {
    cat: { color: '#fac780', size: [27, 8], gap: 28, y: -10 },
    dog: { color: '#c76e36', size: [25, 8], gap: 25, y: -14 }
};

let drawn = 0;

/** The picture. `theme` colours come from styles.css, so a drawing changes colour with its data-theme. */
export function picture({ character = 'bubbly', mood = 'happy', theme } = {}) {
    if (character !== 'bubbly') {
        const { color, size: [w, h], gap, y } = LIDS[character];
        return `<svg viewBox="-66 -66 132 132" aria-hidden="true"><g class="body"><image href="assets/baby-${character}.webp" x="-66" y="-66" width="132" height="132"/></g>
            <g class="lids" visibility="hidden" fill="${color}"><rect x="${-gap / 2 - w}" y="${y - h / 2}" width="${w}" height="${h}" rx="4"/><rect x="${gap / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="4"/></g></svg>`;
    }
    const id = `skin-${++drawn}`;
    const { smile: [sx, sy, sw, sh], eyes: [ex, ey], saturation, eye } = MOODS[mood];
    const high = eye(0);
    const left = sx - sw / 2, top = sy - sh / 2;
    const one = (x) => `<rect class="eye" x="${x - 7}" y="${-high / 2}" width="14" height="${high}" rx="${Math.min(high / 2, 7)}"/><circle class="shine" cx="${x - 2}" cy="${-high / 2 + 5}" r="2" fill="#fff" fill-opacity="${high > 8 ? 0.88 : 0}"/>`;
    return `<svg viewBox="-68 -68 136 136" ${theme ? `data-theme="${theme}"` : ''} style="filter:saturate(${saturation})" aria-hidden="true">
        <defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="-66" cy="-66" r="96" fr="8"><stop offset="0" stop-color="var(--skin-1)"/><stop offset=".5" stop-color="var(--skin-2)"/><stop offset="1" stop-color="var(--skin-3)"/></radialGradient></defs>
        <g class="body"><circle r="66" fill="url(#${id})"/><circle r="66" fill="none" stroke="#fff" stroke-opacity=".56" stroke-width="4"/></g>
        <circle cx="-31" cy="-35" r="15" fill="#fff" fill-opacity=".42"/>
        <g class="eyes" transform="translate(${ex} ${ey})" fill="#0f2138">${one(-21)}${one(21)}</g>
        <g fill="#ff70a3" fill-opacity=".34"><circle cx="-28" cy="18" r="6"/><circle cx="28" cy="18" r="6"/></g>
        <path d="M${left + 2} ${top + 3}Q${sx} ${top + sh - 1} ${left + sw - 2} ${top + 3}" fill="none" stroke="#142b47" stroke-opacity=".88" stroke-width="4" stroke-linecap="round"/></svg>`;
}

/** Breathing, blinking and the squash of a click. `squash` is 0 at rest and 1 at its widest. */
export function pose(node, { mood, paused, time, squash = 0 }) {
    const { breath: [rate, amount], eye } = MOODS[mood];
    const breath = paused ? 1 : 1 + Math.sin(time * rate) * amount;
    const high = paused ? 14 : eye(time);
    node.body?.setAttribute('transform', `scale(${(breath * (1 + 0.08 * squash)).toFixed(4)} ${((2 - breath) * (1 - 0.06 * squash)).toFixed(4)})`);
    if (node.high === high) return;
    node.high = high;
    node.lids?.setAttribute('visibility', high <= 4 ? 'visible' : 'hidden');
    node.eyes.forEach((e) => { e.setAttribute('y', -high / 2); e.setAttribute('height', high); e.setAttribute('rx', Math.min(high / 2, 7)); });
    node.shines.forEach((s) => { s.setAttribute('cy', -high / 2 + 5); s.setAttribute('fill-opacity', high > 8 ? 0.88 : 0); });
}

export const bob = (mood, time) => Math.sin(time * MOODS[mood].bob[0]) * MOODS[mood].bob[1];

export const partsOf = (svg) => ({ body: svg.querySelector('.body'), lids: svg.querySelector('.lids'), eyes: [...svg.querySelectorAll('.eye')], shines: [...svg.querySelectorAll('.shine')], high: 0 });

// ---------------------------------------------------------------- Wandering

const between = (a, b) => a + Math.random() * (b - a);
const clamp = (n, a, b) => Math.min(Math.max(n, a), Math.max(a, b));

/**
 * One slow, curved trip to somewhere nearby, at 48 points a second. The app avoids the top of the screen, where
 * other apps keep their controls. This page knows where its words are, so Bubbly also looks for a free spot.
 * `cost` says how much a spot would cover.
 */
export function trip(from, room, cost, speed = 48) {
    const w = room.right - room.left, h = room.bottom - room.top;
    const far = Math.min(Math.max(w, h) * 0.42, 420);
    const near = Math.min(Math.max(Math.min(w, h) * 0.2, 120), 220, far * 0.6);
    let best = null;
    for (let i = 0; i < 24; i++) {
        const angle = between(0, Math.PI * 2), reach = between(near, far);
        const to = { x: clamp(from.x + Math.cos(angle) * reach, room.left, room.right), y: clamp(from.y + Math.sin(angle) * reach, room.top, room.bottom) };
        const price = cost(to) + (Math.hypot(to.x - from.x, to.y - from.y) < near * 0.5 ? 0.6 : 0) + Math.random() * 0.02;
        if (!best || price < best.price) best = { to, price };
    }
    const { to } = best;
    const dx = to.x - from.x, dy = to.y - from.y;
    const long = Math.max(Math.hypot(dx, dy), 1);
    const bend = between(-0.42, 0.42) * clamp(long * 0.45, 60, 180);
    const inside = (x, y) => ({ x: clamp(x, room.left, room.right), y: clamp(y, room.top, room.bottom) });
    const a = inside(from.x + dx * 0.34 - (dy / long) * bend, from.y + dy * 0.34 + (dx / long) * bend);
    const b = inside(from.x + dx * 0.72 + (dy / long) * bend * 0.7, from.y + dy * 0.72 - (dx / long) * bend * 0.7);
    return { from: { ...from }, a, b, to, time: 0, lasts: clamp(long / speed, 3.2, 7.2) };
}

export function along({ from, a, b, to, time, lasts }) {
    const p = Math.min(time / lasts, 1), t = p * p * (3 - 2 * p), i = 1 - t;
    const at = (k) => i * i * i * from[k] + 3 * i * i * t * a[k] + 3 * i * t * t * b[k] + t * t * t * to[k];
    return { x: at('x'), y: at('y') };
}

// ---------------------------------------------------------------- Sounds

/** Each sound is a few falling or rising drops: when it starts, how long it lasts, from and to which pitch, how loud. */
export const SOUNDS = {
    'Water Drop': [0.34, [0, 0.13, 610, 980, 0.74], [0.08, 0.16, 420, 760, 0.42], [0.19, 0.12, 760, 1180, 0.28]],
    'Soft Bloop': [0.28, [0, 0.2, 280, 430, 0.7], [0.14, 0.15, 330, 520, 0.32]],
    'Jelly Pop': [0.36, [0, 0.09, 340, 220, 0.9], [0.05, 0.13, 720, 980, 0.4]],
    Budak: [0.38, [0, 0.07, 190, 140, 1], [0.045, 0.1, 520, 360, 0.54], [0.12, 0.1, 760, 900, 0.26]],
    'Bubble Chime': [0.3, [0, 0.17, 820, 1220, 0.56], [0.11, 0.2, 1040, 1460, 0.34]],
    'No Sound': null
};

let audio;
const made = new Map();
export function play(name) {
    if (!SOUNDS[name]) return;
    const [volume, ...drops] = SOUNDS[name];
    audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    audio.resume?.();
    if (!made.has(name)) {
        const rate = audio.sampleRate;
        const buffer = audio.createBuffer(1, Math.round(rate * 0.42), rate);
        const data = buffer.getChannelData(0);
        for (let n = 0; n < data.length; n++) {
            const t = n / rate;
            let value = 0;
            for (const [start, lasts, low, high, gain] of drops) {
                if (t < start || t > start + lasts) continue;
                const p = (t - start) / lasts;
                value += Math.sin(2 * Math.PI * (low + (high - low) * p) * (t - start) + Math.sin(18 * Math.PI * p) * 0.025) * Math.sin(p * Math.PI) * Math.exp(-p * 2.35) * gain;
            }
            data[n] = Math.tanh(value) * 0.64;
        }
        made.set(name, buffer);
    }
    const source = audio.createBufferSource();
    const quiet = audio.createGain();
    source.buffer = made.get(name);
    quiet.gain.value = volume;
    source.connect(quiet).connect(audio.destination);
    source.start();
}
