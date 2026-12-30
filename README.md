# Le téléphone de Mamie : la démonstration

Un site statique : des fichiers, aucun serveur à faire tourner, aucune dépendance.
Tout est simulé, et tout est inventé (personnes, photos, voix).

## L'essayer

- **Sur le Mac** : double-clic sur `index.html`. Le téléphone est au centre, la régie à droite.
- **Sur l'iPhone** : il faut une adresse. Soit le site est hébergé (voir plus bas), soit, pour un essai rapide
  sur le même Wi-Fi, dans le Terminal du Mac :

      cd chemin/vers/ce/dossier
      python3 -m http.server 8000

  puis, sur l'iPhone, `http://NOM-DU-MAC.local:8000`. Sur un téléphone, la démonstration prend tout l'écran ;
  la ligne du haut ouvre la régie.
- **Le téléphone seul**, sans la régie : ajouter `?regie=0` à l'adresse.

Le premier toucher (« Touchez l'écran ») ouvre aussi le son : c'est une règle des navigateurs.

## La régie

Rien n'arrive tout seul. Depuis la régie : un message avec les mots qu'on veut (plusieurs lignes arrivent
ensemble, avec un résumé facultatif), une photo, un message vocal, un appel de n'importe lequel des
300 contacts, un rendez-vous ajouté par la famille, un rappel, et la phrase qu'elle « dit » au micro.

## En conditions réelles : le téléphone sur un iPhone, la régie sur l'ordinateur

Dans ce dossier, sur l'ordinateur :

    python3 serveur.py

La régie s'ouvre dans le navigateur de l'ordinateur et affiche l'adresse du téléphone, avec un code à viser.
Sur l'iPhone, relié au même Wi-Fi : viser le code, ou taper l'adresse dans Safari. Le téléphone y est seul à
l'écran ; ce que la régie envoie y arrive aussitôt, et ce qu'on fait sur le téléphone s'écrit dans la régie.

- Plein écran : dans Safari, Partager puis « Sur l'écran d'accueil ».
- Au premier lancement, macOS peut demander si Python accepte les connexions entrantes : répondre « Autoriser ».
- Si l'iPhone n'ouvre rien : certains réseaux (invités, écoles, hôtels) empêchent les appareils de se voir.
  Partager la connexion de l'iPhone et y relier l'ordinateur suffit.
- L'écran de l'iPhone se met en veille comme d'habitude : pour un long essai, Réglages, Luminosité et affichage,
  Verrouillage automatique, « Jamais ».
- Rien ne sort du réseau de la maison et rien n'est réellement envoyé : tout reste simulé.
- Un autre port : `python3 serveur.py 8080`. Python 3.8 ou plus récent, sans rien installer.

## Ce que le téléphone comprend seul

Deux rangées de la régie le montrent en un geste.

- **Ce qui arrive** : 26 messages de la famille résumés en quelques lignes ; 23 vœux regroupés en une ligne, avec une
  réponse pour tous ; un message officiel dit en clair, avec « rien à faire » ou la seule chose à faire ; un inconnu
  identifié dans l'annuaire, son message écrit ; un numéro donné dans un message, ajouté aux contacts ; une demande
  (« pense à sortir la tarte ») qui devient un rappel ; « pour mémoire » quand quelqu'un qu'elle voit peu appelle.
- **Ce qu'elle peut demander** : ce qu'un proche lui a dit, un ancien message (« la recette de Monique »), une photo
  par ce qu'elle montre, quelqu'un par ce qu'elle en sait (« la dame de la chorale »), un commerce qu'elle n'a pas dans
  ses contacts, une musique par ce qu'elle en sait, ce qu'elle a confié (« Retenez que… », « Où sont… ? »),
  ce qui est promis et n'a pas encore de jour.
- Partout : au-dessus d'une conversation, ce qui est prévu avec la personne ; sous chaque photo, ce qu'on y voit ;
  dans l'agenda, tout ce qui est convenu pour un rendez-vous ; les photos rangées par sujet.

La démonstration n'a qu'un air de musique : quand elle demande une chanson précise, le téléphone affiche ce qu'il a
compris et le dit (« c'est un autre air qui est joué »).

## Les voix

- Les messages prêts sont lus par deux voix enregistrées : une d'homme pour ce qu'écrit un homme,
  une de femme pour ce qu'écrit une femme. Les appels prêts ont la voix du proche.
- Tout ce qui est écrit à la main dans la régie, et les anciens messages, sont lus par la voix française
  du navigateur (un homme ou une femme selon la personne, quand le navigateur en a deux).
  Pour que tout soit lu par les deux mêmes belles voix, il faudra un service de synthèse et donc un petit serveur.

## L'hébergement

Ce dépôt est servi par GitHub Pages : ce qui est poussé sur la branche `main` est en ligne une minute plus tard,
à l'adresse https://simonvielpeau.github.io/telephone-mamie-demo/ (téléphone seul : ajouter `?regie=0`).

## Les fichiers

- `index.html`, `style.css` : la page.
- `world.js` : son monde (contacts, messages passés, agenda, messages prêts). C'est là qu'on change les textes.
- `phone.js` : le téléphone. `control.js` : la régie.
- `serveur.py` : l'essai en conditions réelles. `link.js` : le téléphone qui obéit à une régie distante.
  `regie.html`, `remote.js` : cette régie. `qr.js` : le code à viser (qrcode-generator, licence MIT).
- `img/`, `sounds/`, `fonts/` : portraits et photos, voix et musique, polices.
