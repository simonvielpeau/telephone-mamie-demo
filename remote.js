// The control desk on its own page (regie.html, served by serveur.py): the telephone is on another
// screen. This stands in for the telephone the desk usually has beside it: the same names, but each
// thing asked is sent over the network, and what she does there comes back as a line of the log.
"use strict";
(() => {
  const W = window.WORLD;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plain = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const who = (id) => W.byId[id];
  const TINTS = ["#3f6470", "#7b4f66", "#6f6a3a", "#9c6247", "#5f5a7a", "#7a5a40"];
  const tint = (p) => TINTS[[...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];
  const initial = (p) => p.name.replace(/^M\. /, "").trim().charAt(0).toUpperCase();
  const face = (p, cls = "") => (p.members ? `<span class="faces ${cls}">${p.members.slice(0, 3).map((id) => `<img src="img/${id}_s.jpg" alt="">`).join("")}</span>` : p.photo ? `<img class="face ${cls}" src="img/${p.id}_s.jpg" alt="">` : `<span class="face ${cls}" style="--tint:${tint(p)}">${esc(initial(p))}</span>`);

  let hear = () => {}; // the desk listens here
  const state = { said: "" };
  let phones = 0;

  // what she does, line after line, the latest first
  function journal(text, mine) {
    const now = new Date();
    const row = document.createElement("p");
    row.className = mine ? "mine" : "";
    row.innerHTML = `<time>${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}</time><span>${esc(text)}</span>`;
    const box = $("journal");
    box.prepend(row);
    while (box.children.length > 60) box.lastChild.remove();
  }
  function status() {
    $("status").className = phones ? "on" : "";
    $("status").textContent = phones ? (phones > 1 ? `${phones} téléphones reliés` : "Téléphone relié") : "Aucun téléphone relié";
    $("how").hidden = phones > 0;
  }
  const send = (o, label) => {
    if (label) journal(label, true);
    return fetch("to-phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) })
      .then((r) => r.json())
      .then((x) => { if (!x.phones) hear("Aucun téléphone n’est relié : ouvrez l’adresse sur l’iPhone."); })
      .catch(() => hear("Le serveur ne répond plus : relancez serveur.py."));
  };
  const name = (id) => who(id)?.name ?? id;

  window.PHONE = {
    world: W, state, who, face, esc, plain,
    receive: (id, item) => send({ do: "receive", id, item }, `${name(id)} : ${item.label ? item.label.toLowerCase() : item.photo ? "une photo" : item.voice ? "un message vocal" : item.many ? `${item.many.length} messages` : `« ${item.text} »`}`),
    ring: (id, says) => { send({ do: "ring", id, says }, `${name(id)} appelle`); return true; },
    giveUp: () => send({ do: "giveUp" }, "L’appel s’arrête de sonner"),
    stranger: () => { send({ do: "stranger" }, "Un inconnu a appelé et laissé un message"); return ""; },
    wishes: () => send({ do: "wishes" }, "23 vœux de bonne année"),
    remind: () => { send({ do: "remind" }, "Un rappel de l’agenda"); return "demandé au téléphone"; },
    remindAsked: () => send({ do: "remindAsked" }, "Le rappel de la tarte sonne"),
    ask: (text) => send({ do: "ask", text }, `Elle demande : « ${text} »`),
    familyAdds: (o) => send({ do: "familyAdds", o }, `Dans son agenda : ${o.title}`),
    set: (k, v) => { if (k === "said") state.said = v; send({ do: "set", k, v }); },
    reset: () => send({ do: "reset" }, "Tout recommence"),
    listen: (fn) => { hear = fn; },
  };

  const from = new EventSource("events?role=desk");
  from.onmessage = (e) => {
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    if (m.type === "phones") { phones = m.n; status(); }
    else if (m.type === "note" && m.text) { journal(m.text); hear(m.text); }
    else if (m.type === "said") { state.said = m.said ?? ""; hear(""); }
  };
  let served = false; // has serveur.py ever answered? Opened from anywhere else, this page says what it needs
  from.onerror = () => { phones = 0; status(); if (served) $("status").textContent = "Le serveur ne répond plus : relancez serveur.py"; };

  // where the telephone finds this page: the address to type, and the same as a code to point the camera at
  fetch("hello").then((r) => r.json()).then((h) => {
    served = true;
    phones = h.phones;
    status();
    const urls = h.urls ?? [];
    $("urls").innerHTML = urls.map((u) => `<code>${esc(u)}</code>`).join("<span>ou</span>") || "<span>Reliez cet ordinateur au Wi-Fi, puis relancez serveur.py.</span>";
    if (urls[0] && window.qrcode) {
      const q = window.qrcode(0, "M");
      q.addData(urls[0]);
      q.make();
      $("qr").innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
    }
  }).catch(() => { $("status").textContent = "Cette page a besoin de serveur.py : lancez-le sur cet ordinateur"; });
})();
