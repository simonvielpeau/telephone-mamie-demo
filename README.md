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
- `img/`, `sounds/`, `fonts/` : portraits et photos, voix et musique, polices.
