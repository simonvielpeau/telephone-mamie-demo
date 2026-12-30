// Her telephone. Everything it shows is drawn from one state, S; nothing happens unless she touches
// a key or the control desk sends something (window.PHONE). No timer invents an event.
"use strict";
(() => {
  const W = window.WORLD;
  const phone = document.getElementById("phone");
  const $ = (s, r = phone) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const node = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  /** Words as she would say them to a machine: no accents, no capitals, no punctuation. */
  const plain = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const svg = (d, full) => `<svg class="i${full ? " full" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    home: svg("M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"),
    phone: svg("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"),
    mic: svg("M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"),
    users: svg("M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M15.5 3.2a3.5 3.5 0 0 1 0 6.6"),
    cal: svg("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"),
    image: svg("M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.4v.2"),
    play: svg("M7 5l12 7-12 7z", 1),
    stop: svg("M7 7h10v10H7z", 1),
    next: svg("M9 6l6 6-6 6"),
    prev: svg("M15 6l-6 6 6 6"),
    bell: svg("M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"),
    spark: svg("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z", 1),
    search: svg("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"),
    hang: svg("M3 13c5-5 13-5 18 0l-2 3-4-1.5V12a10 10 0 0 0-6 0v2.5L5 16z", 1),
    send: svg("M4 12l16-8-6 16-3-7z"),
    music: svg("M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"),
  };

  // --- days and hours, as she reads them -----------------------------------------------------------
  const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const hour = (d) => `${d.getHours()} h${d.getMinutes() ? " " + String(d.getMinutes()).padStart(2, "0") : ""}`;
  const digits = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const morning = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const away = (d) => Math.round((morning(d) - morning(new Date())) / 864e5);
  const date = (d) => `${W.DAYS[d.getDay()]} ${d.getDate()}${d.getDate() === 1 ? "er" : ""} ${MONTHS[d.getMonth()]}`;
  const dayWord = (d) => { const n = away(d); return n === 0 ? "aujourd’hui" : n === 1 ? "demain" : n === -1 ? "hier" : n > 1 && n < 7 ? W.DAYS[d.getDay()] : date(d); };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // --- people ----------------------------------------------------------------------------------------
  const who = (id) => W.byId[id];
  const TINTS = ["#3f6470", "#7b4f66", "#6f6a3a", "#9c6247", "#5f5a7a", "#7a5a40"];
  const tint = (p) => TINTS[[...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];
  const initial = (p) => p.name.trim().charAt(0).toUpperCase();
  const face = (p, cls = "") => (p.photo ? `<img class="face ${cls}" src="img/${p.id}_s.jpg" decoding="async" alt="">` : `<span class="face ${cls}" style="--tint:${tint(p)}">${esc(initial(p))}</span>`);
  const voiceOf = (p) => (p.g === "m" ? "m" : "f");
  /** Who her words name. Her own words first (« ma fille »), then a whole name, then a first name. */
  const spokenNames = [];
  for (const p of W.people) {
    for (const s of p.said ?? []) spokenNames.push([plain(s), p, 3]);
    spokenNames.push([plain(p.name), p, 2]);
    if (!p.fav && p.g !== "s") spokenNames.push([plain(p.name.split(" ")[0]), p, 1]);
  }
  spokenNames.sort((a, b) => b[2] - a[2] || b[0].length - a[0].length);
  function named(t) {
    const found = [];
    let best = 0;
    for (const [words, p, rank] of spokenNames) {
      if (rank < best) break;
      if (new RegExp(`(^| )${words}( |$)`).test(t)) { best = rank; if (!found.includes(p)) found.push(p); }
    }
    return found;
  }

  // --- the state ---------------------------------------------------------------------------------------
  let S;
  function fresh() {
    S = { threads: W.threads(), briefs: {}, diary: W.diary().map((e, i) => ({ id: "e" + i, ...e })), pages: [], music: false, said: "", callSays: null, answer: "auto", voices: "all", seq: 100, thinking: {}, call: null };
  }
  const thread = (id) => (S.threads[id] ??= []);
  const unreadOf = (id) => (S.threads[id] ?? []).filter((m) => m.unread);
  const top = () => S.pages[S.pages.length - 1];
  let tell = () => {}; // the control desk listens here
  const note = (text) => tell(text);

  // --- sound: one loudspeaker, opened by the first touch -------------------------------------------------
  const voice = new Audio();
  const tune = new Audio();
  let ctx = null;
  let open = false;
  let turn = 0;
  let safety = 0;
  const SILENCE = "data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA" + "gICA".repeat(266) + "gA=="; // a tenth of a second of nothing, to open the loudspeaker
  const held = {}; // recordings already fetched, by name: they start at once
  function warmSounds() {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return; // a page opened as a file cannot fetch: it plays them as they come
    const names = new Set();
    const dig = (o) => { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "clip" && typeof v === "string") names.add(v); else dig(v); } };
    dig(W.ready);
    dig(W.answers);
    dig(W.lines);
    const list = [...names, "musique"];
    const next = () => {
      const name = list.shift();
      if (!name) return;
      fetch(`sounds/${name}.mp3`).then((res) => (res.ok ? res.blob() : null)).then((blob) => { if (blob) held[name] = URL.createObjectURL(blob); }).catch(() => {}).then(() => setTimeout(next, 40));
    };
    setTimeout(next, 1200);
  }
  function unlock() {
    if (open) return;
    open = true;
    warmSounds();
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { ctx = null; }
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* older browsers */ }
    for (const a of [voice, tune]) { try { a.src = SILENCE; const p = a.play(); if (p) p.catch(() => {}); } catch { /* no sound here */ } }
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch { /* no voice here */ }
  }
  for (const kind of ["pointerdown", "touchend", "click", "keydown"]) document.addEventListener(kind, (e) => { if (e.isTrusted) { unlock(); if (ctx && ctx.state === "suspended") ctx.resume(); } }, true);
  document.addEventListener("touchstart", () => {}, { passive: true }); // lets :active answer her finger on an iPhone
  try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => {}); } catch { /* no voice here */ }

  function tone(freq, t0, dur, gain = 0.12) {
    if (!ctx || S.voices === "mute") return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + t0;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  const sfx = {
    arrives: () => { tone(660, 0, 0.25); tone(880, 0.14, 0.4); },
    sent: () => { tone(520, 0, 0.12); tone(780, 0.09, 0.22); },
    ends: () => { tone(480, 0, 0.18); tone(360, 0.16, 0.3); },
    rings: () => { for (const t of [0, 0.36]) { tone(784, t, 0.3, 0.14); tone(988, t + 0.02, 0.3, 0.1); } },
    far: () => tone(440, 0, 1.1, 0.06),
  };

  /** A French voice of this browser: a man's for "m", a woman's for "f". Without a man's, the woman's, lower. */
  function browserVoice(g) {
    let all = [];
    try { all = speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang)); } catch { /* none */ }
    all.sort((a, b) => /fr[-_]FR/i.test(b.lang) - /fr[-_]FR/i.test(a.lang));
    const MAN = /thomas|nicolas|daniel|jacques|henri|claude|guillaume|eddy|reed|rocko|grandpa|homme|\bmale/i;
    const man = all.find((v) => MAN.test(v.name) && !/female/i.test(v.name));
    const woman = all.find((v) => !MAN.test(v.name) || /female/i.test(v.name)) ?? all[0];
    if (g === "m") return man ? { v: man, pitch: 1 } : { v: woman, pitch: 0.55 };
    return { v: woman, pitch: 1 };
  }

  /** Says a sentence: its recording when there is one, else a voice of the browser. `done` once, when it is over. */
  function say(text, o = {}) {
    hush();
    const mine = ++turn;
    let over = false;
    const done = () => { if (over || mine !== turn) return; over = true; clearTimeout(safety); if (o.done) o.done(); };
    const silent = () => { safety = setTimeout(done, Math.min(9000, 700 + (text ?? "").length * 55)); };
    if (S.voices === "mute" || !open) return silent();
    const aloud = () => {
      if (!text || !("speechSynthesis" in window)) return silent();
      try {
        const u = new SpeechSynthesisUtterance(text);
        const b = browserVoice(o.g ?? "f");
        u.lang = "fr-FR";
        if (b.v) u.voice = b.v;
        u.pitch = b.pitch;
        u.rate = 0.95;
        u.onend = done;
        u.onerror = () => { if (mine === turn && !over) { clearTimeout(safety); silent(); } }; // no voice in this browser: the words still take their time
        speechSynthesis.speak(u);
        safety = setTimeout(done, 2500 + text.length * 95);
      } catch { silent(); }
    };
    if (o.clip && S.voices === "all") {
      voice.onended = done;
      voice.onerror = () => { if (mine === turn && !over) aloud(); };
      voice.onloadedmetadata = () => { if (mine === turn && o.lasts) o.lasts(voice.duration); };
      voice.src = held[o.clip] ?? `sounds/${o.clip}.mp3`;
      const p = voice.play();
      if (p) p.catch(() => { if (mine === turn && !over) aloud(); });
      safety = setTimeout(done, 40000);
    } else aloud();
  }
  function hush() {
    turn++;
    clearTimeout(safety);
    try { voice.onended = voice.onerror = voice.onloadedmetadata = null; voice.pause(); } catch { /* nothing was playing */ }
    try { speechSynthesis.cancel(); } catch { /* no voice here */ }
    for (const el of phone.querySelectorAll(".reading")) el.classList.remove("reading");
  }
  function music(on) {
    S.music = on;
    try {
      if (on && S.voices !== "mute") { tune.loop = true; tune.src = held.musique ?? "sounds/musique.mp3"; const p = tune.play(); if (p) p.catch(() => {}); } else tune.pause();
    } catch { /* no sound here */ }
    drawHome();
  }

  // --- pages: her home is always underneath; « Accueil » comes back to it ----------------------------------
  const home = node(`<section class="screen" id="home"></section>`);
  const pages = node(`<div id="pages"></div>`);
  phone.append(home, pages);
  for (const el of [phone, pages]) el.addEventListener("scroll", () => { el.scrollLeft = 0; el.scrollTop = 0; }); // only what is inside a page scrolls
  let quiet = 0; // a page that has just arrived does not take the touch meant for the one before
  const settle = () => { quiet = performance.now() + 120; };
  /** Puts html in el only if it changed, and only adds the end when the new html is the old one and more:
      what is already on the screen is never drawn again, so no picture blinks. True if anything changed. */
  function patch(el, html) {
    if (el.shown === html) return false;
    if (el.shown && html.startsWith(el.shown)) el.insertAdjacentHTML("beforeend", html.slice(el.shown.length));
    else el.innerHTML = html;
    el.shown = html;
    return true;
  }
  /** True once something is closed, or closing. */
  const gone = (el) => !el.isConnected || !!el.closest(".bye");
  /** Takes away something she closed, gently. */
  function dismiss(el) {
    if (!el || el.classList.contains("bye")) return;
    el.classList.add("bye");
    setTimeout(() => el.remove(), 170);
  }
  function leave() {
    const t = top();
    if (t?.kind === "person") thread(t.id).forEach((m) => { m.isNew = false; });
    if (t?.kind === "diary") S.diary.forEach((e) => { e.isNew = false; });
  }
  function go(page) {
    const t = top();
    if (t && t.kind === page.kind && t.id === page.id && t.of === page.of) return;
    hush();
    closeSheets();
    leave();
    const below = t ? t.el : home;
    S.pages.push(page);
    pages.append(page.el);
    if (page.arrive) page.arrive(); else page.draw(true);
    settle();
    setTimeout(() => { if (S.pages.includes(page)) below.classList.add("under"); }, 300); // what is covered is put away: nothing of it can be touched or seen through
  }
  function goHome() {
    hush();
    closeSheets();
    leave();
    home.classList.remove("under");
    for (const p of S.pages.splice(0)) { p.el.classList.remove("under"); p.el.classList.add("out"); setTimeout(() => p.el.remove(), 250); }
    for (const el of pages.querySelectorAll(".under")) el.remove();
    drawHome(true); // her home is always shown from its top
    settle();
  }
  function redraw() {
    drawHome();
    const t = top();
    if (t) t.draw();
  }
  function closeSheets() { for (const el of phone.querySelectorAll(".veil, .viewer, .lamp, .toast")) el.remove(); }
  const sheetOpen = () => !!phone.querySelector(".veil:not(.bye), .viewer:not(.bye), .lamp:not(.bye), .call, .lock:not(.bye)");

  // --- her home ----------------------------------------------------------------------------------------------
  function gist(id) {
    const list = unreadOf(id);
    const last = list[list.length - 1];
    if (last.call) return "a essayé de vous appeler.";
    if (last.gist) return last.gist;
    if (list.length > 1) return `vous a écrit ${list.length} messages.`;
    if (last.voice) return "vous a laissé un message vocal.";
    if (last.photo) return "vous envoie une photo.";
    if (last.asks === "call") return "aimerait que vous l’appeliez.";
    return `« ${last.text.length > 64 ? last.text.slice(0, 62).replace(/\s+\S*$/, "") + "…" : last.text} »`;
  }
  function comingUp() {
    const now = Date.now();
    return S.diary.filter((e) => (e.day ? away(e.at) >= 0 : e.at.getTime() > now - 30 * 60000)).sort((a, b) => a.at - b.at);
  }
  const when = (e) => (e.day ? "" : hour(e.at));
  function diaryCard() {
    const coming = comingUp();
    const today = coming.filter((e) => away(e.at) === 0);
    const later = coming.filter((e) => away(e.at) > 0);
    const dot = (e) => (e.isNew ? `<i class="fresh"></i>` : "");
    let lines = today.slice(0, 2).map((e) => `<span class="ev">${dot(e)}${e.day ? "" : `<b>${hour(e.at)}</b> · `}${esc(e.title)}</span>`).join("");
    if (!today.length) lines = `<span class="ev">Rien de prévu aujourd’hui</span>`;
    const then = coming.find((e) => e.isNew && !today.slice(0, 2).includes(e)) ?? (today.length < 2 ? later[0] : null); // what has just been added is never out of sight
    if (then) lines += `<span class="ev later">${dot(then)}${cap(dayWord(then.at))}${then.day ? "" : `, ${hour(then.at)}`} · ${esc(then.title)}</span>`;
    return `<button class="diary-card" data-a="diary"><span class="ic">${I.cal}</span><span class="lines">${lines}</span>${I.next}</button>`;
  }
  function tile(p) {
    const pic = p.photo ? `<img src="img/${p.id}_s.jpg" width="288" height="288" decoding="async" alt="">` : `<span class="ini" style="--tint:${tint(p)}">${esc(initial(p))}</span>`;
    return `<button class="tile" data-a="person" data-id="${p.id}"><span class="pic">${pic}</span><span class="nm">${esc(p.name)}</span></button>`;
  }
  function buildHome() {
    home.innerHTML = `<header class="top"><div class="clock"></div><div class="date"></div></header><div class="body"><div class="s-diary"></div><div class="s-news"></div><h2 class="sec">Vos proches</h2><div class="grid">${W.close.map(tile).join("")}</div></div><nav class="bar"></nav>`;
  }
  function drawHome(toTop) {
    const now = new Date();
    $(".clock", home).textContent = digits(now);
    patch($(".date", home), `<b>${W.DAYS[now.getDay()]}</b>${now.getDate()}${now.getDate() === 1 ? "er" : ""} ${MONTHS[now.getMonth()]}`);
    patch($(".s-diary", home), diaryCard());
    // who wrote: one line each, the latest first; a line that stays is kept as it is
    const news = Object.keys(S.threads).filter((id) => unreadOf(id).length).sort((a, b) => unreadOf(b).pop().at - unreadOf(a).pop().at);
    const box = $(".s-news", home);
    const had = new Map([...box.children].map((el) => [el.dataset.id, el]));
    for (const [id, el] of had) if (!news.includes(id)) { el.remove(); had.delete(id); } // first those who are read: the others then stay where they are
    let before = null;
    for (const id of news) {
      const el = had.get(id) ?? node(`<button class="news" data-a="person" data-id="${id}">${face(who(id), "big")}<span class="txt"></span>${I.next}</button>`);
      had.delete(id);
      patch($(".txt", el), `<span class="who">${esc(who(id).name)}</span>${S.thinking[id] ? `<span class="dots"><i></i><i></i><i></i></span>` : `<span class="gist">${esc(gist(id))}</span>`}`);
      const place = before ? before.nextSibling : box.firstChild;
      if (place !== el) box.insertBefore(el, place);
      before = el;
    }
    for (const el of had.values()) el.remove();
    // her people never move and are never drawn again: only the ring and the number change
    for (const el of home.querySelectorAll(".tile")) {
      const n = unreadOf(el.dataset.id).length;
      el.classList.toggle("has", n > 0);
      let badge = el.querySelector(".badge");
      if (n && !badge) { badge = node(`<span class="badge"></span>`); el.insertBefore(badge, el.querySelector(".nm")); }
      if (n) badge.textContent = n; else if (badge) badge.remove();
    }
    const ask = S.music ? `<button class="key ink" data-a="music-off">${I.stop}<span>Arrêter<small>la musique</small></span></button>` : `<button class="key ink" data-a="ask">${I.mic}Demander</button>`;
    patch($(".bar", home), `<button class="key small" data-a="contacts">${I.users}Contacts</button><button class="key small" data-a="photos">${I.image}Photos</button>${ask}`);
    if (toTop) $(".body", home).scrollTop = 0;
  }
  setInterval(() => { const c = $(".clock", home); if (c) c.textContent = digits(new Date()); }, 15000);

  // --- one person ------------------------------------------------------------------------------------------------
  function planned(id) {
    const e = S.diary.find((x) => x.id === id);
    if (!e) return "";
    return `<button class="planned" data-a="diary">${I.cal}<span>${e.ok ? "Confirmé dans" : "Ajouté à"} votre agenda : ${dayWord(e.at)}${e.day ? "" : `, ${hour(e.at)}`}</span></button>`;
  }
  function bubble(m, i) {
    const t = hour(m.at);
    if (m.call) {
      const label = m.call.kind === "missed" ? "Appel manqué" : `Appel · ${Math.max(1, Math.round(m.call.secs / 60))} min`;
      return `<div class="callnote"><b>${label} · ${t}</b>${m.call.note ? `À retenir : ${esc(m.call.note)}` : ""}</div>`;
    }
    if (m.me) return `<div class="msg out">${esc(m.text)}<small>${t} · Envoyé</small></div>`;
    const cls = `msg in${m.isNew ? " new" : ""}`;
    if (m.photo) return `<button class="${cls} photo" data-a="photo" data-i="${i}"><img src="img/p-${m.photo}_m.jpg" width="640" height="480" decoding="async" alt="">${m.text ? `<span class="cap">${esc(m.text)}</span>` : ""}<span class="sees">Sur la photo : ${esc(W.photos[m.photo])}.</span><small>${t}</small></button>`;
    if (m.voice) return `<button class="${cls}" data-a="listen" data-i="${i}"><span class="wave"><span class="dot">${I.play}</span>Message vocal · 0:${String(m.voice.secs).padStart(2, "0")}</span>${esc(m.text)}<small>${t} · écrit pour vous</small></button>`;
    return `<button class="${cls}" data-a="listen" data-i="${i}">${esc(m.text)}<small>${t} · ${I.play}Écouter</small></button>`;
  }
  function drawThread(id) {
    const list = thread(id);
    if (!list.length) return `<p class="empty">Vous ne vous êtes encore rien écrit.</p>`;
    let out = "";
    let day = 0;
    for (let i = 0; i < list.length; ) {
      const m = list[i];
      const d = morning(m.at).getTime();
      if (d !== day) { day = d; out += `<p class="sep">${esc(cap(dayWord(m.at)))}${away(m.at) < -300 ? ` ${m.at.getFullYear()}` : ""}</p>`; }
      const b = m.batch && S.briefs[m.batch];
      if (b) { // several messages at once: their brief first; the messages themselves if she wants them
        let j = i;
        while (j < list.length && list[j].batch === m.batch) j++;
        if (b.open) for (let k = i; k < j; k++) out += bubble(list[k], k);
        out += `<div class="brief" data-brief="${m.batch}"><span class="tag">${I.spark}En bref</span><p>${esc(b.text)}</p><div class="row"><button class="link" data-a="hear-brief" data-b="${m.batch}">${I.play}Écouter</button><button class="link" data-a="unfold" data-b="${m.batch}">${b.open ? "Cacher les messages" : `Lire les ${j - i} messages`}</button></div></div>`;
        if (list[j - 1].plan) out += planned(list[j - 1].plan);
        i = j;
        continue;
      }
      out += bubble(m, i);
      if (m.plan) out += planned(m.plan);
      i++;
    }
    return out;
  }
  function personPage(id) {
    const p = who(id);
    const page = { kind: "person", id, el: node(`<section class="screen person"><header class="top"></header><div class="body thread"></div><div class="s-quick"></div><nav class="bar"></nav></section>`) };
    page.draw = (toEnd) => {
      const body = $(".body", page.el);
      const keep = body.scrollTop;
      const first = !body.shown;
      const list = thread(id);
      const shots = list.filter((m) => m.photo).length;
      const last = [...list].reverse().find((m) => !m.call);
      const quick = last && !last.me && last.quick ? last.quick : null; // two answers, until she has answered
      const write = p.g === "s" ? "" : `<button class="key ink" data-a="reply" data-id="${id}">${I.mic}${list.some((m) => !m.me && !m.call) ? "Répondre" : "Message"}</button>`; // a shop is called, not written to
      patch($(".top", page.el), `${face(p, "big")}<div class="txt"><h1>${esc(p.name)}</h1>${p.rel ? `<p class="sub">${esc(p.rel)}</p>` : ""}</div>${shots ? `<button class="chip" data-a="photos" data-of="${id}">${I.image}${shots} photo${shots > 1 ? "s" : ""}</button>` : ""}`);
      const grew = patch(body, drawThread(id));
      patch($(".s-quick", page.el), quick ? `<div class="quick">${quick.map((q) => `<button class="q" data-a="quick" data-id="${id}" data-text="${esc(q)}">${esc(q)}</button>`).join("")}</div>` : "");
      patch($(".bar", page.el), `<button class="key small" data-a="home">${I.home}Accueil</button><button class="key go" data-a="call" data-id="${id}">${I.phone}Appeler</button>${write}`);
      if (!toEnd) body.scrollTop = keep;
      else if (first || !grew) body.scrollTop = body.scrollHeight;
      else body.scrollTo({ top: body.scrollHeight, behavior: "smooth" }); // what has just come slides into view
    };
    page.arrive = () => {
      const news = unreadOf(id);
      news.forEach((m) => { m.unread = false; m.isNew = true; });
      page.draw(true);
      if (!news.length) return;
      drawHome();
      readAloud(id, news);
    };
    return page;
  }
  function sayMessage(id, m, done) {
    const g = voiceOf(who(id));
    if (m.voice) return say(m.text, { clip: m.voice.clip, g, done });
    say(m.photo ? `${m.text ? m.text + " " : ""}Sur la photo : ${W.photos[m.photo]}.` : m.text, { clip: m.clip, g, done });
  }
  /** Shows which message is being read, and brings it into view by moving the conversation only: never the page itself. */
  const mark = (page, sel) => {
    const el = sel && $(sel, page.el);
    if (!el) return;
    el.classList.add("reading");
    const body = $(".body", page.el);
    const k = phone.getBoundingClientRect().width / phone.offsetWidth || 1;
    const r = el.getBoundingClientRect();
    const b = body.getBoundingClientRect();
    if (r.top < b.top) body.scrollTop -= (b.top - r.top) / k + 8;
    else if (r.bottom > b.bottom) body.scrollTop += (r.bottom - b.bottom) / k + 8;
  };
  /** Reads what has just come, in order: a brief for several messages, else each message in its sender's kind of voice. */
  function readAloud(id, list) {
    const page = top();
    const queue = [];
    for (const m of list) {
      if (m.call) continue;
      if (m.batch && S.briefs[m.batch]) { if (!queue.some((q) => q.batch === m.batch)) queue.push({ batch: m.batch }); } else queue.push({ m });
    }
    const next = () => {
      const it = queue.shift();
      if (!it || top() !== page) return;
      if (it.batch) { const b = S.briefs[it.batch]; say(b.text, { clip: b.clip, g: "f", done: next }); mark(page, `[data-brief="${it.batch}"]`); } else { sayMessage(id, it.m, next); mark(page, `[data-i="${thread(id).indexOf(it.m)}"]`); }
    };
    next();
  }

  // --- answering: she speaks, she reads what was understood, she sends. A word she touches can be changed. ---
  const tidy = (raw) => {
    let s = String(raw).replace(/\b(euh|heu|hum|ben)\b[,…. ]*/gi, " ").replace(/…/g, ", ").replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1").replace(/^[, ]+|[, ]+$/g, "").trim();
    if (!s) return "";
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return /[.!?]$/.test(s) ? s : s + ".";
  };
  const OTHER = [["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], ["matin", "midi", "après-midi", "soir"], ["oui", "non", "peut-être"], ["demain", "aujourd’hui", "après-demain"], ["beurre", "pain", "lait"], ["clémentines", "oranges", "pommes"]];
  function instead(word) {
    const w = plain(word);
    for (const set of OTHER) {
      const k = set.findIndex((x) => plain(x) === w);
      if (k >= 0) return set.length === 7 ? [set[(k + 6) % 7], set[(k + 1) % 7], set[(k + 2) % 7]] : set.filter((_, n) => n !== k).slice(0, 3); // for a day, the days around it
    }
    if (/^\d+$/.test(w)) return [String(+w - 1), String(+w + 1)];
    const p = W.close.find((x) => plain(x.name) === w);
    if (p) return W.close.filter((x) => x !== p && x.g === p.g).slice(0, 3).map((x) => x.name);
    return [];
  }
  function sheet(html, cls = "") {
    const veil = node(`<div class="veil ${cls}"><div class="sheet">${html}</div></div>`);
    veil.born = performance.now();
    phone.append(veil);
    return veil;
  }
  const bars = `<div class="bars">${"<i></i>".repeat(11)}</div>`;
  /** Types a sentence as if she were saying it, then calls `then`. */
  function hears(el, raw, then) {
    let n = 0;
    const words = raw.split(" ");
    const step = () => {
      if (gone(el)) return;
      el.textContent = words.slice(0, ++n).join(" ");
      if (n < words.length) setTimeout(step, 85); else setTimeout(() => !gone(el) && then(), 320);
    };
    setTimeout(step, 260);
  }
  function compose(id, o = {}) {
    hush();
    closeSheets();
    const p = who(id);
    const veil = sheet("");
    const box = veil.firstElementChild;
    const title = `<h2>${face(p)}<span>Pour ${esc(p.name)}</span></h2>`;
    let words = [];
    let sel = -1;
    const close = () => dismiss(veil);
    const listening = () => {
      const last = [...thread(id)].reverse().find((m) => !m.me);
      const [raw, clean] = S.said ? [S.said, tidy(S.said)] : W.spoken[o.absent ? "absent" : (last?.key && W.spoken[last.key] ? last.key : "anybody")];
      S.said = "";
      note("");
      box.innerHTML = `${title}${bars}<p class="heard"></p><p class="hint">Je vous écoute…</p><form class="field"><input type="text" placeholder="Ou écrivez ici" autocomplete="off" enterkeyhint="done"><button aria-label="Valider">${I.next}</button></form><div class="row"><button class="key" data-o="close">Fermer</button></div>`;
      hears($(".heard", box), raw, () => { if ($(".bars", box)) review(clean); });
    };
    const review = (text) => {
      if (text !== undefined) { words = text.split(/\s+/).filter(Boolean); sel = -1; }
      const draft = words.map((w, i) => `<button class="w${i === sel ? " sel" : ""}" data-o="word" data-i="${i}">${esc(w)}</button>`).join(" ");
      const edit = sel < 0 ? `<p class="hint">Touchez un mot pour le changer.</p>` : `<p class="hint">Remplacer « ${esc(words[sel])} » par :</p><div class="alts">${instead(words[sel]).map((a) => `<button class="alt" data-o="swap" data-w="${esc(a)}">${esc(a)}</button>`).join("")}<button class="alt" data-o="swap" data-w="">Effacer ce mot</button></div><form class="field"><input type="text" value="${esc(words[sel].replace(/[,.!?]+$/, ""))}" autocomplete="off" enterkeyhint="done"><button aria-label="Valider">${I.next}</button></form>`;
      box.innerHTML = `${title}<div class="draft">${draft}</div>${edit}<div class="row"><button class="key" data-o="again">${I.mic}Recommencer</button><button class="key go" data-o="send">${I.send}Envoyer</button></div>`;
    };
    const swap = (w) => {
      const tail = (words[sel].match(/[,.!?]+$/) ?? [""])[0];
      if (w) words[sel] = (sel === 0 ? cap(w) : w) + tail; else words.splice(sel, 1);
      sel = -1;
      review();
    };
    veil.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("input", box).value.trim();
      if (sel >= 0) return swap(v);
      if (v) review(tidy(v));
    });
    veil.addEventListener("click", (e) => {
      if (performance.now() - veil.born < 140) return;
      if (e.target === veil) return close();
      const b = e.target.closest("[data-o]");
      if (!b) return;
      const act = b.dataset.o;
      if (act === "close") close();
      else if (act === "again") listening();
      else if (act === "word") { sel = sel === +b.dataset.i ? -1 : +b.dataset.i; review(); }
      else if (act === "swap") swap(b.dataset.w);
      else if (act === "send" && words.length) { close(); send(id, words.join(" ")); }
    });
    if (o.text) review(o.text); else listening();
  }
  function send(id, text) {
    const list = thread(id);
    list.forEach((m) => { delete m.quick; });
    list.push({ me: true, at: new Date(), text });
    sfx.sent();
    note(`Elle a écrit à ${who(id).name} : « ${text} »`);
    const t = top();
    if (t?.kind === "person" && t.id === id) t.draw(true); else go(personPage(id));
    drawHome();
  }

  // --- « Demander »: she says what she wants -------------------------------------------------------------------
  let ideas = 0;
  function ask() {
    hush();
    closeSheets();
    ideas = 0;
    const veil = sheet("");
    const box = veil.firstElementChild;
    const draw = () => {
      box.innerHTML = `<h2>${I.mic}<span>Je vous écoute</span></h2>${bars}<p class="heard"></p><div class="grow says">${W.asking[ideas % W.asking.length].map((s) => `<button class="say" data-o="say">${esc(s)}</button>`).join("")}<button class="textlink" data-o="more">Autres idées</button></div><form class="field"><input type="text" placeholder="Ou écrivez votre demande" autocomplete="off" enterkeyhint="go"><button aria-label="Valider">${I.next}</button></form><div class="row"><button class="key" data-o="close">Fermer</button></div>`;
    };
    const heard = (text) => {
      const u = understands(text);
      box.innerHTML = `<h2>${I.mic}<span>Je vous écoute</span></h2><p class="heard">« ${esc(text)} »</p>`;
      setTimeout(() => { if (gone(veil)) return; box.insertAdjacentHTML("beforeend", `<p class="understood">J’ai compris<b>${esc(u.label)}</b></p>`); }, 260);
      setTimeout(() => { if (gone(veil)) return; veil.remove(); note(`Elle a demandé : « ${text} »`); u.run(); }, 950);
    };
    veil.addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", box).value.trim(); if (v) heard(v); });
    veil.addEventListener("click", (e) => {
      if (performance.now() - veil.born < 140) return;
      if (e.target === veil) return dismiss(veil);
      const b = e.target.closest("[data-o]");
      if (!b) return;
      if (b.dataset.o === "close") dismiss(veil);
      else if (b.dataset.o === "more") { ideas++; draw(); }
      else if (b.dataset.o === "say") heard(b.textContent);
    });
    draw();
    if (S.said) { const said = S.said; S.said = ""; note(""); hears($(".heard", box), said, () => heard(said)); }
  }
  const NUMBERS = { une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, "dix sept": 17, "dix huit": 18, "dix neuf": 19, vingt: 20 };
  /** The day and the hour in her words, if she gave any. */
  function whenSaid(t) {
    let day = null;
    if (/apres demain/.test(t)) day = 2; else if (/demain/.test(t)) day = 1; else if (/aujourd hui|ce soir|cet apres midi|ce matin/.test(t)) day = 0;
    for (const d of W.DAYS) if (new RegExp(`(^| )${d}( |$)`).test(t)) day = W.until(d);
    let hm = null;
    const m = t.match(/(\d{1,2}) ?(?:h|heures?)(?: ?(\d{2}))?/) ?? t.match(new RegExp(`(${Object.keys(NUMBERS).sort((a, b) => b.length - a.length).join("|")}) heures?`));
    if (m) hm = `${isNaN(+m[1]) ? NUMBERS[m[1]] : +m[1]}:${m[2] ?? "00"}`;
    else if (/(^| )midi( |$)/.test(t)) hm = "12:00";
    return day === null && !hm ? null : { day: day ?? 0, hm };
  }
  function titleSaid(text) {
    const s = text
      .replace(/^\s*(rappelle[- ]moi|notez?|note[- ]moi|ajoute[rz]?|j[’']ai|mets?)\s*/i, "")
      .replace(/^(que\s+)?(de\s+|d[’']\s*)/i, "")
      .replace(/(^|\s)(à|a|vers)?\s*(\d{1,2}|dix|onze|douze|neuf|huit|sept|six|cinq|quatre|trois|deux|une)\s*(h|heures?)\s*\d{0,2}/gi, " ")
      .replace(/(^|\s)(aujourd[’']hui|après-demain|demain|ce soir|ce matin|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|à midi|midi)(?=\s|$|[,.])/gi, " ")
      .replace(/(^|\s)(un\s+)?rendez-vous\s*(chez|avec)?\s*/i, " ")
      .replace(/[,.!?…]+\s*$/, "").replace(/\s+/g, " ").trim();
    return s ? cap(s) : "Rendez-vous";
  }
  function addEvent(o) {
    const at = W.at(o.day ?? 0, o.hm ?? "12:00");
    const same = S.diary.find((e) => e.title === o.title && away(e.at) === away(at));
    if (same) return same.id;
    const e = { id: "e" + ++S.seq, at, day: !o.hm, title: o.title, who: o.who, src: o.src, isNew: true };
    S.diary.push(e);
    return e.id;
  }
  function noteDown(text) {
    const w = whenSaid(plain(text)) ?? { day: 0, hm: null };
    const id = addEvent({ ...w, title: titleSaid(text), src: "vous l’avez demandé" });
    const e = S.diary.find((x) => x.id === id);
    card({ title: "C’est noté", text: `${e.title} : ${dayWord(e.at)}${e.day ? "" : `, à ${hour(e.at)}`}.`, clip: W.answers.noted.clip, spoken: "C’est noté." });
    redraw();
  }
  const dayAloud = (n) => {
    const list = S.diary.filter((e) => away(e.at) === n).sort((a, b) => a.at - b.at);
    const day = n === 0 ? "Aujourd’hui" : n === 1 ? "Demain" : cap(dayWord(W.at(n)));
    return list.length ? `${day} : ${list.map((e) => `${e.day ? "" : `à ${hour(e.at).replace(" h", " heures")}, `}${e.title}`).join(". Puis ")}.` : `${day}, rien de prévu.`;
  };
  /** What her sentence asks for: a few words to show her, and what to do. */
  function understands(text) {
    const t = plain(text);
    const has = (...w) => w.some((x) => t.includes(x));
    const people = named(t);
    const p = people[0];
    if (has("arrete la musique", "coupe la musique", "eteins la musique")) return { label: "Arrêter la musique", run: () => music(false) };
    if (has("musique", "chanson", "accordeon")) return { label: "Mettre de la musique", run: () => music(true) };
    if (has("courrier", "lettre", "facture")) return { label: "Lire un courrier", run: letter };
    if (has("photo")) return { label: p ? `Les photos de ${p.name}` : "Vos photos", run: () => go(photosPage(p?.id)) };
    if (has("lampe", "lumiere", "torche")) return { label: "Allumer la lampe", run: lamp };
    if (has("quel temps", "meteo", "pleut", "parapluie")) return { label: "Le temps aujourd’hui", run: () => card(W.answers.weather) };
    if (has("quelle heure", "l heure")) return { label: "L’heure", run: () => card({ title: "L’heure", text: `Il est ${hour(new Date())}.` }) };
    if (has("quel jour", "la date")) return { label: "La date", run: () => card({ title: "Aujourd’hui", text: `Nous sommes ${date(new Date())}.` }) };
    if (/^(rappelle moi|note|notez|ajoute|mets) /.test(t) || (has("rendez vous") && whenSaid(t) && !has("quel", "qu est ce"))) return { label: "Noter dans votre agenda", run: () => noteDown(text) };
    if (has("agenda", "qu est ce que j ai", "programme", "prevu", "rendez vous")) {
      const n = whenSaid(t)?.day ?? 0;
      return { label: `Votre agenda, ${n === 0 ? "aujourd’hui" : dayWord(W.at(n))}`, run: () => { go(diaryPage()); say(dayAloud(n), { g: "f" }); } };
    }
    if (has("qui m a ecrit", "mes messages", "quoi de neuf", "du nouveau", "des nouvelles")) return { label: "Qui vous a écrit", run: recap };
    if (has("que sais tu", "tu sais faire", "aide moi", "comment ca marche")) return { label: "Ce que je sais faire", run: () => card(W.answers.help) };
    if (/^(cherche|trouve|montre moi) /.test(t)) return { label: `Chercher « ${text.replace(/^\S+\s+(moi\s+)?/i, "")} »`, run: () => go(contactsPage(text.replace(/^\S+\s+(moi\s+)?/i, ""))) };
    const tells = text.match(/^\s*(?:dis|dites|écris|ecris|envoie|réponds|reponds)\s+(?:à\s+|a\s+)?(.+?)\s+(?:que\s+|qu[’'])(.+)$/i);
    if (tells && p) return { label: `Écrire à ${p.name}`, run: () => { go(personPage(p.id)); compose(p.id, { text: tidy(tells[2].replace(/(^|\s)je (l[’']|lui )/i, "$1je t’").replace(/(^|\s)à (elle|lui)(?=\s|$)/gi, "$1à toi").replace(/(^|\s)je pense à (elle|lui)/i, "$1je pense à toi")) }); } };
    if (has("appelle", "appeler", "telephone a", "rappelle") && people.length > 1) return { label: "Plusieurs personnes portent ce nom", run: () => go(contactsPage(people[0].name.split(" ")[0])) };
    if (has("appelle", "appeler", "telephone a", "rappelle") && p) return { label: `Appeler ${p.name}`, run: () => callOut(p.id) };
    if (has("ecris", "message", "reponds") && p) return { label: `Écrire à ${p.name}`, run: () => { go(personPage(p.id)); compose(p.id); } };
    if (people.length > 1) return { label: "Plusieurs personnes portent ce nom", run: () => go(contactsPage(people[0].name.split(" ")[0])) };
    if (p) return { label: p.name, run: () => go(personPage(p.id)) };
    return { label: "Pardon ?", run: () => card(W.answers.pardon) };
  }
  function card(o) {
    closeSheets();
    const veil = sheet(`<h2><span>${esc(o.title)}</span></h2>${o.html ?? `<p class="big">${esc(o.text ?? "")}</p>`}<div class="row"><button class="key ink" data-o="close">D’accord</button></div>`, "mid");
    veil.addEventListener("click", (e) => {
      if (performance.now() - veil.born < 140) return;
      const b = e.target.closest("[data-o], [data-a]");
      if (e.target === veil || b?.dataset.o === "close") { hush(); dismiss(veil); }
    });
    say(o.spoken ?? o.text ?? "", { clip: o.clip, g: "f" });
    return veil;
  }
  function recap() {
    const ids = Object.keys(S.threads).filter((id) => unreadOf(id).length);
    if (!ids.length) return card({ title: "Rien de nouveau", text: "Personne ne vous a écrit depuis tout à l’heure." });
    const rows = ids.map((id) => `<button class="rowb" data-a="person" data-id="${id}">${face(who(id))}<span class="txt"><span class="n">${esc(who(id).name)}</span><span class="r">${esc(gist(id))}</span></span>${I.next}</button>`).join("");
    card({ title: "Qui vous a écrit", html: rows, spoken: ids.map((id) => `${who(id).name} ${gist(id).replace(/[«»]/g, "")}`).join(" ") });
  }
  function lamp() {
    closeSheets();
    phone.append(node(`<div class="lamp"><p>La lampe est allumée.</p><div class="row"><button class="key ink" data-a="close-lamp">Éteindre</button></div></div>`));
  }
  function letter() {
    closeSheets();
    const veil = sheet(`<h2>${I.spark}<span>Je lis votre courrier…</span></h2><div class="paper"><b>Votre facture</b><i></i><i></i><i style="width:60%"></i><i></i><i style="width:40%"></i></div>${bars}`, "mid");
    setTimeout(() => { if (!gone(veil)) card(W.answers.letter); }, 1300);
  }

  // --- calls ------------------------------------------------------------------------------------------------------
  let ringer = 0;
  function callScreen(p, state, keys, ringing) {
    const big = p.photo ? `<img class="face huge" src="img/${p.id}_b.jpg" alt="">` : `<span class="face huge" style="--tint:${tint(p)}">${esc(initial(p))}</span>`;
    let el = $(".call"); // one call screen, changed in place: nothing behind it ever shows through
    if (!el) { el = node(`<div class="call"></div>`); phone.append(el); }
    el.className = `call${ringing ? " ringing" : ""}`;
    el.innerHTML = `<p class="state">${esc(state)}</p><div class="mid">${big}<h1>${esc(p.name)}</h1><p class="sub" style="color:#cdbfa8">${esc(p.rel ?? "")}</p><p class="caption"></p></div><div class="keys">${keys}</div>`;
    return el;
  }
  function ringIn(id, says) {
    if (S.call) return false;
    wake();
    hush();
    closeSheets();
    if (S.music) tune.pause();
    const p = who(id);
    const c = (S.call = { id, dir: "in", says: says || "" });
    c.el = callScreen(p, "vous appelle", `<button class="key go" data-a="pick-up">${I.phone}Répondre</button>`, true);
    sfx.rings();
    ringer = setInterval(sfx.rings, 2200);
    c.gives = setTimeout(missed, 25000);
    note(`${p.name} appelle : ça sonne.`);
    return true;
  }
  function missed() {
    const c = S.call;
    if (!c || c.dir !== "in" || c.live) return;
    endCall();
    thread(c.id).push({ me: false, at: new Date(), call: { kind: "missed" }, unread: true });
    note(`Appel manqué de ${who(c.id).name}.`);
    redraw();
    drawHome(true);
  }
  function live() {
    const c = S.call;
    const p = who(c.id);
    clearInterval(ringer);
    clearTimeout(c.gives);
    c.live = Date.now();
    const line = W.lines[c.id];
    const text = c.says || line?.says || "";
    c.scripted = !!text && (!c.says || c.says === line?.says);
    c.el = callScreen(p, "En ligne · 0:00", `<button class="key stop" data-a="hang-up">${I.hang}Raccrocher</button>`);
    c.clock = setInterval(() => { const s = Math.round((Date.now() - c.live) / 1000); const st = $(".state", c.el); if (st) st.textContent = `En ligne · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 1000);
    if (!text) return;
    // What they say is written under their face as they say it.
    const words = text.split(" ");
    const cap1 = $(".caption", c.el);
    let lasts = 900 + text.length * 68;
    const began = Date.now();
    c.subs = setInterval(() => {
      const n = Math.min(words.length, Math.ceil(((Date.now() - began) / lasts) * words.length));
      let shown = words.slice(0, n).join(" ");
      if (shown.length > 96) shown = "… " + shown.slice(-92).replace(/^\S*\s/, "");
      cap1.textContent = shown;
    }, 120);
    say(text, { clip: c.scripted ? line?.clip : null, g: voiceOf(p), lasts: (d) => { if (isFinite(d) && d > 0) lasts = d * 1000; }, done: () => { c.said = true; c.over = setTimeout(() => hangUp(true), 1500); } });
  }
  function endCall() {
    const c = S.call;
    if (!c) return;
    clearInterval(ringer);
    clearInterval(c.clock);
    clearInterval(c.subs);
    clearTimeout(c.gives);
    clearTimeout(c.over);
    clearTimeout(c.rang);
    hush();
    c.el.remove();
    S.call = null;
    if (S.music) music(true);
  }
  function hangUp(byThem) {
    const c = S.call;
    if (!c) return;
    const secs = c.live ? Math.max(40, Math.round((Date.now() - c.live) / 1000)) : 0;
    const line = W.lines[c.id];
    endCall();
    sfx.ends();
    if (!c.live) return note("Elle a raccroché avant la réponse.");
    const entry = { me: c.dir === "out", at: new Date(), call: { kind: c.dir, secs, note: c.scripted && c.said ? line.note : "" } };
    if (c.scripted && c.said && line.plan) entry.plan = addEvent({ ...line.plan, who: c.id, src: "d’après votre appel" });
    thread(c.id).push(entry);
    note(`Appel avec ${who(c.id).name} terminé${byThem ? "" : " (elle a raccroché)"}.`);
    const t = top();
    if (t?.kind === "person" && t.id === c.id) t.draw(true);
    drawHome();
  }
  function callOut(id) {
    if (S.call) return;
    hush();
    closeSheets();
    if (S.music) tune.pause();
    const p = who(id);
    const c = (S.call = { id, dir: "out", says: S.callSays && S.callSays.id === id ? S.callSays.text : "" }); // what the desk wrote for this one person
    c.el = callScreen(p, "Appel en cours…", `<button class="key stop" data-a="hang-up">${I.hang}Raccrocher</button>`, true);
    sfx.far();
    ringer = setInterval(sfx.far, 2400);
    note(`Elle appelle ${p.name}.`);
    const picksUp = S.answer === "yes" || (S.answer === "auto" && (!!W.lines[id] || !!c.says));
    c.rang = setTimeout(() => {
      if (S.call !== c) return;
      if (picksUp) return live();
      clearInterval(ringer);
      c.el = callScreen(p, "", `<button class="key" data-a="leave-word" data-id="${id}">${I.mic}Lui laisser un message</button><button class="key quiet" data-a="hang-up">Fermer</button>`);
      $(".caption", c.el).textContent = `${p.name} ne répond pas.`;
      note(`${p.name} ne répond pas.`);
    }, 3200);
  }

  // --- photographs ---------------------------------------------------------------------------------------------------
  function shotsOf(of) {
    const all = [];
    for (const id of Object.keys(S.threads)) if (!of || of === id) for (const m of S.threads[id]) if (m.photo) all.push({ id, m });
    return all.sort((a, b) => b.m.at - a.m.at);
  }
  function photosPage(of) {
    const page = { kind: "photos", of, el: node(`<section class="screen photos"></section>`) };
    page.draw = () => {
      const all = (page.all = shotsOf(of));
      let out = "";
      let month = "";
      all.forEach((s, i) => {
        const mo = `${MONTHS[s.m.at.getMonth()]} ${s.m.at.getFullYear()}`;
        if (mo !== month) { out += `${month ? "</div>" : ""}<h2 class="month">${cap(mo)}</h2><div class="shots">`; month = mo; }
        out += `<button class="shot" data-a="shot" data-i="${i}"><img src="img/p-${s.m.photo}_s.jpg" width="240" height="240" decoding="async" alt="${esc(W.photos[s.m.photo])}"></button>`;
      });
      const html = `<header class="top"><h1>${of ? `Photos de ${esc(who(of).name)}` : "Vos photos"}</h1><p class="sub">${all.length} photo${all.length > 1 ? "s" : ""}, les plus récentes d’abord</p></header><div class="body">${all.length ? out + "</div>" : `<p class="empty">Aucune photo pour l’instant.</p>`}</div><nav class="bar"><button class="key small" data-a="home">${I.home}Accueil</button><button class="key ink" data-a="ask">${I.mic}Demander</button></nav>`;
      patch(page.el, html);
    };
    return page;
  }
  function view(all, i) {
    for (const old of phone.querySelectorAll(".viewer")) old.remove();
    const el = node(`<div class="viewer"></div>`);
    el.born = performance.now();
    const draw = () => {
      const { id, m } = all[i];
      const p = who(id);
      // the light copy at once (it is already here), the fine one as soon as it has come
      const fine = new Image();
      fine.onload = () => { const shown = el.querySelector(".pic img"); if (shown && all[i]?.m === m) shown.src = fine.src; };
      fine.src = `img/p-${m.photo}.jpg`;
      el.innerHTML = `<div class="pic"><img src="img/p-${m.photo}_m.jpg" width="640" height="480" alt=""></div><button class="about" data-o="person" data-id="${id}">${face(p)}<span class="txt"><b>${esc(p.name)}</b>${cap(dayWord(m.at))}${away(m.at) < -6 ? ` ${m.at.getFullYear()}` : ""}${m.text ? ` · ${esc(m.text)}` : ""}</span></button><p class="sees">Sur la photo : ${esc(W.photos[m.photo])}.</p><nav class="bar">${all.length > 1 ? `<button class="key small" data-o="prev" aria-label="Photo précédente">${I.prev}</button>` : ""}<button class="key" data-o="close">Fermer</button>${all.length > 1 ? `<button class="key small" data-o="next" aria-label="Photo suivante">${I.next}</button>` : ""}</nav>`;
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]");
      if (!b) return;
      if (b.dataset.o === "close") dismiss(el);
      else if (b.dataset.o === "person") { el.remove(); go(personPage(b.dataset.id)); }
      else { i = (i + (b.dataset.o === "next" ? 1 : all.length - 1)) % all.length; draw(); }
    });
    draw();
    phone.append(el);
  }

  // --- all her contacts ---------------------------------------------------------------------------------------------------
  const sorted = [...W.people].sort((a, b) => plain(a.name).localeCompare(plain(b.name)));
  function contactsPage(query = "") {
    const page = { kind: "contacts", q: query, el: node(`<section class="screen contacts"></section>`) };
    const fill = () => {
      const q = plain(page.q);
      const found = q ? sorted.filter((p) => plain(p.name).split(" ").some((w) => w.startsWith(q)) || plain(p.name).includes(q) || plain(p.rel ?? "").includes(q)) : sorted;
      let out = "";
      let letter = "";
      const letters = [];
      for (const p of found) {
        const l = plain(p.name).charAt(0).toUpperCase();
        if (l !== letter) { letter = l; letters.push(l); out += `<p class="letter" data-l="${l}">${l}</p>`; }
        out += `<button class="rowb" data-a="person" data-id="${p.id}">${face(p)}<span class="txt"><span class="n">${esc(p.name)}</span>${p.rel ? `<span class="r">${esc(p.rel)}</span>` : ""}</span></button>`;
      }
      patch($(".list", page.el), found.length ? out : `<p class="empty">Personne à ce nom.</p>`);
      patch($(".index", page.el), q ? "" : letters.map((l) => `<button data-a="letter" data-l="${l}">${l}</button>`).join(""));
      $(".count", page.el).textContent = q ? `${found.length} sur ${sorted.length}` : `${sorted.length} personnes`;
    };
    page.draw = () => {
      if ($(".list", page.el)) return fill();
      page.el.innerHTML = `<header class="top"><h1>Vos contacts</h1><p class="sub count"></p><form class="field"><input type="text" value="${esc(page.q)}" placeholder="Chercher un nom" autocomplete="off" enterkeyhint="search"><button aria-label="Chercher">${I.search}</button></form></header><div class="wrap"><div class="body list"></div><div class="index"></div></div><nav class="bar"><button class="key small" data-a="home">${I.home}Accueil</button><button class="key ink" data-a="ask">${I.mic}Demander</button></nav>`;
      $("input", page.el).addEventListener("input", (e) => { page.q = e.target.value; fill(); $(".list", page.el).scrollTop = 0; });
      $("form", page.el).addEventListener("submit", (e) => { e.preventDefault(); $("input", page.el).blur(); });
      fill();
    };
    return page;
  }

  // --- her diary --------------------------------------------------------------------------------------------------------------
  function diaryPage() {
    const page = { kind: "diary", el: node(`<section class="screen diary"></section>`) };
    page.draw = () => {
      const was = $(".body", page.el);
      const keep = was ? was.scrollTop : 0;
      const now = Date.now();
      const row = (e) => {
        const gone = e.day ? away(e.at) < 0 : e.at.getTime() < now - 30 * 60000;
        const p = e.who && who(e.who);
        return `<button class="event${gone ? " gone" : ""}${e.isNew ? " isnew" : ""}" data-a="event" data-id="${e.id}"><span class="when">${e.day ? "Journée" : hour(e.at)}</span><span class="txt"><span class="t">${esc(e.title)}</span><span class="s">${e.ok ? `<span class="ok">Confirmé</span> · ` : ""}${esc(e.src ?? "")}</span></span>${p ? face(p) : ""}</button>`;
      };
      const on = (n) => S.diary.filter((e) => away(e.at) === n).sort((a, b) => a.at - b.at);
      const days = [...new Set(S.diary.map((e) => away(e.at)).filter((n) => n > 1))].sort((a, b) => a - b);
      const past = S.diary.filter((e) => away(e.at) < 0).sort((a, b) => b.at - a.at);
      let out = "";
      for (const n of [0, 1, ...days]) {
        const d = W.at(n);
        const list = on(n);
        out += `<h2 class="dayh">${n === 0 ? "Aujourd’hui" : n === 1 ? "Demain" : cap(W.DAYS[d.getDay()])}<small>${cap(date(d))}</small></h2>${list.length ? list.map(row).join("") : `<p class="nothing">Rien de prévu.</p>`}`;
      }
      if (past.length) out += `<h2 class="dayh past">Ces derniers jours</h2>${past.map((e) => row(e).replace(`<span class="when">`, `<span class="when" style="font-size:14px">${cap(dayWord(e.at))}<br>`)).join("")}`;
      const html = `<header class="top"><h1>Votre agenda</h1><p class="sub">Vos rendez-vous, et ce que vos proches ont prévu avec vous</p></header><div class="body">${out}</div><nav class="bar"><button class="key small" data-a="home">${I.home}Accueil</button><button class="key ink" data-a="add-event">${I.mic}Ajouter</button></nav>`;
      if (page.el.shown === html) return;
      page.el.innerHTML = html;
      page.el.shown = html;
      $(".body", page.el).scrollTop = keep;
    };
    return page;
  }
  function eventSheet(id) {
    const e = S.diary.find((x) => x.id === id);
    if (!e) return;
    const p = e.who && who(e.who);
    const veil = sheet(`<h2><span>${esc(e.title)}</span></h2><p class="big">${cap(dayWord(e.at))}${away(e.at) > 1 || away(e.at) < -1 ? "" : `, ${date(e.at)}`}${e.day ? "" : `, à ${hour(e.at)}`}.</p><p class="sub">${e.ok ? "Confirmé · " : ""}${esc(cap(e.src ?? ""))}</p><div class="row"><button class="key" data-o="close">Fermer</button>${p ? `<button class="key ink" data-a="person" data-id="${p.id}">${face(p)}<span>${esc(p.name)}</span></button>` : ""}</div>`, "mid");
    veil.addEventListener("click", (ev) => { if (ev.target === veil || ev.target.closest("[data-o]")) dismiss(veil); });
  }
  function addBySaying() {
    hush();
    closeSheets();
    const said = S.said || W.spoken.diary[0];
    const clean = S.said ? S.said : W.spoken.diary[1];
    S.said = "";
    note("");
    const veil = sheet(`<h2>${I.mic}<span>Dites le rendez-vous</span></h2>${bars}<p class="heard"></p><p class="hint">Par exemple : « Coiffeur vendredi à 10 h »</p><form class="field"><input type="text" placeholder="Ou écrivez ici" autocomplete="off" enterkeyhint="done"><button aria-label="Valider">${I.next}</button></form><div class="row"><button class="key" data-o="close">Fermer</button></div>`);
    const box = veil.firstElementChild;
    const done = (text) => { veil.remove(); note(`Elle a noté : « ${text} »`); noteDown(text); };
    veil.addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", box).value.trim(); if (v) done(v); });
    veil.addEventListener("click", (e) => { if (performance.now() - veil.born < 140) return; if (e.target === veil || e.target.closest("[data-o]")) veil.remove(); });
    hears($(".heard", box), said, () => done(clean));
  }
  /** The telephone reminds her of what comes next. */
  function remind(id) {
    wake();
    const e = S.diary.find((x) => x.id === id) ?? comingUp()[0];
    if (!e) return "";
    const fixed = e.title === W.answers.reminder.title ? W.answers.reminder : null;
    const mins = Math.round((e.at - Date.now()) / 60000);
    const lead = fixed ? "Dans une heure" : e.day || away(e.at) !== 0 ? cap(dayWord(e.at)) + (e.day ? "" : `, à ${hour(e.at)}`) : mins <= 0 ? "C’est l’heure" : mins < 50 ? `Dans ${mins} minutes` : mins < 90 ? "Dans une heure" : `Aujourd’hui, à ${hour(e.at)}`;
    closeSheets();
    hush();
    sfx.arrives();
    const p = e.who && who(e.who);
    const veil = sheet(`<span class="bell">${I.bell}</span><p class="sub">${esc(lead)}</p><h2 style="justify-content:center"><span>${esc(e.title)}</span></h2>${p ? face(p, "big") : ""}<div class="row" style="align-self:stretch"><button class="key ink" data-o="close">D’accord</button></div>`, "mid");
    veil.firstElementChild.classList.add("center");
    veil.addEventListener("click", (ev) => { if (performance.now() - veil.born < 140) return; if (ev.target.closest("[data-o]")) { hush(); dismiss(veil); } });
    setTimeout(() => say(fixed ? fixed.text : `${lead} : ${e.title}.`, { clip: fixed?.clip, g: "f" }), 250);
    return e.title;
  }

  // --- what the control desk sends ------------------------------------------------------------------------------------------------
  function toast(p, text) {
    for (const old of phone.querySelectorAll(".toast")) old.remove();
    const el = node(`<button class="toast" data-a="person" data-id="${p.id}">${face(p)}<span class="txt"><b>${esc(p.name)}</b>${esc(text)}</span>${I.next}</button>`);
    phone.append(el);
    setTimeout(() => dismiss(el), 6000);
  }
  /** Somebody writes to her. item: { text } or { many, brief }, and photo, voice, clip, gist, asks, quick, plan, confirms, key. */
  function receive(id, item) {
    wake();
    const p = who(id);
    const list = thread(id);
    const now = Date.now();
    const texts = item.many ?? [item.text ?? ""];
    const batch = item.many && item.brief ? "b" + ++S.seq : undefined;
    if (batch) S.briefs[batch] = { text: item.brief, clip: item.clip, open: false };
    let last;
    texts.forEach((text, k) => { last = { me: false, at: new Date(now + k * 1000), text, unread: true, batch }; list.push(last); });
    if (!item.many) Object.assign(last, { photo: item.photo, voice: item.voice, clip: item.clip });
    Object.assign(last, { gist: item.gist, asks: item.asks, quick: item.quick, key: item.key });
    if (item.plan) last.plan = addEvent({ ...item.plan, who: id, src: item.voice ? "d’après son message vocal" : "d’après son message" });
    if (item.confirms) { const e = S.diary.find((x) => x.key === item.confirms); if (e) { e.ok = true; e.isNew = true; last.plan = e.id; } }
    sfx.arrives();
    const t = top();
    if (t?.kind === "person" && t.id === id && !sheetOpen()) { t.arrive(); return; }
    // The line on her home thinks for a moment before it says what the message is about.
    S.thinking[id] = true;
    setTimeout(() => { delete S.thinking[id]; drawHome(); }, 750);
    if (t || sheetOpen()) toast(p, item.photo ? "vous envoie une photo" : item.voice ? "vous a laissé un message" : "vous a écrit");
    redraw();
    drawHome(true); // who has just written is at the top of her home
  }
  /** A number nobody knows: her telephone does not ring, and shows nothing. */
  const stranger = () => "Numéro inconnu : son téléphone n’a pas sonné, et ne lui montre rien.";

  // --- the first screen ----------------------------------------------------------------------------------------------------------
  function lock() {
    const now = new Date();
    phone.append(node(`<button class="lock" data-a="wake"><span class="clock">${digits(now)}</span><span>${cap(date(now))}</span><span class="tap">Touchez l’écran</span><span class="note">Démonstration : les personnes, les photos et les voix sont inventées.</span></button>`));
  }
  function wake() { dismiss($(".lock:not(.bye)")); }

  // --- her finger ---------------------------------------------------------------------------------------------------------------------
  const act = {
    wake,
    home: goHome,
    person: (d) => go(personPage(d.id)),
    contacts: () => go(contactsPage()),
    photos: (d) => go(photosPage(d.of)),
    diary: () => go(diaryPage()),
    ask,
    "music-off": () => music(false),
    call: (d) => callOut(d.id),
    reply: (d) => compose(d.id),
    quick: (d) => compose(d.id, { text: d.text }),
    "leave-word": (d) => { endCall(); go(personPage(d.id)); compose(d.id, { absent: true }); },
    "pick-up": live,
    "hang-up": () => hangUp(false),
    "close-lamp": () => dismiss($(".lamp")),
    "add-event": addBySaying,
    event: (d) => eventSheet(d.id),
    letter: (d) => { const list = $(".list", top().el); const h = list.querySelector(`[data-l="${d.l}"]`); if (h) list.scrollTop = h.offsetTop; },
    shot: (d) => view(top().all, +d.i),
    photo: (d) => { const t = top(); const all = shotsOf(t.id).reverse(); const m = thread(t.id)[+d.i]; view(all, Math.max(0, all.findIndex((s) => s.m === m))); },
    unfold: (d) => { const b = S.briefs[d.b]; b.open = !b.open; top().draw(); },
    "hear-brief": (d, el) => { const b = S.briefs[d.b]; const box = el.closest(".brief"); if (box.classList.contains("reading")) return hush(); say(b.text, { clip: b.clip, g: "f", done: () => box.classList.remove("reading") }); box.classList.add("reading"); },
    listen: (d, el) => {
      const t = top();
      if (el.classList.contains("reading")) return hush();
      sayMessage(t.id, thread(t.id)[+d.i], () => el.classList.remove("reading"));
      el.classList.add("reading");
    },
  };
  phone.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || !phone.contains(b)) return;
    if (performance.now() < quiet && !b.closest(".call, .lock")) return;
    const f = act[b.dataset.a];
    if (!f) return;
    if (b.closest(".toast")) b.closest(".toast").remove();
    if (b.closest(".veil")) b.closest(".veil").remove();
    f(b.dataset, b);
  });

  // --- how the telephone sits in the window: the whole screen of a telephone, a framed telephone elsewhere ------------------------------
  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const root = document.documentElement;
    const bare = /[?&]regie=0/.test(location.search);
    const full = w < 600;
    const docked = !bare && !full && w >= 860;
    const strip = !docked && !bare ? 32 : 0;
    const k = full ? 1 : Math.max(0.4, Math.min(1.2, (h - strip - 40) / 844, (w - (docked ? 384 : 0) - 40) / 390));
    root.style.setProperty("--h", h + "px");
    root.style.setProperty("--k", String(Math.round(k * 1000) / 1000));
    document.body.classList.toggle("full", full);
    document.body.classList.toggle("docked", docked);
    document.body.classList.toggle("bare", bare);
  }
  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", () => setTimeout(layout, 250));
  layout();

  /** Fetches the pictures ahead, the light ones first, two at a time: on a slow line nothing is waited for when it is needed. */
  function warm() {
    const faces = W.people.filter((p) => p.photo);
    const list = [
      ...faces.map((p) => `img/${p.id}_s.jpg`),
      ...Object.values(W.ready).flat().filter((x) => x.photo).map((x) => `img/p-${x.photo}_m.jpg`),
      ...Object.keys(W.photos).map((k) => `img/p-${k}_s.jpg`),
      ...faces.filter((p) => W.lines[p.id]).map((p) => `img/${p.id}_b.jpg`),
      ...Object.keys(W.photos).map((k) => `img/p-${k}_m.jpg`),
      ...faces.filter((p) => !W.lines[p.id]).map((p) => `img/${p.id}_b.jpg`),
    ];
    const kept = [];
    const next = () => {
      const src = list.shift();
      if (!src) return;
      const im = new Image();
      kept.push(im);
      im.onload = im.onerror = () => setTimeout(next, 20);
      im.src = src;
    };
    next();
    next();
  }

  function reset() {
    if (S?.call) endCall();
    hush();
    try { tune.pause(); } catch { /* nothing was playing */ }
    const keep = S ? { voices: S.voices, answer: S.answer } : {};
    for (const el of phone.querySelectorAll(".veil, .viewer, .lamp, .toast, .call, .lock")) el.remove();
    pages.innerHTML = "";
    home.classList.remove("under");
    fresh();
    Object.assign(S, keep);
    buildHome();
    drawHome(true);
    lock();
  }
  reset();
  warm();

  window.PHONE = {
    get state() { return S; },
    world: W,
    who, face, esc, plain, tidy,
    receive, ring: ringIn, giveUp: missed, stranger, remind, reset, wake,
    familyAdds: (o) => { wake(); const id = addEvent({ ...o, src: "ajouté par Catherine" }); redraw(); return id; },
    set: (k, v) => { S[k] = v; if (k === "voices" && v === "mute") { hush(); try { tune.pause(); } catch { /* nothing was playing */ } } },
    listen: (fn) => { tell = fn; },
    go: { home: goHome, person: (id) => go(personPage(id)), diary: () => go(diaryPage()), photos: (of) => go(photosPage(of)), contacts: (q) => go(contactsPage(q)) },
    understands,
  };
})();
