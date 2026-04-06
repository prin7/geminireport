# PRD - Module d'auto-évaluation Grand Oral CMDE

## Problem Statement
Module d'e-learning d'auto-évaluation pour étudiants Bachelor 3 préparant la certification CMDE (blocs B1-RS, B2-PCMD, B3-RAPO + soutenance finale).

## Architecture
- **Backend**: FastAPI + MongoDB (cmde_elearning)
- **Frontend**: React + Tailwind + Shadcn UI + Recharts
- **Auth**: JWT tokens, students login sans mot de passe, admin avec mot de passe
- **Video**: Upload fichier + enregistrement webcam, stockage local serveur
- **Export**: CSV téléchargeable

## User Personas
1. **Étudiant(e) L3** - Parcours pas à pas, auto-évaluation, vidéos, feedback buddy
2. **Princia (Formatrice/Admin)** - Tableau de bord, suivi progression, filtres, export CSV

## Core Requirements
- 3 espaces: Élève, Prof/Admin, Base de données/export
- 25 écrans (6 blocs: Accueil, Stratégie/Persona/Parcours, Campagne 360/UX-UI, Buddy, KPIs/Outils/RSE, Synthèse)
- Types de réponses: slider (1-5), texte (280-300 chars), vidéo (60s), choix, checkbox
- Barre de progression + 4 jalons temporels
- Anti-ChatGPT: checkbox d'engagement + rappels
- Radar de synthèse avec 4 axes
- Buddy-buddy: feedback croisé en binôme

## What's Been Implemented (Jan 2026)
- [x] Connexion étudiant (prénom + nom)
- [x] Connexion admin (email + mot de passe)
- [x] 25 écrans avec tous les types de réponses
- [x] Barre de progression + jalons
- [x] Sliders avec micro-feedback automatique
- [x] Champs texte avec compteur de caractères
- [x] Enregistrement vidéo webcam + upload fichier
- [x] Case anti-ChatGPT obligatoire
- [x] Buddy-Buddy: sélection buddy, sliders feedback, texte
- [x] Radar de synthèse (Recharts RadarChart)
- [x] Tableau de bord admin: KPI, liste étudiants, progression
- [x] Filtres admin: par bloc, thème, type de contenu
- [x] Vue détaillée par étudiant (réponses + feedbacks buddy)
- [x] Export CSV
- [x] Tests: Backend 100%, Frontend 95%

## Prioritized Backlog

### P0 (Done)
- All core screens and interactions
- Student & admin auth
- Video recording/upload
- Admin dashboard with filters
- CSV export

### P1 (Next)
- Amélioration UX des transitions entre écrans (animation)
- Notification temps réel des jalons dépassés
- Intégration directe Airtable (API)
- Mode hors-ligne pour les vidéos

### P2 (Future)
- Analytics avancés pour l'admin (graphiques de progression par thème)
- Système de notifications push pour rappels de jalons
- Export PDF individuel par étudiant
- Mode sombre

## Next Tasks
1. Peaufiner les animations de transition entre écrans
2. Ajouter un récapitulatif "Mes feedbacks buddy reçus" côté étudiant
3. Intégration Airtable si clé API fournie
4. Tests utilisateurs avec un petit groupe
