// The control desk of the demonstration. Whatever reaches her telephone is sent from here, by hand:
// a message with the words one wants, a photograph, a voice message, a call from any of her contacts.
"use strict";
(() => {
  const T = window.PHONE;
  const W = T.world;
  const desk = document.getElementById("desk");
  const { esc, plain, face, who } = T;
  const $ = (s) => desk.querySelector(s);
  let cur = "gilbert";
  let tab = "message";
  let shot = "caramel";

  const IN_ONE = [
    ["Gilbert pose une question", () => T.receive("gilbert", W.ready.gilbert[0])],
    ["Catherine : trois messages", () => T.receive("catherine", W.ready.catherine[0])],
    ["Jeanne envoie une photo", () => T.receive("jeanne", W.ready.jeanne[0])],
    ["Jeanne laisse un message vocal", () => T.receive("jeanne", W.ready.jeanne[1])],
    ["Monique veut qu’on l’appelle", () => T.receive("monique", W.ready.monique[0])],
    ["Le coiffeur confirme", () => T.receive("coiffure", W.ready.coiffure[0])],
    ["Jeanne appelle", () => T.ring("jeanne")],
    ["Un rappel de l’agenda", () => T.remind()],
  ];
  // What the telephone understands by itself: each of these shows one of its ways of helping.
  const UNDERSTOOD = [
    ["La famille : 26 messages d’un coup", () => T.receive("famille", W.ready.famille[0])],
    ["23 vœux de bonne année", () => T.wishes()],
    ["Un colis arrive demain", () => T.receive("livraison", W.ready.livraison[0])],
    ["Un inconnu a laissé un message", () => T.stranger()],
    ["Catherine donne le numéro du plombier", () => T.receive("catherine", W.ready.catherine[2])],
    ["Jeanne demande de sortir la tarte", () => T.receive("jeanne", W.ready.jeanne[3])],
    ["Le rappel de la tarte sonne", () => T.remindAsked()],
    ["Alain, de la chorale, appelle", () => T.ring("alain")],
  ];
  // What she may ask: touching one makes her say it, at « Demander ».
  const ASKS = [
    "Qu’est-ce que Gilbert m’a dit ?", "Retrouve la recette de Monique", "Où sont les clés de la cave ?", "Retenez que mes lunettes sont dans l’entrée",
    "Envoie à Monique la photo du chat", "Montre-moi les photos du jardin", "Cherche la dame de la chorale", "Appelle le fleuriste de la place",
    "Mets la chanson de Trenet sur la mer", "C’est quand, la coiffure ?", "Qu’est-ce que je ne dois pas oublier ?",
  ];
  const dayChoices = () => ["Aujourd’hui", "Demain", ...[2, 3, 4, 5, 6, 7].map((n) => { const d = W.at(n); return `${W.DAYS[d.getDay()]} ${d.getDate()}`; })];

  desk.innerHTML = `
    <h2>Régie <button class="close" data-d="close">Retour au téléphone</button></h2>
    <p class="lead">Rien n’arrive tout seul : ce qui arrive sur son téléphone part d’ici.</p>
    <div class="log" aria-live="polite">Touchez l’écran du téléphone pour le réveiller.</div>

    <h3>En un geste</h3>
    <div class="chips">${IN_ONE.map(([label], i) => `<button class="btn" data-d="one" data-i="${i}">${esc(label)}</button>`).join("")}</div>

    <h3>Ce que le téléphone comprend seul</h3>
    <div class="chips">${UNDERSTOOD.map(([label], i) => `<button class="btn" data-d="understood" data-i="${i}">${esc(label)}</button>`).join("")}</div>

    <h3>Ce qu’elle peut lui demander</h3>
    <div class="chips">${ASKS.map((s, i) => `<button class="btn" data-d="asks" data-i="${i}">${esc(s)}</button>`).join("")}</div>

    <h3>De la part de qui</h3>
    <input type="text" id="d-find" placeholder="Chercher parmi ses ${W.people.length} contacts" autocomplete="off">
    <div class="found"></div>
    <div class="who"></div>

    <h3>Ce qui arrive</h3>
    <div class="tabs">${[["message", "Message"], ["photo", "Photo"], ["vocal", "Vocal"], ["appel", "Appel"]].map(([k, l]) => `<button data-d="tab" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="pane"></div>

    <h3>Son agenda</h3>
    <label for="d-ev">Un rendez-vous ajouté par la famille</label>
    <input type="text" id="d-ev" placeholder="Dîner chez Marcel" autocomplete="off">
    <div class="two" style="margin-top:8px"><select id="d-day">${dayChoices().map((d, i) => `<option value="${i}">${esc(d)}</option>`).join("")}</select><input type="text" id="d-hm" value="19:30" inputmode="numeric" aria-label="Heure"></div>
    <div class="two"><button class="btn wide" data-d="event">Ajouter</button><button class="btn wide" data-d="remind">Faire sonner un rappel</button></div>

    <h3>Ce qu’elle dit</h3>
    <label for="d-said">Sa prochaine phrase au micro (« Répondre », « Demander », « Ajouter »)</label>
    <input type="text" id="d-said" placeholder="Vide : une phrase adaptée est dite à sa place" autocomplete="off">

    <h3>La démonstration</h3>
    <label for="d-voices">Le son</label>
    <select id="d-voices"><option value="all">Voix enregistrées, sinon celle du navigateur</option><option value="browser">Voix du navigateur seulement</option><option value="mute">Muet</option></select>
    <label for="d-answer">Quand c’est elle qui appelle</label>
    <select id="d-answer"><option value="auto">Répondent : Catherine, Gilbert, Monique, Jeanne, Simon, les commerces</option><option value="yes">Tout le monde répond</option><option value="no">Personne ne répond</option></select>
    <button class="btn wide" data-d="reset">Tout recommencer</button>
    <p class="foot">Pour montrer le téléphone seul, sans cette régie : ajoutez <b>?regie=0</b> à l’adresse.</p>`;

  function log(text) { $(".log").textContent = text; }
  T.listen((text) => { if (text) log(text); else $("#d-said").value = T.state.said; });

  /** On a small screen the desk covers the telephone: it goes away, then the thing happens. */
  function fire(fn) {
    const covered = !document.body.classList.contains("docked");
    document.body.classList.remove("desk-open");
    if (covered) setTimeout(fn, 900); else fn();
  }

  function drawWho() {
    const p = who(cur);
    $(".who").innerHTML = `${face(p)}<div><b>${esc(p.name)}</b><span>${esc(p.rel || (p.g === "s" ? "un commerce, un service" : "dans son carnet"))}${p.photo || p.members ? "" : " · sans photo"}</span></div>`;
  }
  function drawFound() {
    const q = plain($("#d-find").value);
    const list = q ? W.people.filter((p) => plain(p.name).includes(q) || plain(p.rel ?? "").includes(q)).slice(0, 8) : W.close;
    $(".found").innerHTML = list.map((p) => `<button data-d="pick" data-id="${p.id}">${face(p)}<span>${esc(p.name)}${p.rel ? ` · ${esc(p.rel)}` : ""}</span></button>`).join("") || `<span style="padding:6px 8px;color:#a89a82">Personne à ce nom.</span>`;
  }
  function drawPane() {
    for (const b of desk.querySelectorAll(".tabs button")) b.classList.toggle("on", b.dataset.k === tab);
    const p = who(cur);
    const ready = W.ready[cur] ?? [];
    const pane = $(".pane");
    if (tab === "message") {
      pane.innerHTML = `
        ${ready.length ? `<label>Messages prêts de ${esc(p.name)}</label><div class="chips">${ready.map((r, i) => `<button class="btn" data-d="ready" data-i="${i}">${esc(r.label)}</button>`).join("")}</div>` : ""}
        <label for="d-text">${ready.length ? "Ou écrivez" : "Écrivez"} le message. Une ligne par message : plusieurs lignes arrivent ensemble.</label>
        <textarea id="d-text" placeholder="Tu viens déjeuner dimanche ?"></textarea>
        <label for="d-asks">Ce que le téléphone y voit</label>
        <select id="d-asks"><option value="">Rien de particulier</option><option value="answer">Une question : il propose deux réponses</option><option value="call">${esc(p.name)} aimerait qu’elle l’appelle</option></select>
        <div class="two" id="d-quick" hidden style="margin-top:8px"><input type="text" id="d-q1" value="Oui" aria-label="Première réponse proposée"><input type="text" id="d-q2" value="Non" aria-label="Seconde réponse proposée"></div>
        <label for="d-brief">En bref, pour plusieurs messages (le résumé qu’elle lit d’abord)</label>
        <input type="text" id="d-brief" placeholder="Facultatif" autocomplete="off">
        <button class="btn main wide" data-d="send">Envoyer sur son téléphone</button>`;
    } else if (tab === "photo") {
      pane.innerHTML = `
        <label>La photo</label>
        <div class="pick">${Object.keys(W.photos).map((k) => `<button data-d="shot" data-k="${k}" class="${k === shot ? "on" : ""}" title="${esc(W.photos[k])}"><img src="img/p-${k}_s.jpg" width="240" height="240" alt="${esc(W.photos[k])}" loading="lazy"></button>`).join("")}</div>
        <label for="d-cap">Les mots qui l’accompagnent</label>
        <input type="text" id="d-cap" placeholder="Regarde !" autocomplete="off">
        <button class="btn main wide" data-d="send-photo">Envoyer la photo</button>`;
    } else if (tab === "vocal") {
      pane.innerHTML = `
        <label for="d-vocal">Ce que dit le message vocal de ${esc(p.name)} (dit par la voix du navigateur, et écrit pour elle)</label>
        <textarea id="d-vocal" placeholder="Coucou, c’est moi. Rappelle-moi quand tu peux."></textarea>
        <button class="btn main wide" data-d="send-vocal">Envoyer le message vocal</button>`;
    } else if (p.members) {
      pane.innerHTML = `<p class="lead" style="margin-top:10px">Plusieurs personnes à la fois ne l’appellent pas : choisissez l’une d’elles.</p>`;
    } else {
      const line = W.lines[cur];
      pane.innerHTML = `
        <label for="d-says">Ce que dit ${esc(p.name)} quand elle décroche${line?.clip ? " (voix enregistrée si vous ne changez rien)" : " (voix du navigateur)"}</label>
        <textarea id="d-says" placeholder="Allô ? C’est moi. Je voulais prendre de tes nouvelles.">${esc(line?.says ?? "")}</textarea>
        <div class="two"><button class="btn main wide" data-d="ring">Faire sonner</button><button class="btn wide" data-d="give-up">Arrêter de sonner</button></div>`;
    }
  }

  desk.addEventListener("input", (e) => {
    const id = e.target.id;
    if (id === "d-find") drawFound();
    else if (id === "d-said") T.set("said", e.target.value.trim());
    else if (id === "d-voices") T.set("voices", e.target.value);
    else if (id === "d-answer") T.set("answer", e.target.value);
    else if (id === "d-asks") $("#d-quick").hidden = e.target.value !== "answer";
    else if (id === "d-says") T.set("callSays", e.target.value.trim() === (W.lines[cur]?.says ?? "") ? null : { id: cur, text: e.target.value.trim() });
  });
  desk.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    const p = who(cur);
    switch (b.dataset.d) {
      case "close": document.body.classList.remove("desk-open"); break;
      case "one": fire(IN_ONE[+b.dataset.i][1]); log(IN_ONE[+b.dataset.i][0] + "."); break;
      case "understood": log(UNDERSTOOD[+b.dataset.i][0] + "."); fire(() => { const said = UNDERSTOOD[+b.dataset.i][1](); if (typeof said === "string" && said) log(said); }); break;
      case "asks": fire(() => T.ask(ASKS[+b.dataset.i])); log(`Elle demande : « ${ASKS[+b.dataset.i]} »`); break;
      case "pick": cur = b.dataset.id; T.set("callSays", null); $("#d-find").value = ""; drawFound(); drawWho(); drawPane(); break;
      case "tab": tab = b.dataset.k; drawPane(); break;
      case "shot": shot = b.dataset.k; for (const x of desk.querySelectorAll(".pick button")) x.classList.toggle("on", x.dataset.k === shot); break;
      case "ready": { const r = W.ready[cur][+b.dataset.i]; fire(() => T.receive(cur, r)); log(`${p.name} : ${r.label.toLowerCase()}.`); break; }
      case "send": {
        const lines = $("#d-text").value.split("\n").map((s) => s.trim()).filter(Boolean);
        if (!lines.length) return log("Écrivez d’abord le message.");
        const asks = $("#d-asks").value;
        const item = lines.length > 1 ? { many: lines, brief: $("#d-brief").value.trim() || undefined } : { text: lines[0] };
        if (asks) item.asks = asks;
        if (asks === "answer") item.quick = [$("#d-q1").value.trim() || "Oui", $("#d-q2").value.trim() || "Non"];
        fire(() => T.receive(cur, item));
        log(`${p.name} lui écrit${lines.length > 1 ? ` ${lines.length} messages` : ""}.`);
        $("#d-text").value = "";
        $("#d-brief").value = "";
        break;
      }
      case "send-photo": { const text = $("#d-cap").value.trim(); fire(() => T.receive(cur, { text, photo: shot })); log(`${p.name} lui envoie une photo.`); break; }
      case "send-vocal": {
        const text = $("#d-vocal").value.trim();
        if (!text) return log("Écrivez d’abord ce que dit le message.");
        fire(() => T.receive(cur, { text, voice: { secs: Math.max(3, Math.round(text.length / 14)) } }));
        log(`${p.name} lui laisse un message vocal.`);
        break;
      }
      case "ring": { const says = $("#d-says").value.trim(); fire(() => { if (!T.ring(cur, says)) log("Un appel est déjà en cours."); }); break; }
      case "give-up": T.giveUp(); break;
      case "event": {
        const title = $("#d-ev").value.trim();
        if (!title) return log("Donnez un nom au rendez-vous.");
        const hm = /^\d{1,2}[:h]\d{2}$/.test($("#d-hm").value.trim()) ? $("#d-hm").value.trim().replace("h", ":") : null;
        fire(() => T.familyAdds({ day: +$("#d-day").value, hm, title }));
        log(`« ${title} » est dans son agenda.`);
        $("#d-ev").value = "";
        break;
      }
      case "remind": fire(() => { const t = T.remind(); log(t ? `Rappel : ${t}.` : "Rien à venir dans son agenda."); }); break;
      case "reset": T.reset(); cur = who(cur) && W.people.includes(who(cur)) ? cur : "gilbert"; $("#d-said").value = ""; drawFound(); drawWho(); drawPane(); log("Tout est remis comme au début."); break;
    }
  });
  document.getElementById("desk-open").addEventListener("click", () => document.body.classList.add("desk-open"));

  drawFound();
  drawWho();
  drawPane();
})();
