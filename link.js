// The telephone in real conditions: when this page is served by serveur.py, the control desk is on
// another screen (a computer on the same network). The telephone shows nothing but itself, does what
// the desk sends, and tells the desk what she does. Served from anywhere else, this file does nothing.
"use strict";
(() => {
  if (!document.documentElement.classList.contains("linked") || !window.EventSource) return;
  const T = window.PHONE;
  const tell = (event) => fetch("to-desk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(event), keepalive: true }).catch(() => {});

  // what she does, in a sentence, as the desk beside the telephone would have shown it
  T.listen((text) => tell(text ? { type: "note", text } : { type: "said", said: T.state.said }));

  // what the desk may ask of the telephone, and nothing else
  const DO = {
    receive: (m) => T.receive(m.id, m.item),
    ring: (m) => { if (!T.ring(m.id, m.says)) tell({ type: "note", text: "Un appel est déjà en cours." }); },
    giveUp: () => T.giveUp(),
    stranger: () => T.stranger(),
    wishes: () => T.wishes(),
    remind: () => { const title = T.remind(); tell({ type: "note", text: title ? `Rappel : ${title}.` : "Rien à venir dans son agenda." }); },
    remindAsked: () => T.remindAsked(),
    ask: (m) => T.ask(m.text),
    familyAdds: (m) => T.familyAdds(m.o),
    set: (m) => T.set(m.k, m.v),
    reset: () => T.reset(),
  };
  const desk = new EventSource("events?role=phone"); // comes back by itself when the network does
  desk.onmessage = (e) => {
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    const act = DO[m.do];
    if (!act || !T.world.byId[m.id ?? "catherine"]) return;
    try { act(m); } catch (err) { tell({ type: "note", text: `Le téléphone n’a pas pu le faire : ${err.message}` }); }
  };

  // on the table, her telephone stays lit while it is being tried (where the browser allows it)
  let awake = null;
  const stay = () => { if (navigator.wakeLock && !awake && document.visibilityState === "visible") navigator.wakeLock.request("screen").then((w) => { awake = w; w.addEventListener("release", () => { awake = null; }); }).catch(() => {}); };
  document.addEventListener("pointerdown", stay, { passive: true });
  document.addEventListener("visibilitychange", stay);
})();
