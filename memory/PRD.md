# PRD - Module d'auto-évaluation Grand Oral CMDE

## Problem Statement
Module d'e-learning d'auto-évaluation pour étudiants Bachelor 3 préparant la certification CMDE (blocs B1-RS, B2-PCMD, B3-RAPO + soutenance finale).

## Architecture
- **Backend**: FastAPI + MongoDB (cmde_elearning)
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Auth**: JWT tokens, students login sans mot de passe, admin avec mot de passe
- **Video**: Upload fichier + enregistrement webcam + alternative texte (600-800 chars), stockage local serveur
- **AI**: Gemini 3 Flash (évaluation des réponses) + Whisper (transcription vidéo)
- **Export**: CSV téléchargeable avec tags IA

## User Personas
1. **Étudiant(e) L3** - Parcours pas à pas, auto-évaluation, vidéos, feedback buddy
2. **Princia (Formatrice/Admin)** - Tableau de bord, suivi progression, filtres, export CSV, évaluations IA

## What's Been Implemented (Jan 2026)

### Iteration 1 - MVP
- Connexion étudiant (prénom + nom) et admin (email + mot de passe)
- 25 écrans avec tous les types de réponses
- Barre de progression + jalons
- Enregistrement vidéo webcam + upload + radar de synthèse
- Tableau de bord admin avec filtres et export CSV

### Iteration 2 - Améliorations majeures
- [x] Auto-save sur "Suivant" (bulk save, bouton Valider retiré)
- [x] 3 options vidéo : Enregistrer (120s), Uploader, Écrire (600-800 chars)
- [x] Messages dynamiques de Princia sur TOUS les sliders (low/mid/high)
- [x] Écrans de transition "Parenthèse de Princia" entre chaque bloc
- [x] Question KPI remplacée : "Les KPIs, ça sert à quoi vraiment ?" (600 chars)
- [x] Nouvel exercice KPI avec tableau de données réel (CPC, CTR, conversion, CA)
- [x] Analyse UX multi-texte (3 questions sur une page produit)
- [x] Parcours client : story narrative (vidéo 2 min OU texte long)
- [x] IA Gemini 3 Flash : évaluation automatique (sur_la_bonne_piste/partiel/a_retravailler)
- [x] IA Whisper : transcription vidéo + évaluation du transcript
- [x] 34 écrans total (ajout transitions + exercice KPI + analyse UX)
- [x] Export CSV enrichi avec colonnes ai_tag et ai_comment
- [x] Tests : Backend 100%, Frontend 100%

## Prioritized Backlog

### P0 (Done)
- All core screens and interactions
- Auto-save on next, Princia messages, 3 video options
- AI evaluation + transcription

### P1 (Next)
- Afficher les feedbacks buddy reçus côté étudiant
- Notifications temps réel des jalons dépassés
- Intégration directe Airtable (API)

### P2 (Future)
- Analytics avancés admin (graphiques de progression par thème)
- Export PDF individuel par étudiant
- Mode hors-ligne pour les vidéos
- Mode sombre
