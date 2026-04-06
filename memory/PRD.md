# PRD - Module d'auto-évaluation Grand Oral CMDE

## Problem Statement
Module d'e-learning d'auto-évaluation pour étudiants Bachelor 3 préparant la certification CMDE.

## Architecture
- **Backend**: FastAPI + MongoDB
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Auth**: JWT, students login par sélection dropdown, admin avec mot de passe
- **AI**: Gemini 3 Flash (évaluation + résumés) + Whisper (transcription vidéo)
- **Mascotte**: Nori le panda (SVG), guide du parcours

## What's Been Implemented

### Iteration 6 - Vouvoiement complet (06/04/2026)
- [x] Passage complet "tu/ton/ta/tes/te/toi" → "vous/votre/vos" dans TOUS les fichiers frontend :
  - `screens.js` (34 écrans, messages de Princia, labels, titres)
  - `StudentPage.js` (placeholders, messages d'erreur, labels buddy)
  - `LoginPage.js` (titre, sous-titre, boutons, messages)
  - `AdminPage.js` (message filtres)
  - `VideoRecorder.js` (mode texte, upload, labels)
  - `RadarSynthesis.js` (instruction de sélection)
- [x] Vérification automatisée : aucun tutoiement restant

### Iteration 5 - UX Redesign complet
- [x] Écran d'accueil repensé : chaleureux, engageant, avec Nori le panda
- [x] Mascotte Nori (SVG) : bulle de dialogue, présente dans le header
- [x] 3 mini-cartes visuelles : maîtrisé / à renforcer / axe prioritaire
- [x] CTA "Commencer mon check-up" (pas "Suivant")
- [x] Bouton "Retour" masqué sur les premiers écrans
- [x] Header allégé : barre fine de progression + %, Nori mini
- [x] Plus de "Écran 1/34" - progression douce et non intimidante
- [x] Vouvoiement sur les écrans d'accueil
- [x] Design plus doux : gradient subtil, ombres légères, arrondis
- [x] Navigation "Continuer" avec gradient violet

### Fonctionnalités principales (itérations 1-4)
- 20 étudiants CMDE B3 pré-enregistrés (login dropdown)
- 34 écrans (6 blocs) avec sliders, textes, vidéos, buddy feedback
- Messages dynamiques de Princia sur chaque slider
- Transitions "Parenthèse de Princia" entre blocs
- 3 options vidéo : enregistrer (120s), uploader, écrire
- IA Gemini : évaluation automatique des réponses texte
- IA Whisper : transcription vidéo
- Résumé IA par étudiant pour Princia
- Radar de synthèse + choix d'axe prioritaire
- Admin dashboard avec filtres, détail par étudiant, export CSV

## Backlog / Upcoming Tasks

### P1 - Export Airtable
- Implémenter un export CSV depuis le dashboard admin avec colonnes adaptées pour import Airtable
- Format : student_id, first_name, last_name, bloc, theme, screen_id, type, value, timestamp

### P2 - Robustesse transcription vidéo
- Vérifier et renforcer le workflow upload/transcription Whisper

## Tests : 100% Backend, Frontend, Integration, UX
