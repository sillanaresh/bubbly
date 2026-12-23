import { along, bob, partsOf, picture, play, pose, trip, MOODS, SOUNDS, THEMES } from './bubbly.js';
import { createEffects } from './effects.js';

const $ = (selector) => document.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

const MODES = {
    Carefree: { says: 'Only Bubbly. There are no buttons.', actions: [] },
    Chatty: { says: 'One button beside Bubbly opens a small chat.', actions: ['chat'] },
    Playtime: { says: 'Five buttons send rain, clouds, butterflies, a cannon burst or sparkles across the screen.', actions: ['rain', 'cloud', 'butterflies', 'cannon', 'sparkles'] },
    'Bubbly Max': { says: 'The chat and every effect.', actions: ['chat', 'rain', 'cloud', 'butterflies', 'cannon', 'sparkles'] }
};

/** Where each button sits around Bubbly, and around the taller cat and dog. */
const SPOTS = {
    chat: [[45, -47], [0, -54]], rain: [[-45, -47], [-58, -20]], cloud: [[-61, 0], [-58, 24]],
    butterflies: [[-42, 49], [-30, 56]], cannon: [[42, 49], [30, 56]], sparkles: [[61, 0], [58, 24]]
};
const ICONS = {
    chat: ['Chat', '#3d80c7', '<path d="M4 4.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9L6 22v-4.5H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>'],
    rain: ['Rain', '#4285e0', '<path d="M7 15a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 7.2 4 4 0 0 1 17.5 15Z"/><path d="m8 17.5-1.5 4M12.5 17.5 11 21.5m6-4-1.5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
    cloud: ['Clouds', '#7894ad', '<path d="M7 19a5 5 0 0 1-.7-9.95A6.5 6.5 0 0 1 18.8 10.3 4.4 4.4 0 0 1 18 19Z"/>'],
    butterflies: ['Butterflies', '#e06bb8', '<path d="M20.5 3.5C9 2 3.5 8 4.6 16.2c3.4 4.2 11.4 4 14.4-1.4 1.8-3.4 2.3-7 1.5-11.3Z"/><path d="M3.5 21c1.5-4 4-7 7.5-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'],
    cannon: ['Cannon', '#e37347', '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.6"/>'],
    sparkles: ['Sparkles', '#b87aeb', '<path d="M10 4c1 5 2.6 6.6 7.6 7.6-5 1-6.6 2.6-7.6 7.6-1-5-2.6-6.6-7.6-7.6C7.4 10.6 9 9 10 4ZM18.5 2.5c.5 2.3 1.2 3 3.5 3.5-2.3.5-3 1.2-3.5 3.5-.5-2.3-1.2-3-3.5-3.5 2.3-.5 3-1.2 3.5-3.5Z"/>']
};

const state = { theme: 'ocean', mood: 'happy', character: 'bubbly', mode: 'Chatty', sound: 'Water Drop', paused: false, hidden: false, chatting: false };

// ---------------------------------------------------------------- Bubbly on the page

const bubbly = $('#bubbly');
const body = $('#body');
const badges = $('#badges');
let parts = partsOf(body.querySelector('svg'));
let scale = 1;
let at = { x: 0, y: 0 };
let going = null;
let restUntil = 0;
let clock = 0;
let squash = { x: 0, v: 0, until: 0 };
let drag = null;

const half = () => 72 * scale;

function room() {
    const side = innerWidth < 700 ? 6 : 28;
    return { left: half() + side, right: innerWidth - half() - side, top: half() + side, bottom: innerHeight - half() - side };
}

/** What a spot would cover: 0 is free, 1 is all words. The title is worth less, because its letters step aside. */
function costs() {
    const seen = [];
    for (const node of document.querySelectorAll('main :is(h1, h2, p, .button, .card, figure, li)')) {
        const r = node.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight && r.width) seen.push([r, node.tagName === 'H1' ? 0.3 : 1]);
    }
    const reach = 62 * scale;
    return ({ x, y }) => {
        let covered = 0;
        for (const [r, worth] of seen) {
            const w = Math.min(r.right, x + reach) - Math.max(r.left, x - reach);
            const h = Math.min(r.bottom, y + reach) - Math.max(r.top, y - reach);
            if (w > 0 && h > 0) covered += w * h * worth;
        }
        return covered / (4 * reach * reach);
    };
}

const still = () => state.paused || state.hidden || state.chatting || calm.matches || drag;

function wander() {
    going = trip(at, room(), costs(), innerWidth < 700 ? 40 : 48);
}

function keepInside() {
    const { left, right, top, bottom } = room();
    at = { x: Math.min(Math.max(at.x, left), right), y: Math.min(Math.max(at.y, top), bottom) };
}

function place(lift = 0) {
    bubbly.style.transform = `translate3d(${(at.x - 72).toFixed(2)}px, ${(at.y - 72 + lift * scale).toFixed(2)}px, 0) scale(${scale})`;
}

let last = 0;
function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (state.hidden) return;
    if (!state.paused && !calm.matches) clock += dt;
    // A click squashes Bubbly on a spring, as on the Mac.
    const aim = now < squash.until ? 1 : 0;
    squash.v += (685 * (aim - squash.x) - 26 * squash.v) * dt;
    squash.x += squash.v * dt;
    if (!still()) {
        if (going) {
            going.time += dt;
            at = along(going);
            if (going.time >= going.lasts) { going = null; restUntil = now + 4000 + Math.random() * 3500; }
        } else if (now > restUntil) wander();
    }
    place(bob(state.mood, clock));
    pose(parts, { mood: state.mood, paused: state.paused, time: clock, squash: squash.x });
    letters(dt);
}

function react() {
    if (!state.paused) squash.until = performance.now() + 180;
    play(state.sound);
}

/** Bubbly as it is now. Its colour comes from the page. */
const look = () => picture({ character: state.character, mood: state.mood });

function redraw() {
    body.innerHTML = look();
    parts = partsOf(body.querySelector('svg'));
    const pet = state.character === 'bubbly' ? 0 : 1;
    badges.replaceChildren(...MODES[state.mode].actions.map((action, i) => {
        const [name, color, icon] = ICONS[action];
        const button = Object.assign(document.createElement('button'), { type: 'button', className: 'badge', innerHTML: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>` });
        button.dataset.action = action;
        button.setAttribute('aria-label', name);
        button.style.cssText = `left:${72 + SPOTS[action][pet][0]}px;top:${72 + SPOTS[action][pet][1]}px;color:${color};animation-delay:${i * 40}ms`;
        return button;
    }));
    if (state.chatting && !MODES[state.mode].actions.includes('chat')) chat(false);
}

// Bubbly starts in its seat over the title, where the page has already drawn it. From here on it floats over everything.
function takeOff() {
    const seat = bubbly.getBoundingClientRect();
    scale = innerWidth < 700 ? 0.78 : 1;
    at = { x: seat.left + seat.width / 2, y: seat.top + seat.height / 2 };
    document.body.append(bubbly);
    bubbly.classList.add('is-free');
    restUntil = performance.now() + 2600;
    place();
    requestAnimationFrame((now) => { last = now; step(now); });
}

body.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    drag = { id: event.pointerId, x: event.clientX - at.x, y: event.clientY - at.y, from: [event.clientX, event.clientY], moved: false };
    drag.press = setTimeout(() => { if (drag && !drag.moved) { drag.menu = true; menu(true, event.clientX, event.clientY); } }, 600);
    body.setPointerCapture(event.pointerId);
});
body.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.from[0], event.clientY - drag.from[1]) < 6) return;
    drag.moved = true;
    clearTimeout(drag.press);
    going = null;
    at = { x: event.clientX - drag.x, y: event.clientY - drag.y };
    keepInside();
    if (state.chatting) seatChat();
});
let ignoreClick = false;
const drop = (event) => {
    if (event.pointerId !== drag?.id) return;
    clearTimeout(drag.press);
    ignoreClick = drag.moved || Boolean(drag.menu);
    if (drag.moved) restUntil = performance.now() + 5000;
    drag = null;
    setTimeout(() => { ignoreClick = false; }, 50);
};
body.addEventListener('pointerup', drop);
body.addEventListener('pointercancel', drop);
body.addEventListener('click', () => { if (!ignoreClick) react(); });

const effect = createEffects($('#effects'));
badges.addEventListener('click', (event) => {
    const action = event.target.closest('.badge')?.dataset.action;
    if (!action) return;
    react();
    if (action === 'chat') chat(!state.chatting);
    else effect(action, at);
});

// ---------------------------------------------------------------- The title's letters step aside

const marks = [...document.querySelectorAll('h1 b')].map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0 }));
function measure() {
    for (const mark of marks) {
        const was = mark.node.style.transform;
        mark.node.style.transform = '';
        const r = mark.node.getBoundingClientRect();
        Object.assign(mark, { cx: r.left + scrollX + r.width / 2, cy: r.top + scrollY + r.height * 0.52, r: r.width * 0.42 });
        mark.node.style.transform = was;
    }
}
function letters(dt) {
    if (calm.matches || scrollY > innerHeight) return;
    for (const mark of marks) {
        const dx = mark.cx - at.x, dy = mark.cy - scrollY - at.y;
        const far = Math.hypot(dx, dy) || 1, near = 66 * scale + mark.r;
        const push = Math.max(near - far, 0) * 0.55;
        mark.vx += ((dx / far) * push - mark.x) * 120 * dt - mark.vx * 13 * dt;
        mark.vy += ((dy / far) * push - mark.y) * 120 * dt - mark.vy * 13 * dt;
        mark.x += mark.vx * dt * 6;
        mark.y += mark.vy * dt * 6;
        const rests = Math.abs(mark.x) + Math.abs(mark.y) < 0.05;
        if (rests && !mark.moved) continue;
        mark.moved = !rests;
        mark.node.style.transform = rests ? '' : `translate(${mark.x.toFixed(2)}px, ${mark.y.toFixed(2)}px) rotate(${(mark.x * 0.25).toFixed(2)}deg)`;
    }
}

// ---------------------------------------------------------------- The small chat

const ANSWERS = {
    'Who are you?': 'I’m Bubbly, a small companion for your Mac. I float, blink and bounce, and I answer quick questions.',
    'What do you do all day?': 'I drift around slowly. I stay away from the top of the screen, where most apps keep their controls. When you open the chat, I hold still.',
    'Where do my messages go?': 'On your Mac, a message goes to a small server, which passes it to a language model and sends the answer back. Where I sit, my colour and my mood stay on your Mac.',
    'Are you free?': 'Yes. You can send me up to 50 messages a day.'
};
const panel = $('#chat');
const log = $('#log');
const asks = $('#asks');

const line = (who, words) => { const p = Object.assign(document.createElement('p'), { className: who, textContent: words }); log.append(p); log.scrollTop = log.scrollHeight; return p; };

function seatChat() {
    if (innerWidth < 700) { panel.style.left = panel.style.top = ''; return; }
    const w = panel.offsetWidth, h = panel.offsetHeight, gap = 84 * scale;
    const left = at.x + gap + w < innerWidth - 12 ? at.x + gap : at.x - gap - w;
    panel.style.left = `${Math.max(left, 12)}px`;
    panel.style.top = `${Math.min(Math.max(at.y - h * 0.4, 12), innerHeight - h - 12)}px`;
}

function chat(on) {
    state.chatting = on;
    panel.hidden = !on;
    badges.querySelector('[data-action="chat"]')?.setAttribute('aria-expanded', String(on));
    if (!on) { restUntil = performance.now() + 1500; return; }
    going = null;
    if (!log.childElementCount) line('from-bubbly', 'Hello. On your Mac you can ask me anything. This is only my website, so I brought four answers.');
    $('#chat .face').innerHTML = look();
    if (innerWidth < 700) {
        // The chat opens along the bottom of a phone, so Bubbly sits above it.
        const free = innerHeight - panel.offsetHeight - 12 - half();
        if (at.y > free) { going = null; at.y = Math.max(free, half()); }
    }
    seatChat();
}

asks.append(...Object.keys(ANSWERS).map((words) => Object.assign(document.createElement('button'), { type: 'button', textContent: words })));
asks.addEventListener('click', async (event) => {
    const question = event.target.closest('button');
    if (!question || panel.classList.contains('is-typing')) return;
    line('from-you', question.textContent);
    question.disabled = true;
    panel.classList.add('is-typing');
    const typing = line('from-bubbly is-typing', 'Bubbly is typing');
    await new Promise((go) => setTimeout(go, 700));
    typing.remove();
    line('from-bubbly', ANSWERS[question.textContent]);
    question.remove();
    panel.classList.remove('is-typing');
    if (!asks.childElementCount) asks.replaceChildren(Object.assign(document.createElement('a'), { className: 'button', href: 'download/', textContent: 'Ask me the rest on your Mac' }));
});
$('#chat .close').addEventListener('click', () => { chat(false); badges.querySelector('[data-action="chat"]')?.focus({ preventScroll: true }); });

// ---------------------------------------------------------------- The right-click menu, and hiding

const list = $('#menu');
function menu(on, x = 0, y = 0) {
    list.hidden = !on;
    if (!on) return;
    list.querySelector('[data-do="pause"]').textContent = state.paused ? 'Resume' : 'Pause';
    list.style.left = `${Math.min(x, innerWidth - list.offsetWidth - 8)}px`;
    list.style.top = `${Math.min(y, innerHeight - list.offsetHeight - 8)}px`;
    list.querySelector('button').focus({ preventScroll: true });
}
bubbly.addEventListener('contextmenu', (event) => { event.preventDefault(); if (list.hidden) menu(true, event.clientX, event.clientY); });
addEventListener('pointerdown', (event) => { if (!list.hidden && !list.contains(event.target) && !bubbly.contains(event.target)) menu(false); });
list.addEventListener('click', (event) => {
    const what = event.target.closest('button')?.dataset.do;
    if (!what) return;
    menu(false);
    if (what === 'pause') set('paused', !state.paused);
    if (what === 'hide') set('hidden', !state.hidden);
    if (what === 'reset') { going = null; at = { x: room().right, y: room().bottom }; restUntil = performance.now() + 5000; }
});
list.addEventListener('keydown', (event) => {
    const items = [...list.querySelectorAll('button')];
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) { event.preventDefault(); items[(items.indexOf(document.activeElement) + move + items.length) % items.length].focus(); }
});
addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!list.hidden) { menu(false); body.focus({ preventScroll: true }); } else if (state.chatting) chat(false);
});

// ---------------------------------------------------------------- Settings

const words = (key) => ({ bubbly: 'Bubbly', cat: 'Cat', dog: 'Dog' })[key] ?? key[0].toUpperCase() + key.slice(1);
const OPTIONS = {
    mode: Object.keys(MODES).map((key) => [key, key]),
    theme: THEMES.map((key) => [key, picture({ theme: key })]),
    mood: Object.keys(MOODS).map((key) => [key, picture({ mood: key })]),
    character: ['bubbly', 'cat', 'dog'].map((key) => [key, picture({ character: key })]),
    sound: Object.keys(SOUNDS).map((key) => [key, key])
};

function set(key, value) {
    state[key] = value;
    if (key === 'theme') {
        root.dataset.theme = value;
        $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
    }
    if (key === 'hidden') { bubbly.hidden = value; if (value) chat(false); else { keepInside(); restUntil = performance.now() + 2000; } }
    if (key === 'paused') { going = null; restUntil = performance.now() + 1200; }
    if (['mode', 'mood', 'character'].includes(key)) redraw();
    if (state.hidden && ['mode', 'mood', 'character', 'theme'].includes(key)) set('hidden', false);
    if (!['hidden', 'paused'].includes(key)) react();
    // Show at once what Playtime means.
    if (key === 'mode' && MODES[value].actions.length > 1) effect('sparkles', at);
    says();
}

function says() {
    for (const row of document.querySelectorAll('.row[data-key]')) {
        const { key } = row.dataset;
        const now = row.querySelector('.now');
        if (now) now.textContent = key === 'mode' ? MODES[state.mode].says : words(state[key]);
    }
    const pause = $('#pause'), hide = $('#hide');
    pause.textContent = state.paused ? 'Resume' : 'Pause';
    hide.textContent = state.hidden ? 'Bring Bubbly back' : 'Hide';
}

for (const [key, options] of Object.entries(OPTIONS)) {
    const row = document.querySelector(`.row[data-key="${key}"] .options`);
    row.innerHTML = options.map(([value, inside]) => `<label class="${inside.startsWith('<') ? 'is-face' : 'is-word'}" ${inside.startsWith('<') ? `title="${words(value)}"` : ''}><input type="radio" name="${key}" value="${value}" ${state[key] === value ? 'checked' : ''} ${inside.startsWith('<') ? `aria-label="${words(value)}"` : ''}>${inside}</label>`).join('');
    row.addEventListener('change', (event) => set(key, event.target.value));
}
$('#pause').addEventListener('click', () => set('paused', !state.paused));
$('#hide').addEventListener('click', () => set('hidden', !state.hidden));

// ---------------------------------------------------------------- Loose bubbles behind the words

const air = $('#air');
addEventListener('click', (event) => {
    if (event.target.closest('a, button, label, #chat, #bubbly, video')) return;
    for (const loose of air.children) {
        const r = loose.getBoundingClientRect();
        if (Math.hypot(event.clientX - r.left - r.width / 2, event.clientY - r.top - r.height / 2) > r.width / 2 + 8 || loose.classList.contains('is-popped')) continue;
        loose.classList.add('is-popped');
        play(state.sound === 'No Sound' ? 'No Sound' : 'Jelly Pop');
        setTimeout(() => loose.classList.remove('is-popped'), 6000);
        break;
    }
});

// ---------------------------------------------------------------- The recording loads only when it is near

const film = $('#film');
new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !film.src) film.src = film.dataset.src;
    if (calm.matches) { film.controls = true; return; }
    if (entry.isIntersecting) film.play().catch(() => { film.controls = true; }); else film.pause();
}, { rootMargin: '200px' }).observe(film);

// ---------------------------------------------------------------- Scrolling and resizing

let settling = 0;
addEventListener('scroll', () => {
    clearTimeout(settling);
    // When the page stops, Bubbly leaves whatever it now covers.
    settling = setTimeout(() => { if (!still() && costs()(going?.to ?? at) > 0.12) wander(); }, 260);
}, { passive: true });
addEventListener('resize', () => {
    const before = scale;
    scale = innerWidth < 700 ? 0.78 : 1;
    if (before !== scale) going = null;
    if (going) going = null;
    keepInside();
    measure();
    if (state.chatting) seatChat();
});

redraw();
says();
document.fonts.ready.then(measure);
measure();
takeOff();
