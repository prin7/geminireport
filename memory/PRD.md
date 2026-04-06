# PRD - Module d'auto-évaluation Grand Oral CMDE

## Problem Statement
Module d'e-learning d'auto-évaluation pour étudiants Bachelor 3 préparant la certification CMDE (blocs B1-RS, B2-PCMD, B3-RAPO + soutenance finale).

## Architecture
- **Backend**: FastAPI + MongoDB (cmde_elearning)
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Auth**: JWT tokens, students login par sélection dans la liste, admin avec mot de passe
- **Video**: Upload fichier + enregistrement webcam + alternative texte (600-800 chars)
- **AI**: Gemini 3 Flash (évaluation + résumés étudiants) + Whisper (transcription vidéo)
- **Export**: CSV téléchargeable avec tags IA

## User Personas
1. **20 Étudiants CMDE B3** - Parcours pas à pas, auto-évaluation, vidéos, feedback buddy
2. **Princia (Formatrice/Admin)** - Tableau de bord, résumés IA, filtres, export CSV

## What's Been Implemented

### Iteration 1 - MVP
- Connexion étudiant + admin, 25 écrans, barre de progression + jalons
- Enregistrement vidéo webcam + upload, radar de synthèse
- Tableau de bord admin avec filtres et export CSV

### Iteration 2 - Améliorations
- Auto-save sur "Suivant", 3 options vidéo (120s), messages Princia dynamiques
- Transitions entre blocs, exercice KPI avec tableau, analyse UX multi-texte
- IA Gemini 3 Flash + Whisper (évaluation + transcription)

### Iteration 3 - Résumé IA étudiant
- Bouton "Générer le résumé IA" dans le détail admin
- Profil structuré : profil_global, points_forts, axes_fragiles, conseil_atelier, note_jury, score_pret
- Card gradient avec score de préparation coloré

### Iteration 4 - Liste étudiants + UX
- 20 étudiants pré-enregistrés en BDD
- Login par sélection dans la liste (pas de saisie, pas de mot de passe)
- Barre de recherche pour filtrer les noms
- Nettoyage des comptes de test
- Session persistante via JWT + localStorage
- Tests : Backend 100%, Frontend 100%, Integration 100%

## Prioritized Backlog

### P1 (Next)
- Afficher les feedbacks buddy reçus côté étudiant
- Notifications temps réel des jalons dépassés
- Intégration directe Airtable (API)

### P2 (Future)
- Analytics avancés admin (graphiques par thème)
- Export PDF individuel par étudiant
- Mode hors-ligne pour les vidéos
