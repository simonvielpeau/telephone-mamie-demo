// Her world, for the demonstration. Everybody here is invented, and so are their photographs and voices.
// Nothing in it is drawn at random: the same list, the same messages, every time.
"use strict";
(() => {
  const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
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

  // --- people -------------------------------------------------------------------------------------
  // g: "f" a woman, "m" a man, "s" a shop or an office. Her messages are read by a voice of the same kind.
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
  const others = [
    P("paulette", "Paulette", "votre cousine", "f", { said: ["ma cousine"] }),
    P("coiffure", "Coiffure Martine", "salon de coiffure", "s", { said: ["le coiffeur", "la coiffeuse", "coiffeur", "coiffure"] }),
    P("mairie", "Mairie", "", "s", { said: ["la mairie"] }),
    P("taxi", "Taxi Leroy", "", "s", { said: ["le taxi", "un taxi"] }),
    P("boulangerie", "Boulangerie Dupain", "", "s", { said: ["la boulangerie", "le boulanger"] }),
    P("club", "Club de belote", "", "s", { said: ["le club"] }),
  ];
  // The rest of her address book: 300 people in all, most of them a name and nothing else.
  const WOMEN = ["Jacqueline", "Odette", "Simone", "Yvette", "Denise", "Ginette", "Colette", "Huguette", "Marcelle", "Lucienne", "Raymonde", "Andrée", "Suzanne", "Germaine", "Madeleine", "Thérèse", "Bernadette", "Josiane", "Arlette", "Éliane", "Micheline", "Nicole", "Françoise", "Danielle", "Annie", "Christiane", "Geneviève", "Liliane", "Renée", "Solange"];
  const MEN = ["André", "Michel", "Roger", "René", "Claude", "Jacques", "Pierre", "Henri", "Robert", "Georges", "Louis", "Maurice", "Raymond", "Daniel", "Guy", "Yves", "Alain", "Gérard", "Christian", "Serge", "Francis", "Fernand", "Albert", "Émile", "Léon", "Gaston", "Noël", "Marius", "Armand", "Edmond"];
  const NAMES = ["Aubert", "Barbier", "Benoît", "Berger", "Blanchard", "Bonnet", "Boucher", "Boyer", "Brunet", "Caron", "Chevalier", "Colin", "Deschamps", "Dubois", "Dufour", "Dumas", "Dumont", "Dupuis", "Durand", "Duval", "Fabre", "Faure", "Fleury", "Fontaine", "Fournier", "Gaillard", "Garnier", "Gauthier", "Girard", "Giraud", "Guérin", "Huet", "Joly", "Lacroix", "Lambert", "Langlois", "Lebrun", "Leclerc", "Lefebvre", "Legrand", "Lemaire", "Lemoine", "Marchand", "Masson", "Mercier", "Meunier", "Moreau", "Morin", "Moulin", "Perrin", "Picard", "Poirier", "Renard", "Rivière", "Rousseau", "Roussel", "Royer", "Tessier", "Vasseur", "Vidal"];
  const TIES = { 4: "du club de belote", 9: "de la chorale", 13: "du quartier", 17: "du club de belote", 22: "de la paroisse" };
  const book = [];
  const taken = new Set();
  for (let i = 0; book.length < 300 - close.length - others.length && i < 20000; i++) {
    const woman = i % 5 !== 2 && i % 5 !== 4; // three women for two men
    const firsts = woman ? WOMEN : MEN;
    const name = `${firsts[(i * 7 + 3) % firsts.length]} ${NAMES[(i * 13 + 5 + Math.floor(i / 60) * 7) % NAMES.length]}`;
    if (taken.has(name)) continue;
    taken.add(name);
    book.push(P(`c${book.length + 1}`, name, TIES[i % 26] ?? "", woman ? "f" : "m"));
  }
  const people = [...close, ...others, ...book];
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));

  // --- photographs --------------------------------------------------------------------------------
  // `sees`: what the telephone says is on it.
  const photos = {
    caramel: "un petit chien roux, debout sur un chemin de forêt",
    montagne: "une montagne enneigée sous un ciel bleu",
    neige: "un jardin sous la neige",
    sapin: "un sapin de Noël décoré, dans un salon",
    dessin: "un dessin d’enfant : une maison, un soleil et des fleurs",
    tarte: "une tarte aux fruits rouges sur une table de cuisine",
    chat: "un chat tigré endormi sur un fauteuil",
    plage: "une plage à marée basse, au coucher du soleil",
    tomates: "un panier de tomates dans un potager",
    table: "une grande table dressée dans un jardin",
    lupins: "des lupins violets dans un pré",
    pivoines: "un bouquet de pivoines roses dans un vase",
  };

  // --- what was said before today -------------------------------------------------------------------
  const they = (days, hm, text, more) => ({ me: false, at: at(days, hm), text, ...more });
  const she = (days, hm, text) => ({ me: true, at: at(days, hm), text });
  const call = (days, hm, kind, mins, note) => ({ me: kind === "out", at: at(days, hm), call: { kind, secs: mins * 60, note } });
  const threads = () => {
    const t = {
      catherine: [
        they(-6, "19:10", "Bien rentrés maman. Merci pour ce Noël, c’était parfait."), she(-6, "19:25", "Merci à vous d’être venus. Embrasse les enfants."),
        they(-4, "12:05", "Je t’ai commandé tes chaussons, ils arrivent vendredi."), she(-4, "12:30", "Merci ma chérie."),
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
        they(-10, "18:20", "Belote mardi au club. Je te garde une place à côté de moi."), she(-10, "18:41", "Merci. À mardi."),
        they(-4, "14:00", `Je passe prendre le thé ${dayOf(0)} vers 17 h, ça te va ?`), she(-4, "14:20", "Avec joie. Je ferai un gâteau."),
      ],
      josette: [they(-12, "16:10", "Ta recette, réussie du premier coup !", { photo: "tarte" }), she(-12, "16:30", "Bravo ! Elle est superbe.")],
      paul: [they(-25, "19:00", "Je passerai te voir en janvier."), she(-25, "19:30", "Tu es toujours le bienvenu.")],
      lucien: [they(-2, "08:40", "Je vous ai monté votre courrier."), she(-2, "09:00", "Merci Lucien.")],
      paulette: [they(-60, "10:00", "Bonne fête ! Je pense bien à toi.")],
      coiffure: [they(-28, "09:00", "Votre rendez-vous est noté. À bientôt.")],
      club: [they(-9, "10:00", "Le club reprend mardi, à 14 h 30.")],
    };
    // A word from a few people of her address book, so that old messages exist beyond the family.
    const OLD = ["Bonne année à vous et à toute la famille.", "Merci pour votre carte, elle m’a fait très plaisir.", "Bien reçu, merci beaucoup.", "Je vous rappelle la semaine prochaine.", "Joyeux Noël !", "Merci pour le gâteau, il était délicieux.", "On se voit mardi au club.", "J’ai bien reçu vos photos, merci."];
    book.forEach((p, i) => {
      if (i % 11 === 3) t[p.id] = [they(-5 - (i % 60), `${9 + (i % 9)}:${i % 2 ? "15" : "40"}`, OLD[(i >> 1) % OLD.length])];
    });
    return t;
  };

  // --- her diary --------------------------------------------------------------------------------
  // `src`: where the line comes from, in a few words. `day`: days from today.
  const diary = () => [
    { at: at(-3, "15:00"), title: "Livraison des courses", src: "ajouté par Catherine" },
    { at: at(-1, "12:30"), title: "Déjeuner avec Gilbert", who: "gilbert", src: "vous l’avez demandé" },
    { at: at(0, "17:00"), title: "Monique passe prendre le thé", who: "monique", src: "d’après son message" },
    { at: at(1, "10:30"), title: "Marché avec Hélène", who: "helene", src: "d’après son message" },
    { at: at(6, "10:00"), title: "Coiffure Martine", who: "coiffure", src: "vous l’avez demandé", key: "coiffure" },
    { at: at(until("mardi"), "14:30"), title: "Belote au club", who: "club", src: "chaque mardi" },
    { at: at(9, "12:00"), day: true, title: "Anniversaire de Jeanne", who: "jeanne", src: "ajouté par Catherine" },
  ];

  // --- what the control desk can send, ready-made ---------------------------------------------------
  // Everything but the words is what the models found in them: `gist` (the line on her home), `asks`
  // ("answer" or "call"), `quick` (two answers), `brief` (several messages in two sentences), `plan`
  // (what goes into her diary). `clip`: the recording of the reading voice, in sounds/.
  const ready = {
    gilbert: [
      { label: "Samedi ou dimanche ?", text: "Tu préfères qu’on vienne te chercher samedi ou dimanche ?", gist: "vous demande : samedi ou dimanche ?", asks: "answer", quick: ["Plutôt samedi", "Plutôt dimanche"], clip: "m-gilbert", key: "gilbert" },
      { label: "Il confirme samedi", text: "Parfait. Samedi à 11 heures, on t’emmène déjeuner au bord de l’eau.", gist: "vient vous chercher samedi à 11 h.", clip: "m-gilbert-sam", plan: { day: until("samedi"), hm: "11:00", title: "Gilbert vient vous chercher" } },
      { label: "Il confirme dimanche", text: "Très bien, dimanche à 11 heures. On t’emmène déjeuner au bord de l’eau.", gist: "vient vous chercher dimanche à 11 h.", clip: "m-gilbert-dim", plan: { day: until("dimanche"), hm: "11:00", title: "Gilbert vient vous chercher" } },
    ],
    catherine: [
      {
        label: "Trois messages d’un coup", many: ["Coucou maman. Finalement on passe demain à 15 h avec les enfants.", "Je fais les courses avant de venir.", "De quoi as-tu besoin ?"],
        brief: "Catherine passe demain à 15 h avec les enfants. Elle fait les courses avant, et demande de quoi vous avez besoin.",
        gist: "passe demain à 15 h, et demande de quoi vous avez besoin.", asks: "answer", quick: ["Du pain et du lait", "De rien, merci"], clip: "f-catherine", key: "catherine",
        plan: { day: 1, hm: "15:00", title: "Catherine passe avec les enfants" },
      },
      { label: "Elle a tout noté", text: "C’est noté, je prends tout. À demain maman.", clip: "f-catherine-2" },
    ],
    monique: [
      { label: "Elle veut qu’on l’appelle", text: "Tu m’appelles quand tu as un moment ? J’ai des nouvelles de Josette.", gist: "aimerait que vous l’appeliez.", asks: "call", clip: "f-monique", key: "monique" },
      { label: "Elle rappellera", text: "D’accord. Je t’appelle ce soir, alors.", clip: "f-monique-2" },
    ],
    jeanne: [
      { label: "Une photo de son chien", text: "Je te présente Caramel.", photo: "caramel", clip: "f-jeanne-photo", key: "photo" },
      { label: "Un message vocal", text: "Coucou Mamie ! J’ai eu mon examen. Je t’appelle ce soir pour tout te raconter. Je t’embrasse.", voice: { clip: "v-jeanne", secs: 6 }, gist: "a eu son examen. Elle vous appelle ce soir.", key: "voice", plan: { day: 0, hm: "19:00", title: "Jeanne vous appelle" } },
      { label: "Elle l’amène dimanche", text: "Il a trois mois. Je te l’amène dimanche.", clip: "f-jeanne-2", plan: { day: until("dimanche"), title: "Jeanne vient avec Caramel" } },
    ],
    marcel: [
      { label: "Merci pour le colis", text: "Maman, les enfants ont adoré ton colis. Merci.", clip: "m-marcel", key: "marcel" },
      { label: "Un dessin pour dimanche", text: "Ils t’ont fait un dessin. Je te l’apporte dimanche.", clip: "m-marcel-2", plan: { day: until("dimanche"), title: "Marcel passe avec un dessin" } },
    ],
    simon: [{ label: "La vue du chalet", text: "La vue depuis le chalet.", photo: "montagne", clip: "m-simon", key: "simon" }],
    isabelle: [{ label: "Le jardin sous la neige", text: "Il a neigé cette nuit.", photo: "neige", clip: "f-isabelle", key: "isabelle" }],
    coiffure: [{ label: "Rendez-vous confirmé", text: "Bonjour. Votre rendez-vous est confirmé, à 10 heures. À bientôt.", gist: "confirme votre rendez-vous.", clip: "f-coiffure", confirms: "coiffure" }],
  };

  // --- on the telephone: who picks up, and what they say ---------------------------------------------
  // `note`: what the telephone keeps of the call. Everybody else does not answer, unless the desk says so.
  const lines = {
    catherine: { clip: "c-catherine", says: "Allô maman ! Tout va bien ? Je suis au bureau, je ne peux pas rester longtemps. On se voit demain à 15 h, je t’apporte tes courses. Je t’embrasse !", note: "Elle est au bureau. Elle passe demain à 15 h avec vos courses.", plan: { day: 1, hm: "15:00", title: "Catherine passe avec les enfants" } },
    gilbert: { clip: "c-gilbert", says: "Allô ! Ah, c’est toi. Ça va ? Écoute, je suis au jardin, j’ai les mains pleines de terre. Je te rappelle ce soir, promis. Allez, je t’embrasse.", note: "Il est au jardin. Il vous rappelle ce soir." },
    monique: { clip: "c-monique", says: "Allô ! Ah, c’est gentil de me rappeler. Figure-toi que Josette a eu un petit-fils ! Il s’appelle Léo. Je te raconterai tout mardi, à la belote. Je t’embrasse !", note: "Josette a eu un petit-fils, Léo. Elle vous racontera tout mardi, à la belote." },
    jeanne: { clip: "c-jeanne", says: "Coucou Mamie ! Alors, tu as vu ? J’ai eu mon examen, avec mention ! Je suis tellement contente. Je viens te voir dimanche avec Caramel, d’accord ? Je t’embrasse fort !", note: "Elle a eu son examen, avec mention. Elle vient dimanche avec Caramel.", plan: { day: until("dimanche"), title: "Jeanne vient avec Caramel" } },
    simon: { clip: "c-simon", says: "Allô Mamie ! Je t’entends mal, je suis à la montagne. Tout va bien ici, il y a plein de neige. Je t’envoie une photo. Bisous !", note: "Il est à la montagne, tout va bien. Il vous envoie une photo." },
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
    absent: ["c’est moi… euh rappelle-moi quand tu peux… je t’embrasse", "C’est moi. Rappelle-moi quand tu peux. Je t’embrasse."],
    anybody: ["merci pour ton message… euh ça m’a fait bien plaisir… je t’embrasse", "Merci pour ton message, ça m’a fait bien plaisir. Je t’embrasse."],
    diary: ["euh… coiffeur vendredi à dix heures", "Coiffeur vendredi à 10 h"],
  };

  // --- what she can ask, a few at a time. In her telephone she says it; here, touching it is saying it.
  const asking = [
    ["Appelle ma fille", "Qu’est-ce que j’ai aujourd’hui ?", "Montre-moi les photos de Jeanne", "Qui m’a écrit ?"],
    ["Dis à Gilbert que je pense à lui", "Rappelle-moi d’arroser les plantes à 18 h", "Mets de la musique", "Quel temps fait-il ?"],
    ["Cherche Jacqueline", "Lis-moi ce courrier", "Allume la lampe", "Que sais-tu faire ?"],
  ];

  // --- what the telephone answers by itself ------------------------------------------------------------
  const answers = {
    weather: { title: "Le temps aujourd’hui", text: "Aujourd’hui, 8 degrés, et de la pluie cet après-midi. Si vous sortez, prenez un parapluie.", clip: "f-meteo" },
    help: { title: "Ce que je sais faire", text: "Vous pouvez me demander d’appeler quelqu’un, de lui écrire, de voir votre agenda ou vos photos.", clip: "f-aide" },
    pardon: { title: "Pardon ?", text: "Je n’ai pas compris. Dites par exemple : appelle ma fille.", clip: "f-pardon" },
    noted: { title: "C’est noté", clip: "f-note" },
    letter: { title: "Une facture d’électricité", text: "C’est une facture d’électricité. 64 euros seront prélevés le 5 janvier. Vous n’avez rien à faire.", clip: "f-lettre" },
    reminder: { text: "Dans une heure, Monique passe prendre le thé.", clip: "f-rappel", title: "Monique passe prendre le thé" },
  };

  window.WORLD = { DAYS, at, until, people, byId, close, photos, threads, diary, ready, lines, spoken, asking, answers };
})();
