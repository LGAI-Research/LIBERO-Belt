import {SETTINGS, MODELS, REAL} from './data.js';

const $ = id => document.getElementById(id);
const pi = s => s.replace('π0.5', 'π<sub>0.5</sub>').replace('πΔ', 'π<sub>Δ</sub>');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, html = '') => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; return n; };

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('bibtex').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('bibtex')); $('copy').textContent = 'Selected'; }
};

// Opening: the letters of the title ride in one by one and line up, then the belt stops and a gripper lifts them.
function lift(sign, name) {
  const word = name.lastElementChild.getBoundingClientRect(), box = sign.getBoundingClientRect();
  const size = parseFloat(getComputedStyle(name).fontSize), up = `translateY(${-3.6 * size}px)`, open = size * .14;
  const down = new DOMMatrix(getComputedStyle(name).transform).f; // how far the word sits below its final place
  const arm = el('span', 'arm', '<i class="link"></i><i class="hand"></i><i class="rail"></i><i class="finger l"></i><i class="finger r"></i>');
  arm.setAttribute('aria-hidden', 'true');
  Object.assign(arm.style, {left: word.left - box.left + 'px', width: word.width + 'px'});
  sign.append(arm);
  sign.style.overflow = 'visible';
  const run = (node, frames) => node.animate(frames, {duration: 2300, fill: 'both'});
  const at = (offset, y, easing = 'linear') => ({offset, transform: y, easing});
  const low = `translateY(${down}px)`, ease = 'cubic-bezier(.4,0,.2,1)';
  const finger = side => {
    const out = `translateX(${side * open}px)`;
    return [at(0, out), at(.34, out, ease), at(.42, 'none'), at(.70, 'none', ease), at(.77, out), at(1, out)];
  };
  const all = [
    run(arm, [at(0, up, 'cubic-bezier(.2,.7,.3,1)'), at(.32, low), at(.46, low, ease), at(.64, 'none'), at(.78, 'none', 'cubic-bezier(.6,0,.8,.4)'), at(1, up)]),
    run(arm.querySelector('.l'), finger(-1)), run(arm.querySelector('.r'), finger(1)),
    run(name, [at(0, low), at(.46, low, ease), at(.64, 'none'), at(1, 'none')])
  ];
  return Promise.all(all.map(a => a.finished)).then(() => { arm.remove(); sign.style.overflow = ''; all.forEach(a => a.cancel()); });
}
async function opening() {
  const root = document.documentElement, sign = document.querySelector('.sign'), name = sign.querySelector('.name');
  if (!root.classList.contains('opening')) return;
  const text = name.textContent;
  try {
    await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]);
    name.innerHTML = `<span class="vh">${text}</span><span aria-hidden="true">${[...text].map(c => `<b>${c}</b>`).join('')}</span>`;
    const box = sign.getBoundingClientRect();
    const speed = box.width * 0.42, gap = 300, settle = 260; // px per second, ms between letters, ms
    const loop = (el, to, px) => el.animate({transform: ['none', to]}, {duration: px / speed * 1000, iterations: Infinity});
    const belt = [loop(sign.querySelector('.tread'), 'translateX(-51.923%)', box.width * 1.08),
      ...[...sign.querySelectorAll('.roller')].map(r => loop(r, 'rotate(-360deg)', Math.PI * r.offsetWidth))];
    const rides = [...name.querySelectorAll('b')].map((b, i) => {
      const dx = box.right - b.getBoundingClientRect().left + 4, ride = dx / speed * 1000, total = ride + settle;
      return b.animate([
        {transform: `translateX(${dx}px)`},
        {transform: 'none', offset: ride / total, easing: 'ease-out'},
        {transform: 'rotate(-4deg)', offset: (ride + settle * .4) / total, easing: 'ease-in-out'}, // leans as it stops
        {transform: 'none'}
      ], {duration: total, delay: i * gap, fill: 'both'});
    });
    name.classList.add('go');
    await Promise.all(rides.map(a => a.finished));
    const t0 = performance.now();
    (function slow(now) {
      const f = Math.min(1, Math.max(0, (now - t0) / 900));
      belt.forEach(a => { a.playbackRate = (1 - f) ** 2; });
      if (f < 1) requestAnimationFrame(slow); else belt.forEach(a => a.pause());
    })(t0);
    await lift(sign, name);
  } finally {
    name.textContent = text;
    root.classList.remove('opening');
  }
}
opening();

// Videos play only while they are on screen.
// A cropped panel is judged by its tile, because most of its video lies outside the crop.
const seen = new IntersectionObserver(list => {
  for (const {target, isIntersecting} of list) {
    const video = target.matches('video') ? target : target.querySelector('video');
    video.dataset.seen = isIntersecting && !still.matches ? '1' : '';
    if (video.dataset.seen) video.play().catch(() => {});
    else video.pause();
  }
}, {threshold: 0.35});
function watch(video) {
  const crop = video.closest('.crop');
  if (still.matches && !crop) video.controls = true;
  seen.observe(crop || video);
}
document.querySelectorAll('video[data-auto]').forEach(watch);

// Panels of the opening wall: hold the last frame for a moment, then start over.
document.querySelectorAll('video[data-end]').forEach(video => {
  let wait;
  video.ontimeupdate = () => {
    if (wait || video.currentTime < video.dataset.end) return;
    video.pause();
    wait = setTimeout(() => {
      wait = 0;
      video.currentTime = 0;
      if (video.dataset.seen) video.play().catch(() => {});
    }, 800);
  };
});

const PLAYERS = {
  bench: [
    ['sim-families', 'Pick and Place', 'In Pick, the objects ride the belt and the basket stands still. In Place, the basket rides the belt and the policy must time the release.'],
    ['sim-speeds', 'Belt speed', 'The same Pick task at three of the five trained speeds. Speeds below 0.05 and above 0.25 m/s are used only for evaluation.'],
    ['sim-layouts', 'Layouts', 'Six layouts, and a start position on the belt that changes every episode.'],
    ['sim-objects', 'Objects', 'Six commanded objects in each family.'],
    ['seq-2', 'Repetition', 'The scene holds N copies of the object and N baskets. The instruction does not say how many, so the policy has to see what is left.'],
    ['seq-5', 'Five in a row', 'Two continuous rollouts with five objects and five baskets. Scenes in training hold at most three.']
  ],
  pairs: [
    ['pair-pick-trained-both', 'Pick, trained speed: both succeed', 'Pick at 0.25 m/s, the fastest trained speed.'],
    ['pair-pick-trained-ours', 'Pick, trained speed: only πΔ', 'Pick at 0.25 m/s. The two-frame π0.5 misses the object and runs out of time.'],
    ['pair-pick-fast-both', 'Pick, faster belt: both succeed', 'Pick on a belt faster than any in training.'],
    ['pair-pick-fast-ours', 'Pick, faster belt: only πΔ', 'Pick on a belt faster than any in training. The two-frame π0.5 runs out of time.'],
    ['pair-place-slow-both', 'Place, slower belt: both succeed', 'Place into a basket that moves slower than any in training.'],
    ['pair-place-slow-ours', 'Place, slower belt: only πΔ', 'Place into a basket that moves slower than any in training. The two-frame π0.5 misses the basket.']
  ],
  real: [
    ['real-pick-slow', 'Pick, slow', 'πΔ picks the lemon from the slow belt.'],
    ['real-pick-medium', 'Pick, medium', 'πΔ picks the bottle from the medium belt.'],
    ['real-pick-fast', 'Pick, fast', 'πΔ picks the brick from the fast belt.'],
    ['real-place-slow', 'Place, slow', 'πΔ puts the bottle into the bowl on the slow belt.'],
    ['real-place-medium', 'Place, medium', 'πΔ puts the brick into the bowl on the medium belt.'],
    ['real-place-fast', 'Place, fast', 'πΔ puts the lemon into the bowl on the fast belt.'],
    ['rpair-pick-fast', 'Compare: Pick, fast', 'Same task, speed and object. Both policies succeed.'],
    ['rpair-pick-medium', 'Compare: Pick, medium', 'Same task, speed and object. The one-frame π0.5 touches the brick but does not pick it up.'],
    ['rpair-place-fast', 'Compare: Place, fast', 'Same task, speed and object. The one-frame π0.5 misses the bowl. Over all 18 trials on this belt it does better than πΔ, 8 against 5.'],
    ['rpair-place-medium', 'Compare: Place, medium', 'Same task, speed and object. The one-frame π0.5 misses the bowl.']
  ]
};
for (const box of document.querySelectorAll('[data-player]')) {
  const clips = PLAYERS[box.dataset.player];
  const chips = el('div', 'chips'), stage = el('figure', 'stage'), cap = el('p', 'cap');
  chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Clips'); cap.setAttribute('aria-live', 'polite');
  const video = document.createElement('video');
  Object.assign(video, {muted: true, loop: true, playsInline: true, preload: 'none'});
  stage.append(video); box.append(chips, stage, cap);
  const show = (i, play) => {
    const [file, , text] = clips[i];
    video.poster = `assets/clips/${file}.jpg`; video.src = `assets/clips/${file}.mp4`;
    video.setAttribute('aria-label', text); cap.innerHTML = pi(text);
    [...chips.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    if (play && !still.matches) video.play().catch(() => {});
  };
  clips.forEach(([, name], i) => { const b = el('button', '', pi(name)); b.onclick = () => show(i, true); chips.append(b); });
  show(Math.max(0, clips.findIndex(c => c[0] === box.dataset.start))); watch(video);
}

// Shared horizontal bars with a tooltip.
const tip = el('div', 'tip'); tip.hidden = true;
function bars(box, rows, max, label) {
  box.replaceChildren(...rows.map(r => {
    const row = el('div', 'row ' + r.cls, `<div class="name">${pi(r.name)}${r.sub ? `<small>${r.sub}</small>` : ''}</div><div class="track"><div class="bar" style="width:${r.v / max * 100}%"></div><span class="val" style="left:${r.v / max * 100}%">${label(r.v)}</span></div>`);
    row.tabIndex = 0;
    const on = () => {
      tip.innerHTML = r.tip; tip.hidden = false; box.append(tip);
      tip.style.top = row.offsetTop + row.offsetHeight + 2 + 'px';
      tip.style.left = Math.min(row.querySelector('.track').offsetLeft + 12, box.clientWidth - tip.offsetWidth) + 'px';
    };
    row.onmouseenter = row.onfocus = on; row.onmouseleave = row.onblur = () => { tip.hidden = true; };
    return row;
  }));
}
const kind = m => m.model === 'πΔ (ours)' ? 'ours' : m.model === 'π0.5' && m.input === '2 frames' ? 'two' : '';
const main = MODELS.filter(m => m.model !== 'πΔ + RTC');
function setting(s) {
  [...$('settings').children].forEach((b, j) => b.setAttribute('aria-pressed', s === j));
  bars($('chart'), [...main].sort((a, b) => b.sr[s] - a.sr[s]).map(m => ({
    name: m.model, sub: kind(m) === 'ours' ? 'differenced images' : m.input, v: m.sr[s], cls: kind(m),
    tip: `<b>${pi(m.model)}</b>: ${m.sr[s].toFixed(1)}% on ${SETTINGS[s]}<br>Input: ${m.input}<br>Latency ${m.lat} ms, charged ${m.k * 40} ms`
  })), 100, v => v.toFixed(1));
}
SETTINGS.forEach((s, i) => { const b = el('button', '', s); b.onclick = () => setting(i); $('settings').append(b); });
setting(2);
$('table').innerHTML = `<table><thead><tr><th>Model</th><th>Input</th><th>Latency (ms)</th><th>k</th>${SETTINGS.map(s => `<th>${s}</th>`).join('')}</tr></thead><tbody>${MODELS.map(m => `<tr><td>${pi(m.model)}</td><td>${m.input}</td><td>${m.lat}</td><td>${m.k}</td>${m.sr.map(v => `<td>${v.toFixed(1)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const rkind = n => n === 'πΔ (ours)' ? 'ours' : n === 'π0.5, 2 frames' ? 'two' : '';
for (const [task, name] of [['pick', 'Pick'], ['place', 'Place']]) {
  const box = el('div', '', `<h3>${name}: successes out of 54</h3>`), chart = el('div', 'chart');
  chart.style.marginTop = 0; box.append(chart); $('real').append(box);
  bars(chart, [...REAL].sort((a, b) => b[task][3] - a[task][3]).map(m => ({
    name: m.model, v: m[task][3], cls: rkind(m.model),
    tip: `<b>${pi(m.model)}</b>: ${m[task][3]} of 54<br>Slow ${m[task][0]}, medium ${m[task][1]}, fast ${m[task][2]} (of 18 each)`
  })), 54, v => v);
}
$('real-table').innerHTML = `<table><thead><tr><th>Policy</th>${['Pick', 'Place'].map(t => ['slow', 'medium', 'fast', 'all'].map(s => `<th>${t}, ${s}</th>`).join('')).join('')}<th>Pick progress</th><th>Place progress</th></tr></thead><tbody>${REAL.map(m => `<tr><td>${pi(m.model)}</td>${[...m.pick, ...m.place].map(v => `<td>${v}</td>`).join('')}${m.progress.map(v => `<td>${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// How far the belt moves during one inference.
const NS = 'http://www.w3.org/2000/svg';
const byLat = [...main].sort((a, b) => a.lat - b.lat);
$('lat-model').innerHTML = byLat.map((m, i) => `<option value="${i}">${m.model}${kind(m) === 'ours' ? '' : ', ' + m.input}</option>`).join('');
const CM = 62, X0 = 110, Y = 150; // 62 px per cm, so the longest case (10.8 cm) fits
$('belt').innerHTML = `
  <defs><pattern id="tread" width="31" height="44" patternUnits="userSpaceOnUse"><rect width="31" height="44" fill="#0c6b3c"/><rect width="2" height="44" fill="#0a5c33"/></pattern></defs>
  <rect x="0" y="${Y}" width="900" height="44" fill="url(#tread)" id="surface"/><rect x="0" y="${Y - 5}" width="900" height="5" fill="#c9d1cc"/><rect x="0" y="${Y + 44}" width="900" height="5" fill="#c9d1cc"/>
  <g id="ghost"><rect x="-24" y="-48" width="48" height="48" rx="5" fill="none" stroke="#55625b" stroke-width="2" stroke-dasharray="5 4"/><text x="-24" y="-62">image taken</text></g>
  <g id="box"><rect x="-24" y="-48" width="48" height="48" rx="5" fill="#15201b"/></g>
  <g id="dim"><line y1="-92" y2="-92" stroke="#15201b" stroke-width="2"/><path stroke="#15201b" stroke-width="2"/><text class="big" y="-104" text-anchor="middle"></text></g>
  <text id="clock" x="888" y="222" text-anchor="end"></text>`;
const at = (id, x, y) => $(id).setAttribute('transform', `translate(${x} ${y})`);
let raf;
function belt() {
  cancelAnimationFrame(raf);
  const m = byLat[+$('lat-model').value], v = +$('lat-speed').value, ms = m.k * 40, cm = v * ms / 10, T = ms * 8;
  $('lat-speed-out').textContent = v.toFixed(2) + ' m/s';
  $('belt-desc').innerHTML = `${pi(m.model)}${kind(m) === 'ours' ? '' : ' (' + m.input + ')'} takes ${m.lat} ms and is charged ${ms} ms. The object has moved ${cm.toFixed(1)} cm before the new action starts. Success on trained belts: ${((m.sr[0] + m.sr[1]) / 2).toFixed(1)}%.`;
  const draw = f => {
    const x = X0 + cm * f * CM;
    at('ghost', X0, Y - 5); at('box', x, Y - 5); at('dim', 0, Y - 5);
    const [line, ends, text] = $('dim').children;
    line.setAttribute('x1', X0); line.setAttribute('x2', x); ends.setAttribute('d', `M${X0} -98v12M${x} -98v12`);
    text.setAttribute('x', Math.max(X0 + 30, (X0 + x) / 2)); text.textContent = (cm * f).toFixed(1) + ' cm';
    $('tread').setAttribute('patternTransform', `translate(${cm * f * CM} 0)`);
    $('clock').textContent = Math.round(ms * f) + ' ms';
  };
  if (still.matches) return draw(1);
  const t0 = performance.now();
  (function step(now) { const f = Math.min(1, Math.max(0, (now - t0) / T)); draw(f); if (f < 1) raf = requestAnimationFrame(step); })(t0);
}
$('lat-model').value = byLat.findIndex(m => m.model === 'VLANeXt');
$('lat-model').onchange = $('lat-speed').oninput = $('lat-replay').onclick = belt;
belt();
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { belt(); o.disconnect(); } }, {threshold: 0.6}).observe($('belt'));
