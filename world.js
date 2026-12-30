// Her world, for the demonstration. Everybody here is invented, and so are their photographs and voices.
// Nothing in it is drawn at random: the same list, the same messages, every time.
"use strict";
(() => {
  const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  /** at(-3, "18:40"): three days ago, at 18:40. */
  const at = (days, hm = "12:00") => {
    const [h, m] = hm.split(":").map(Number);
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d;
  };
  /** How many days until the next day of that name; never today. */
  const until = (name) => (DAYS.indexOf(name) - new Date().getDay() + 7) % 7 || 7;
  const dayOf = (days) => DAYS[at(days).getDay()];
  /** « dimanche 10 janvier » */
  const dateOf = (days) => { const d = at(days); return `${DAYS[d.getDay()]} ${d.getDate()}${d.getDate() === 1 ? "er" : ""} ${MONTHS[d.getMonth()]}`; };

  // --- people -------------------------------------------------------------------------------------
  // g: "f" a woman, "m" a man, "s" a shop or an office, "g" several people at once. Her messages are
  // read by a voice of the same kind. `memo`: what the telephone recalls of somebody she seldom sees.
  const P = (id, name, rel, g, more = {}) => ({ id, name, rel, g, ...more });
  const close = [
    P("catherine", "Catherine", "votre fille", "f", { photo: 1, said: ["ma fille"] }),
    P("marcel", "Marcel", "votre fils", "m", { photo: 1, said: ["mon fils"] }),
    P("gilbert", "Gilbert", "votre frère", "m", { photo: 1, said: ["mon frere"] }),
    P("jeanne", "Jeanne", "votre petite-fille", "f", { photo: 1, said: ["ma petite-fille", "ma petite fille", "la petite"] }),
    P("simon", "Simon", "votre petit-fils", "m", { photo: 1, said: ["mon petit-fils", "mon petit fils"] }),
    P("isabelle", "Isabelle", "votre belle-fille", "f", { photo: 1, said: ["ma belle-fille", "ma belle fille"] }),
    P("helene", "Hélène", "votre sœur", "f", { photo: 1, said: ["ma soeur"] }),
    P("bernard", "Bernard", "votre gendre", "m", { photo: 1, said: ["mon gendre"] }),
    P("monique", "Monique", "votre amie", "f"), // no photograph: her card carries her initial
    P("josette", "Josette", "votre amie", "f", { photo: 1 }),
    P("paul", "Paul", "votre neveu", "m", { photo: 1, said: ["mon neveu"] }),
    P("lucien", "Lucien", "votre voisin", "m", { said: ["le voisin", "mon voisin"] }),
  ];
  close.forEach((p) => (p.fav = 1));
  const FAMILY = ["catherine", "marcel", "gilbert", "jeanne", "simon", "isabelle", "bernard", "paul"];
  const others = [
    P("paulette", "Paulette", "votre cousine", "f", { said: ["ma cousine"] }),
    P("alain", "Alain Duval", "de la chorale", "m", { memo: "Il vous a invitée à la répétition de jeudi. Vous n’avez pas encore répondu." }),
    P("arlette", "Arlette Fontaine", "de la chorale", "f", { memo: "Elle vous a invitée au concert de la chorale. Vous avez répondu que vous viendriez." }),
    P("coiffure", "Coiffure Martine", "salon de coiffure", "s", { said: ["le coiffeur", "la coiffeuse", "coiffeur", "coiffure"], open: "Ouvert du mardi au samedi, de 9 h à 18 h 30." }),
    P("mairie", "Mairie", "", "s", { said: ["la mairie"], open: "Ouverte du lundi au vendredi, de 9 h à 12 h et de 14 h à 17 h." }),
    P("taxi", "Taxi Leroy", "", "s", { said: ["le taxi", "un taxi"], open: "Répond tous les jours, de 6 h à 22 h." }),
    P("boulangerie", "Boulangerie Dupain", "", "s", { said: ["la boulangerie", "le boulanger"], open: "Ouverte du mardi au dimanche, de 7 h à 19 h 30." }),
    P("club", "Club de belote", "", "s", { said: ["le club"] }),
    P("livraison", "Livraison de colis", "un service", "s"),
    P("famille", "La famille", `${FAMILY.length} personnes`, "g", { members: FAMILY, said: ["la famille", "toute la famille", "ma famille", "tout le monde"] }),
  ];
  // The rest of her address book: 300 people in all, most of them a name and nothing else.
  const WOMEN = ["Jacqueline", "Odette", "Simone", "Yvette", "Denise", "Ginette", "Colette", "Huguette", "Marcelle", "Lucienne", "Raymonde", "Andrée", "Suzanne", "Germaine", "Madeleine", "Thérèse", "Bernadette", "Josiane", "Arlette", "Éliane", "Micheline", "Nicole", "Françoise", "Danielle", "Annie", "Christiane", "Geneviève", "Liliane", "Renée", "Solange"];
  const MEN = ["André", "Michel", "Roger", "René", "Claude", "Jacques", "Pierre", "Henri", "Robert", "Georges", "Louis", "Maurice", "Raymond", "Daniel", "Guy", "Yves", "Alain", "Gérard", "Christian", "Serge", "Francis", "Fernand", "Albert", "Émile", "Léon", "Gaston", "Noël", "Marius", "Armand", "Edmond"];
  const NAMES = ["Aubert", "Barbier", "Benoît", "Berger", "Blanchard", "Bonnet", "Boucher", "Boyer", "Brunet", "Caron", "Chevalier", "Colin", "Deschamps", "Dubois", "Dufour", "Dumas", "Dumont", "Dupuis", "Durand", "Duval", "Fabre", "Faure", "Fleury", "Fontaine", "Fournier", "Gaillard", "Garnier", "Gauthier", "Girard", "Giraud", "Guérin", "Huet", "Joly", "Lacroix", "Lambert", "Langlois", "Lebrun", "Leclerc", "Lefebvre", "Legrand", "Lemaire", "Lemoine", "Marchand", "Masson", "Mercier", "Meunier", "Moreau", "Morin", "Moulin", "Perrin", "Picard", "Poirier", "Renard", "Rivière", "Rousseau", "Roussel", "Royer", "Tessier", "Vasseur", "Vidal"];
  const TIES = { 4: "du club de belote", 9: "de la chorale", 13: "du quartier", 17: "du club de belote", 22: "de la paroisse" };
  const book = [];
  const taken = new Set(others.map((p) => p.name));
  for (let i = 0; book.length < 300 - close.length - others.length && i < 20000; i++) {
    const woman = i % 5 !== 2 && i % 5 !== 4; // three women for two men
    const firsts = woman ? WOMEN : MEN;
    const name = `${firsts[(i * 7 + 3) % firsts.length]} ${NAMES[(i * 13 + 5 + Math.floor(i / 60) * 7) % NAMES.length]}`;
    if (taken.has(name)) continue;
    taken.add(name);
    book.push(P(`c${book.length + 1}`, name, TIES[i % 26] ?? "", woman ? "f" : "m"));
  }
  const people = [...close, ...others, ...book];

  // Not in her address book. A number that called her, which the telephone found in the directory;
  // and shops it can find when she asks for them: once called, they are kept as « le fleuriste ».
  const unknown = {
    p: P("cordonnerie", "Cordonnerie du Marché", "02 61 91 12 34 · trouvé dans l’annuaire", "s", { stranger: 1 }),
    text: "Bonjour madame, c’est la cordonnerie du Marché. Vos chaussures sont prêtes. Vous pouvez passer quand vous voulez, on ferme à 18 h 30. Bonne journée.",
    voice: { clip: "v-cordonnerie", secs: 8 },
    gist: "a appelé : vos chaussures sont prêtes.",
  };
  const directory = [
    { keys: ["fleuriste", "fleurs", "bouquet"], p: P("fleuriste", "Au Jardin de Flore", "le fleuriste", "s", { where: "fleuriste, place du Marché", open: "Ouvert du mardi au dimanche, de 9 h à 19 h.", clip: "f-fleuriste", said: ["le fleuriste", "la fleuriste", "fleuriste"] }) },
    { keys: ["librairie", "libraire"], p: P("librairie", "Librairie des Halles", "la librairie", "s", { where: "librairie, rue des Halles", open: "Ouverte du mardi au samedi, de 10 h à 19 h.", said: ["la librairie", "le libraire", "librairie"] }) },
    { keys: ["garage", "garagiste"], p: P("garage", "Garage Lemoine", "le garage", "s", { where: "garage, avenue de la Gare", open: "Ouvert du lundi au vendredi, de 8 h à 18 h.", said: ["le garage", "le garagiste", "garage"] }) },
  ];
  const byId = Object.fromEntries([...people, unknown.p, ...directory.map((d) => d.p)].map((p) => [p.id, p]));

  // --- photographs --------------------------------------------------------------------------------
  // What the telephone says is on each one; the words she could use to ask for it; how they sort themselves.
  const photos = {
    caramel: "un chiot couleur sable, en laisse, sur un chemin couvert de feuilles d’automne",
    montagne: "une montagne enneigée, vue d’un balcon, sous un ciel bleu",
    neige: "un jardin sous la neige, avec un nichoir",
    sapin: "un sapin de Noël décoré, dans un salon",
    dessin: "un dessin d’enfant : une maison, un grand soleil et des fleurs",
    tarte: "une tarte aux fruits rouges sur une table de cuisine",
    chat: "un chat tigré endormi sur un fauteuil",
    plage: "une plage à marée basse, au coucher du soleil",
    tomates: "un panier de tomates dans un potager",
    table: "une grande table dressée dans un jardin, avec une nappe à carreaux",
    lupins: "des lupins violets et roses dans un pré",
    pivoines: "un bouquet de pivoines roses dans une cuisine",
  };
  const tags = {
    caramel: "chien chiot caramel animal animaux promenade automne",
    montagne: "montagne neige hiver vacances chalet vue",
    neige: "neige jardin hiver nichoir",
    sapin: "sapin noel fete fetes salon hiver",
    dessin: "dessin dessins enfant enfants maison soleil",
    tarte: "tarte gateau dessert cuisine recette repas",
    chat: "chat minette animal animaux fauteuil",
    plage: "plage mer bretagne vacances ete soleil",
    tomates: "tomates jardin potager legumes recolte ete",
    table: "table repas dejeuner jardin famille ete",
    lupins: "lupins fleurs jardin pre printemps",
    pivoines: "pivoines fleurs bouquet jardin",
  };
  const albums = [
    { key: "jardin", title: "Le jardin", has: ["tomates", "lupins", "pivoines", "neige"] },
    { key: "animaux", title: "Les animaux", has: ["caramel", "chat"] },
    { key: "table", title: "À table", has: ["table", "tarte"] },
    { key: "noel", title: "Noël et l’hiver", has: ["sapin", "neige", "montagne"] },
    { key: "vacances", title: "Les vacances", has: ["plage", "montagne"] },
    { key: "dessins", title: "Les dessins", has: ["dessin"] },
  ];

  // --- what was said before today -------------------------------------------------------------------
  const they = (days, hm, text, more) => ({ me: false, at: at(days, hm), text, ...more });
  const she = (days, hm, text) => ({ me: true, at: at(days, hm), text });
  const call = (days, hm, kind, mins, note) => ({ me: kind === "out", at: at(days, hm), call: { kind, secs: mins * 60, note } });
  const threads = () => {
    const t = {
      catherine: [
        they(-6, "19:10", "Bien rentrés maman. Merci pour ce Noël, c’était parfait."), she(-6, "19:25", "Merci à vous d’être venus. Embrasse les enfants."),
        they(-4, "12:05", `Je t’ai commandé tes chaussons, ils arrivent ${dayOf(2)}.`), she(-4, "12:30", "Merci ma chérie."),
        call(-3, "17:40", "in", 12, "Elle a parlé du réveillon et des chaussons commandés."),
        they(-2, "18:02", "La voisine m’a dit que ton rosier a refleuri. Tu m’enverras une photo ?"), she(-2, "18:20", "Je demanderai à Lucien de la prendre."),
        they(-1, "19:12", "Bonne nuit maman. Je t’appelle demain."), she(-1, "19:30", "Bonne nuit ma chérie."),
      ],
      marcel: [
        they(-9, "11:20", "Un dessin de Léa pour toi.", { photo: "dessin" }), she(-9, "11:45", "Il est magnifique. Dis-lui merci."),
        they(-5, "20:15", "Joyeux Noël maman ! Le sapin t’attend l’an prochain.", { photo: "sapin" }), she(-5, "20:40", "Joyeux Noël à tous les quatre."),
        they(-3, "18:40", "Bien arrivés. Il fait un froid de canard ici."), she(-3, "19:00", "Couvrez-vous bien."),
      ],
      gilbert: [
        they(-12, "10:05", "J’ai retrouvé des photos de papa et maman. Je te les apporte."), she(-12, "10:30", "Quelle bonne nouvelle. J’ai hâte de les voir."),
        they(-7, "16:20", "Le garagiste a réparé la voiture. On pourra venir te chercher."),
        they(-3, "19:05", "Bien rentrés. Merci pour le déjeuner, c’était parfait."), she(-3, "19:20", "Avec plaisir. Bonne soirée à vous deux."),
        call(-1, "11:10", "out", 8, "Il a proposé de venir vous chercher ce week-end."),
      ],
      jeanne: [
        they(-135, "15:10", "Coucou de Bretagne !", { photo: "plage" }), she(-135, "15:40", "Que c’est beau. Profite bien."),
        they(-40, "18:05", "Minette a trouvé sa place.", { photo: "chat" }), she(-40, "18:30", "Elle est bien installée."),
        they(-8, "17:25", "Mon examen est bientôt. Pense à moi !"), she(-8, "17:50", "Je croise les doigts, ma chérie."),
        they(-1, "21:02", "Bonne nuit Mamie."),
      ],
      simon: [
        they(-20, "09:40", "Je passe te voir à Noël, promis."), she(-20, "10:02", "Je t’attends, mon grand."),
        they(-2, "18:44", "On est bien arrivés au chalet."), she(-2, "18:50", "Profitez bien. Je vous embrasse tous."),
      ],
      isabelle: [
        they(-200, "14:20", "Les lupins sont en fleur.", { photo: "lupins" }), she(-200, "15:00", "Qu’ils sont beaux."),
        they(-160, "13:05", "La table est prête, on vous attend dimanche.", { photo: "table" }),
        they(-110, "18:30", "La récolte du jour.", { photo: "tomates" }), she(-110, "19:00", "Garde-m’en quelques-unes."),
        they(-6, "10:10", "Merci pour la recette de la bûche."),
      ],
      helene: [
        they(-190, "11:30", "Les pivoines du jardin.", { photo: "pivoines" }), she(-190, "12:00", "Elles sont superbes."),
        they(-1, "17:15", `Pour le marché de ${dayOf(1)}, je passe te prendre à 10 h 30.`), she(-1, "17:40", `Parfait. À ${dayOf(1)}.`),
      ],
      bernard: [they(-30, "12:00", "J’ai réparé le volet de la cuisine, il ne grincera plus."), she(-30, "12:20", "Merci Bernard.")],
      monique: [
        they(-79, "16:20", "Voici la recette de ma tarte aux fruits rouges : une pâte sablée, 400 g de fruits rouges, 80 g de sucre, et 25 minutes au four. Tu m’en diras des nouvelles !"), she(-79, "17:00", "Merci Monique. Je l’essaie dimanche."),
        they(-10, "18:20", "Belote mardi au club. Je te garde une place à côté de moi."), she(-10, "18:41", "Merci. À mardi."),
        they(-4, "14:00", `Je passe prendre le thé ${dayOf(0)} vers 17 h, ça te va ?`), she(-4, "14:20", "Avec joie. Je ferai un gâteau."),
      ],
      josette: [they(-12, "16:10", "Ta recette, réussie du premier coup !", { photo: "tarte" }), she(-12, "16:30", "Bravo ! Elle est superbe.")],
      paul: [they(-25, "19:00", "Je passerai te voir en janvier."), she(-25, "19:30", "Tu es toujours le bienvenu.")],
      lucien: [they(-2, "08:40", "Je vous ai monté votre courrier."), she(-2, "09:00", "Merci Lucien.")],
      paulette: [they(-60, "10:00", "Bonne fête ! Je pense bien à toi.")],
      alain: [they(-6, "18:10", "Répétition jeudi à 14 h 30, à la salle des fêtes. Vous venez ?")],
      arlette: [they(-45, "11:00", "Le concert de la chorale aura lieu le 20 décembre, à l’église. Vous viendrez ?"), she(-45, "11:30", "Avec grand plaisir. J’y serai.")],
      coiffure: [they(-28, "09:00", "Votre rendez-vous est noté. À bientôt.")],
      club: [they(-9, "10:00", "Le club reprend mardi, à 14 h 30.")],
      famille: [
        they(-6, "18:30", "Merci à tous pour ce Noël. On recommence l’an prochain !", { from: "catherine" }),
        they(-6, "18:42", "Merci Mamie pour le repas, c’était délicieux.", { from: "simon" }),
        they(-6, "19:05", "Bien rentrés à la maison. Bonne soirée à tous.", { from: "marcel" }),
        she(-6, "19:20", "Merci à vous tous d’être venus. Je vous embrasse."),
      ],
    };
    // A word from a few people of her address book, so that old messages exist beyond the family.
    const OLD = ["Bonne année à vous et à toute la famille.", "Merci pour votre carte, elle m’a fait très plaisir.", "Bien reçu, merci beaucoup.", "Je vous rappelle la semaine prochaine.", "Joyeux Noël !", "Merci pour le gâteau, il était délicieux.", "On se voit mardi au club.", "J’ai bien reçu vos photos, merci."];
    book.forEach((p, i) => {
      if (i % 11 === 3) t[p.id] = [they(-5 - (i % 60), `${9 + (i % 9)}:${i % 2 ? "15" : "40"}`, OLD[(i >> 1) % OLD.length])];
    });
    return t;
  };

  // --- her diary --------------------------------------------------------------------------------
  // `src`: where the line comes from, in a few words. `points`: what was agreed, gathered from what
  // was said here and there; `about`: where that comes from.
  const diary = () => [
    { at: at(-3, "15:00"), title: "Livraison des courses", src: "ajouté par Catherine" },
    { at: at(-1, "12:30"), title: "Déjeuner avec Gilbert", who: "gilbert", src: "vous l’avez demandé" },
    { at: at(0, "17:00"), title: "Monique passe prendre le thé", who: "monique", src: "d’après son message", points: ["Elle passe vers 17 h.", "Vous faites un gâteau."], about: `D’après vos messages de ${dayOf(-4)}.` },
    { at: at(1, "10:30"), title: "Marché avec Hélène", who: "helene", src: "d’après son message", points: ["Hélène passe vous prendre à 10 h 30."], about: "D’après son message d’hier." },
    { at: at(6, "10:00"), title: "Coiffure Martine", who: "coiffure", src: "vous l’avez demandé", key: "coiffure", points: ["Vous avez demandé ce rendez-vous au salon."] },
    { at: at(until("mardi"), "14:30"), title: "Belote au club", who: "club", src: "chaque mardi", points: ["Monique vous garde une place à côté d’elle."], about: "D’après le message de Monique." },
    { at: at(9, "12:00"), day: true, title: "Anniversaire de Jeanne", who: "jeanne", src: "ajouté par Catherine", points: ["Elle aura 20 ans."] },
  ];

  // --- what she asked the telephone to keep in mind ---------------------------------------------------
  const memos = () => [
    { about: "Les clés de la cave", text: "dans le tiroir du buffet, à gauche", at: at(-57), clip: "f-cles" },
    { about: "Le double des clés de la maison", text: "chez Hélène", at: at(-120) },
    { about: "Le livre de Jeanne", text: "prêté à Monique en octobre", at: at(-72) },
  ];

  // --- what was promised, by her or to her, and has no day yet ------------------------------------------
  const promises = () => [
    { mine: true, text: "Faire un gâteau pour le thé avec Monique", who: "monique", src: `dit à Monique, ${dayOf(-4)}` },
    { mine: true, text: "Demander à Lucien une photo du rosier", who: "catherine", src: "dit à Catherine, avant-hier" },
    { mine: false, text: `Vos chaussons arrivent ${dayOf(2)}`, who: "catherine", src: `d’après Catherine, ${dayOf(-4)}` },
    { mine: false, text: "Gilbert vous apporte des photos de vos parents", who: "gilbert", src: `dans son message du ${dateOf(-12).replace(/^\S+ /, "")}` },
    { mine: false, text: "Paul passe vous voir en janvier", who: "paul", src: `dans son message du ${dateOf(-25).replace(/^\S+ /, "")}` },
  ];

  // --- what the control desk can send, ready-made ---------------------------------------------------
  // Everything but the words is what the models found in them: `gist` (the line on her home), `asks`
  // ("answer" or "call"), `quick` (two answers), `brief` (several messages in a few lines), `plan`
  // (what goes into her diary), `clear` and `todo` (an official message in plain words, and the one
  // thing it wants from her, if any), `contact` (somebody whose number is given), `remind` (a thing
  // she is asked to do at a given time). `clip`: the recording of the reading voice, in sounds/.
  const meal = new Date().getDay() === 0 ? 7 : until("dimanche") + 7; // the Sunday after next
  const ready = {
    gilbert: [
      { label: "Samedi ou dimanche ?", text: "Tu préfères qu’on vienne te chercher samedi ou dimanche ?", gist: "vous demande : samedi ou dimanche ?", asks: "answer", quick: ["Plutôt samedi", "Plutôt dimanche"], clip: "m-gilbert", key: "gilbert" },
      { label: "Il confirme samedi", text: "Parfait. Samedi à 11 heures, on t’emmène déjeuner au bord de l’eau.", gist: "vient vous chercher samedi à 11 h.", clip: "m-gilbert-sam", plan: { day: until("samedi"), hm: "11:00", title: "Gilbert vient vous chercher", points: ["Il vous emmène déjeuner au bord de l’eau."] } },
      { label: "Il confirme dimanche", text: "Très bien, dimanche à 11 heures. On t’emmène déjeuner au bord de l’eau.", gist: "vient vous chercher dimanche à 11 h.", clip: "m-gilbert-dim", plan: { day: until("dimanche"), hm: "11:00", title: "Gilbert vient vous chercher", points: ["Il vous emmène déjeuner au bord de l’eau."] } },
    ],
    catherine: [
      {
        label: "Trois messages d’un coup", many: ["Coucou maman. Finalement on passe demain à 15 h avec les enfants.", "Je fais les courses avant de venir.", "De quoi as-tu besoin ?"],
        brief: "Catherine passe demain à 15 h avec les enfants. Elle fait les courses avant, et demande de quoi vous avez besoin.",
        gist: "passe demain à 15 h, et demande de quoi vous avez besoin.", asks: "answer", quick: ["Du pain et du lait", "De rien, merci"], clip: "f-catherine", key: "catherine",
        plan: { day: 1, hm: "15:00", title: "Catherine passe avec les enfants", points: ["Elle fait les courses avant de venir."] },
      },
      { label: "Elle a tout noté", text: "C’est noté, je prends tout. À demain maman.", clip: "f-catherine-2" },
      {
        label: "Le numéro du plombier", text: "Pour la fuite sous l’évier, appelle M. Roussel, le plombier : 02 61 91 44 18. Je l’ai prévenu.", gist: "vous donne le numéro du plombier, M. Roussel.", key: "plombier", clip: "f-catherine-plombier",
        contact: { id: "roussel", name: "M. Roussel", rel: "le plombier", g: "m", said: ["le plombier", "plombier", "monsieur roussel"] },
      },
    ],
    monique: [
      { label: "Elle veut qu’on l’appelle", text: "Tu m’appelles quand tu as un moment ? J’ai des nouvelles de Josette.", gist: "aimerait que vous l’appeliez.", asks: "call", clip: "f-monique", key: "monique" },
      { label: "Elle rappellera", text: "D’accord. Je t’appelle ce soir, alors.", clip: "f-monique-2" },
    ],
    jeanne: [
      { label: "Une photo de son chien", text: "Je te présente Caramel.", photo: "caramel", clip: "f-jeanne-photo", key: "photo" },
      { label: "Un message vocal", text: "Coucou Mamie ! J’ai eu mon examen. Je t’appelle ce soir pour tout te raconter. Je t’embrasse.", voice: { clip: "v-jeanne", secs: 6 }, gist: "a eu son examen. Elle vous appelle ce soir.", key: "voice", plan: { day: 0, hm: "19:00", title: "Jeanne vous appelle" } },
      { label: "Elle l’amène dimanche", text: "Il a trois mois. Je te l’amène dimanche.", clip: "f-jeanne-2", plan: { day: until("dimanche"), title: "Jeanne vient avec Caramel" } },
      { label: "Elle demande de sortir la tarte", text: "Mamie, pense à sortir la tarte du congélateur demain matin !", gist: "vous demande de sortir la tarte du congélateur demain matin.", key: "tarte", clip: "f-jeanne-tarte", remind: { day: 1, hm: "9:00", title: "Sortir la tarte du congélateur", clip: "f-rappel-tarte" } },
    ],
    marcel: [
      { label: "Merci pour le colis", text: "Maman, les enfants ont adoré ton colis. Merci.", clip: "m-marcel", key: "marcel" },
      { label: "Un dessin pour dimanche", text: "Ils t’ont fait un dessin. Je te l’apporte dimanche.", clip: "m-marcel-2", plan: { day: until("dimanche"), title: "Marcel passe avec un dessin" } },
    ],
    simon: [{ label: "La vue du chalet", text: "La vue depuis le chalet.", photo: "montagne", clip: "m-simon", key: "simon" }],
    isabelle: [{ label: "Le jardin sous la neige", text: "Il a neigé cette nuit.", photo: "neige", clip: "f-isabelle", key: "isabelle" }],
    coiffure: [{ label: "Rendez-vous confirmé", text: "Bonjour. Votre rendez-vous est confirmé, à 10 heures. À bientôt.", gist: "confirme votre rendez-vous. Rien à faire.", clear: "Le salon confirme votre rendez-vous, à 10 h.", todo: "", clip: "f-coiffure", confirms: "coiffure" }],
    livraison: [
      { label: "Un colis arrive demain", text: "Livraison prévue demain entre 8h00 et 13h00. En cas d’absence, un avis de passage sera déposé.", gist: "un colis arrive demain matin. À faire : être chez vous.", clear: "Un colis arrive demain, entre 8 h et 13 h.", todo: "être chez vous demain matin", clip: "f-colis", plan: { day: 1, hm: "8:00", title: "Livraison d’un colis, avant 13 h", points: ["Il faut être chez vous entre 8 h et 13 h."] } },
      { label: "Le colis est parti", text: "Votre colis 8R41 207 a été pris en charge par nos services.", gist: "votre colis est parti. Rien à faire.", clear: "Votre colis est parti.", todo: "" },
    ],
    famille: [
      {
        label: "Le repas de janvier : 26 messages",
        many: [
          { from: "catherine", text: "Bonjour à tous ! On se fait un repas en janvier, comme chaque année ?" },
          { from: "marcel", text: "Bonne idée. Chez qui, cette fois ?" },
          { from: "catherine", text: "Chez nous. Il y a de la place pour tout le monde." },
          { from: "isabelle", text: "Parfait. Quel dimanche ?" },
          { from: "gilbert", text: "Pas le premier, nous sommes chez les cousins." },
          { from: "catherine", text: `Alors le ${dateOf(meal)} ?` },
          { from: "simon", text: "Ça me va, je serai rentré du chalet." },
          { from: "jeanne", text: "Moi aussi ! Je viens avec Caramel, si ça ne dérange pas.", photo: "caramel" },
          { from: "bernard", text: "Il est le bienvenu, tant qu’il ne mange pas le rôti." },
          { from: "paul", text: "Je serai là. J’apporte le dessert." },
          { from: "isabelle", text: "Et moi le vin." },
          { from: "bernard", text: "Je m’occupe du rôti." },
          { from: "isabelle", text: "On refait la grande table, comme cet été ?", photo: "table" },
          { from: "marcel", text: "Avec la nappe à carreaux, alors !" },
          { from: "catherine", text: "En janvier, ce sera dans la salle à manger…" },
          { from: "gilbert", text: "Je passe prendre ma sœur à 11 heures." },
          { from: "catherine", text: "Merci Gilbert, c’est parfait." },
          { from: "simon", text: "Mamie, tu nous refais ta tarte aux fruits rouges ?" },
          { from: "jeanne", text: "Oh oui, la tarte de Mamie !" },
          { from: "marcel", text: "Le sapin sera encore là, promis.", photo: "sapin" },
          { from: "paul", text: "À quelle heure, alors ?" },
          { from: "catherine", text: "Midi, à la maison." },
          { from: "paul", text: "C’est noté." },
          { from: "marcel", text: "Noté aussi. On amène les enfants, bien sûr." },
          { from: "jeanne", text: "J’ai hâte !" },
          { from: "catherine", text: "Maman, tu viens ? Gilbert passe te prendre à 11 heures." },
        ],
        brief: {
          text: "La famille prépare le repas de janvier, chez Catherine. Gilbert passe vous prendre à 11 heures. Simon et Jeanne aimeraient votre tarte. On attend votre réponse : venez-vous ?",
          points: [
            ["cal", `Le repas de janvier : <b>${dateOf(meal)} à midi</b>, chez Catherine.`],
            ["spark", "Gilbert passe vous prendre à 11 h."],
            ["spark", "Simon et Jeanne aimeraient votre tarte aux fruits rouges."],
            ["mic", "<b>On attend votre réponse :</b> venez-vous ?"],
          ],
        },
        gist: "prépare le repas de janvier, et attend votre réponse.", asks: "answer", quick: ["Oui, je viens", "Je vous dirai"], key: "famille", clip: "f-famille",
        plan: { day: meal, hm: "12:00", title: "Repas de janvier, chez Catherine", points: ["Gilbert passe vous prendre à 11 h.", "Paul apporte le dessert, Isabelle le vin, Bernard fait le rôti.", "Jeanne vient avec Caramel."], about: "D’après le groupe de la famille.", guests: FAMILY },
      },
    ],
  };

  // --- many people saying the same thing at once: one line on her home, one answer for all -------------
  const GREET = ["Bonne année à vous et à toute la famille.", "Meilleurs vœux pour cette nouvelle année.", "Bonne et heureuse année !", "Tous mes vœux de bonheur.", "Bonne année, je pense bien à vous."];
  const wishes = {
    key: "bonne-annee", title: "Bonne année", says: "vous souhaitent la bonne année", clip: "f-voeux",
    from: [
      ["catherine", "Bonne année maman ! Plein de bonheur pour cette nouvelle année."], ["marcel", "Bonne année maman. On t’embrasse tous les quatre."],
      ["jeanne", "Bonne année Mamie ! Je t’embrasse très fort."], ["simon", "Bonne année Mamie !"], ["helene", "Bonne année, ma grande sœur."],
      ["isabelle", "Très bonne année à vous."], ["bernard", "Bonne et heureuse année."], ["josette", "Bonne année ! On fête ça mardi, au club."],
      ["paul", "Bonne année, ma tante."], ["lucien", "Bonne année, chère voisine."],
      ...book.filter((_, i) => i % 21 === 4).slice(0, 13).map((p, i) => [p.id, GREET[i % GREET.length]]),
    ],
    // they wish her a happy new year too, and say something else: these stay apart
    plus: [
      ["gilbert", { text: "Bonne année ! Je passe te chercher dimanche pour déjeuner ?", gist: "vous souhaite la bonne année, et propose de venir vous chercher dimanche.", asks: "answer", quick: ["Oui, avec plaisir", "Pas ce dimanche"], key: "voeux-gilbert" }],
      ["monique", { text: "Bonne année ! Tu es libre jeudi pour le thé ?", gist: "vous souhaite la bonne année, et demande si vous êtes libre jeudi.", asks: "answer", quick: ["Oui, jeudi", "Plutôt vendredi"], key: "voeux-monique" }],
    ],
  };

  // --- on the telephone: who picks up, and what they say ---------------------------------------------
  // `note`: what the telephone keeps of the call. Everybody else does not answer, unless the desk says so.
  const lines = {
    catherine: { clip: "c-catherine", says: "Allô maman ! Tout va bien ? Je suis au bureau, je ne peux pas rester longtemps. On se voit demain à 15 h, je t’apporte tes courses. Je t’embrasse !", note: "Elle est au bureau. Elle passe demain à 15 h avec vos courses.", plan: { day: 1, hm: "15:00", title: "Catherine passe avec les enfants" } },
    gilbert: { clip: "c-gilbert", says: "Allô ! Ah, c’est toi. Ça va ? Écoute, je suis au jardin, j’ai les mains pleines de terre. Je te rappelle ce soir, promis. Allez, je t’embrasse.", note: "Il est au jardin. Il vous rappelle ce soir." },
    monique: { clip: "c-monique", says: "Allô ! Ah, c’est gentil de me rappeler. Figure-toi que Josette a eu un petit-fils ! Il s’appelle Léo. Je te raconterai tout mardi, à la belote. Je t’embrasse !", note: "Josette a eu un petit-fils, Léo. Elle vous racontera tout mardi, à la belote." },
    jeanne: { clip: "c-jeanne", says: "Coucou Mamie ! Alors, tu as vu ? J’ai eu mon examen, avec mention ! Je suis tellement contente. Je viens te voir dimanche avec Caramel, d’accord ? Je t’embrasse fort !", note: "Elle a eu son examen, avec mention. Elle vient dimanche avec Caramel.", plan: { day: until("dimanche"), title: "Jeanne vient avec Caramel" } },
    simon: { clip: "c-simon", says: "Allô Mamie ! Je t’entends mal, je suis à la montagne. Tout va bien ici, il y a plein de neige. Je t’envoie une photo. Bisous !", note: "Il est à la montagne, tout va bien. Il vous envoie une photo." },
    alain: { says: "Bonjour, c’est Alain Duval, de la chorale. Je voulais savoir si vous veniez à la répétition, jeudi. On peut passer vous prendre à 14 heures, si vous voulez. Très bien, à jeudi !", note: "Il passe vous prendre jeudi à 14 h, pour la répétition de la chorale.", plan: { day: until("jeudi"), hm: "14:00", title: "Répétition de la chorale", points: ["Alain Duval passe vous prendre à 14 h.", "C’est à la salle des fêtes, à 14 h 30."] } },
    roussel: { says: "Allô, Roussel plomberie. Ah oui, madame, votre fille m’a prévenu. Je peux passer demain matin, vers 9 heures. Ça vous convient ? Très bien, à demain.", note: "Il passe demain matin, vers 9 h, pour la fuite sous l’évier.", plan: { day: 1, hm: "9:00", title: "Le plombier passe pour la fuite", points: ["M. Roussel vient vers 9 h.", "Catherine l’avait prévenu."] } },
    fleuriste: { says: "Au Jardin de Flore, bonjour ! Oui madame, nous avons de très belles roses en ce moment. Je vous prépare un bouquet pour demain ? C’est entendu. À demain, madame.", note: "Un bouquet de roses sera prêt demain." },
    cordonnerie: { says: "Cordonnerie du Marché, bonjour ! Oui madame, vos chaussures sont prêtes. Vous pouvez passer quand vous voulez. À bientôt !", note: "Vos chaussures sont prêtes : vous pouvez passer quand vous voulez." },
  };

  // --- what she « says » when she answers: as heard, then as written. By what she answers to. --------
  const spoken = {
    gilbert: ["euh… samedi plutôt… dimanche je vais chez Catherine", "Plutôt samedi. Dimanche, je vais chez Catherine."],
    catherine: ["euh… des clémentines… et du beurre aussi… ce sera parfait merci ma chérie", "Des clémentines et du beurre, ce sera parfait. Merci ma chérie."],
    monique: ["oui… euh je t’appelle tout à l’heure… après ma sieste", "Oui, je t’appelle tout à l’heure, après ma sieste."],
    photo: ["oh qu’il est beau… euh tu me l’amènes quand", "Oh, qu’il est beau ! Tu me l’amènes quand ?"],
    marcel: ["ça me fait plaisir… euh embrasse-les bien pour moi", "Ça me fait plaisir. Embrasse-les bien pour moi."],
    voice: ["bravo ma chérie… euh je suis très fière de toi", "Bravo ma chérie ! Je suis très fière de toi."],
    isabelle: ["que c’est joli… euh couvrez-vous bien", "Que c’est joli ! Couvrez-vous bien."],
    simon: ["quelle belle vue… euh couvrez-vous bien", "Quelle belle vue ! Couvrez-vous bien."],
    famille: ["oui je viens… euh et je ferai ma tarte", "Oui, je viens. Et je ferai ma tarte."],
    plombier: ["merci ma chérie… euh je l’appelle tout de suite", "Merci ma chérie. Je l’appelle tout de suite."],
    tarte: ["oui ma chérie… euh j’y penserai", "Oui ma chérie, j’y penserai."],
    wishes: ["bonne année à tous… euh je vous embrasse bien fort", "Bonne année à tous. Je vous embrasse bien fort."],
    "voeux-gilbert": ["oh oui… euh avec plaisir… bonne année à toi aussi", "Oh oui, avec plaisir. Bonne année à toi aussi."],
    "voeux-monique": ["bonne année monique… euh oui jeudi je suis libre", "Bonne année Monique. Oui, jeudi, je suis libre."],
    absent: ["c’est moi… euh rappelle-moi quand tu peux… je t’embrasse", "C’est moi. Rappelle-moi quand tu peux. Je t’embrasse."],
    anybody: ["merci pour ton message… euh ça m’a fait bien plaisir… je t’embrasse", "Merci pour ton message, ça m’a fait bien plaisir. Je t’embrasse."],
    diary: ["euh… coiffeur vendredi à dix heures", "Coiffeur vendredi à 10 h"],
  };

  // --- what she can ask, a few at a time. In her telephone she says it; here, touching it is saying it.
  const asking = [
    ["Appelle ma fille", "Qu’est-ce que j’ai aujourd’hui ?", "Qu’est-ce que Gilbert m’a dit ?", "Montre-moi les photos du jardin"],
    ["Où sont les clés de la cave ?", "Retrouve la recette de Monique", "Appelle le fleuriste de la place", "Mets de l’accordéon"],
    ["Dis à Gilbert que je pense à lui", "Envoie à Monique la photo du chat", "Cherche la dame de la chorale", "Qu’est-ce que je ne dois pas oublier ?"],
    ["Rappelle-moi d’arroser les plantes à 18 h", "Retenez que mes lunettes sont dans l’entrée", "C’est quand, la coiffure ?", "Quel temps fait-il ?"],
    ["Cherche Jacqueline", "Lis-moi ce courrier", "Allume la lampe", "Que sais-tu faire ?"],
  ];

  // --- what the telephone answers by itself ------------------------------------------------------------
  const answers = {
    weather: { title: "Le temps aujourd’hui", text: "Aujourd’hui, 8 degrés, et de la pluie cet après-midi. Si vous sortez, prenez un parapluie.", clip: "f-meteo" },
    help: { title: "Ce que je sais faire", text: "Vous pouvez me demander d’appeler quelqu’un, de lui écrire, de voir votre agenda ou vos photos.", clip: "f-aide" },
    pardon: { title: "Pardon ?", text: "Je n’ai pas compris. Dites par exemple : appelle ma fille.", clip: "f-pardon" },
    noted: { title: "C’est noté", clip: "f-note" },
    kept: { title: "C’est retenu", clip: "f-retenu" },
    letter: { title: "Une facture d’électricité", text: "C’est une facture d’électricité. 64 euros seront prélevés le 5 janvier. Vous n’avez rien à faire.", clip: "f-lettre" },
    reminder: { text: "Dans une heure, Monique passe prendre le thé.", clip: "f-rappel", title: "Monique passe prendre le thé" },
  };

  // --- music: what she may say of a tune, and what the telephone understands. The demonstration has one tune.
  const music = {
    own: { title: "Valse musette", by: "à l’accordéon", own: 1 },
    list: [
      { keys: ["trenet", "la mer"], title: "La Mer", by: "Charles Trenet" },
      { keys: ["brassens", "copains"], title: "Les Copains d’abord", by: "Georges Brassens" },
      { keys: ["piaf", "vie en rose"], title: "La Vie en rose", by: "Édith Piaf" },
      { keys: ["calme", "douce", "doux", "piano"], title: "Musique douce", by: "au piano" },
    ],
  };

  window.WORLD = { DAYS, at, until, people, byId, close, photos, tags, albums, threads, diary, memos, promises, ready, wishes, unknown, directory, lines, spoken, asking, answers, music };
})();
