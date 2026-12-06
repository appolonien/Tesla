# Tesla Wrap Studio — Model 3 (2021)

Atelier visuel interactif pour concevoir, prévisualiser en 3D et exporter des **Custom Wraps** prêts à installer dans votre **Tesla Model 3 (2021)**, en conformité stricte avec les spécifications officielles de [`teslamotors/custom-wraps`](https://github.com/teslamotors/custom-wraps).

---

## ✨ Fonctionnalités

- **Gabarit officiel Tesla Model 3 (1024×1024 px)** :
  - Masquage automatique sur les panneaux de carrosserie (les vitres et zones non modifiables restent protégées).
  - Système de calques (Carrosserie, Stickers/Logos/Textures, Zones protégées) et opacité réglable du guide de découpe.
- **Éditeur de peinture & finitions** :
  - Couleurs unies, dégradés multi-points orientables, et rendus **Mat**, **Satiné**, **Brillant** et **Métallisé**.
  - Import d’images, logos et textures personnelles avec déplacement à la souris, taille, rotation, symétrie et miroir automatique gauche/droite.
- **Mode Drap (Continuité sans trous)** :
  - Projection continue qui ferme automatiquement les espaces du patron officiel entre le **pare-chocs avant et le capot**, ainsi qu’entre les **ailes, portières et bas de caisse**.
  - Modes disponibles en 1 clic : *Capot + Pare-chocs*, *Flanc Gauche*, *Flanc Droit*, *2 Flancs Miroir*, *Voiture Complète* et *Libre (UV 2D)*, avec redressement automatique des images sur les flancs.
- **Prévisualisation 3D photo-réaliste de la Tesla Model 3 (2021)** :
  - Véritable modèle 3D haute définition de la **Tesla Model 3 (2021)** (finitions *chrome-delete* noir satiné, jantes Aero 18″, toit panoramique vitré, phares et feux arrière fidèles).
  - **Mapping UV exact par panneau** : chaque élément placé sur le capot, les portières, les ailes, le bas de caisse ou les pare-chocs en 2D s’affiche au millimètre sur la Model 3 en 3D.
- **Direction Artistique & Générateur d’Effets / Formes** :
  - **6 univers** (*Sport & Racing*, *Minimaliste Chic*, *Cyberpunk & Néon*, *Camouflage Urbain*, *Artistique & Abstrait*, *Édition Limitée*) qui génèrent de véritables **motifs et textures procédurales** (bandes racing & numéros, carbone tissé, circuits néon, camouflage polygonal, veines Kintsugi or, pétales Sakura, aurores boréales) + prompts prêts pour Midjourney/Imagen.
  - **Générateur de Formes & Effets** en 1 clic (bandes racing, éclairs néon, nid d’abeille, numéros, éclats géométriques).
- **Export validé « Exporter pour ma Tesla »** :
  - Vérification automatique : `1024×1024 px`, format **PNG RGBA**, poids **≤ 1 Mo**, nom nettoyé (**≤ 30 caractères**, alphanumérique/`_`/`-`/espaces).

---

## 🚀 Utilisation

### Option 1 : Version autonome (GitHub Pages / Navigateur)
Ouvrez simplement [`index.html`](index.html) dans votre navigateur (ou activez **GitHub Pages** sur la branche `main` de ce dépôt dans *Settings → Pages*). Aucune installation requise.

### Option 2 : Serveur local Python (avec exemples officiels & dossier `Wraps/`)
```bash
python3 tesla-wrap-studio/server.py
```
Puis ouvrez `http://localhost:8765`. Les wraps exportés sont automatiquement validés, optimisés sous 1 Mo et enregistrés dans le dossier `Wraps/`.

---

## 📋 Installer votre wrap dans la Tesla

1. **Clé USB** : Formatez une clé USB en **exFAT**, **FAT32** (Windows) ou **MS-DOS FAT** (Mac). *(NTFS n’est pas compatible ; la clé ne doit contenir aucune mise à jour logicielle ou cartographique).*
2. **Dossier `Wraps`** : Créez un dossier nommé exactement `Wraps` à la racine de la clé USB et placez-y votre fichier `.png` (max 10 fichiers par clé USB).
3. **Alternative App Mobile** : Dans l’application Tesla (**v4.59.0+**), allez dans *Créations → Wrap → Importer*.
4. **Activation dans la voiture** : Ouvrez **Boîte à jouets → Atelier de peinture → onglet Wraps** sur l’écran de votre Model 3.

---

## 📄 Crédits & Licences

- **Gabarits officiels Custom Wraps** : [`teslamotors/custom-wraps`](https://github.com/teslamotors/custom-wraps)
- **Modèle 3D Tesla Model 3** : basé sur *« Tesla 2018 Model 3 »* par **uchiha.321abc** ([Sketchfab](https://sketchfab.com/3d-models/tesla-2018-model-3-5ef9b845aaf44203b6d04e2c677e444f), adapté par `Threep79/tesla-model-3-2020-3d`) sous licence **CC BY 4.0**.