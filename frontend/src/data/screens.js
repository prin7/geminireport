export const SCREENS = [
  // BLOC 0: Accueil & cadre
  {
    id: "ACCUEIL_BIENVENUE",
    bloc: 0,
    theme: "Accueil",
    title: "Bienvenue dans ton parcours Grand Oral CMDE",
    content: [
      "Aujourd'hui, tu vas faire un vrai check-up de ton niveau pour la certification Chargé de Marketing Digital & E-commerce (CMDE).",
      "L'objectif : voir si tu es prêt(e) pour la soutenance finale (30 min de présentation B1/B2/B3 + 30 min d'échanges avec un jury de pros).",
      "Ce n'est pas noté. Sois honnête, c'est fait pour toi et pour que je puisse te coacher cet après-midi."
    ],
    type: "info",
    responseType: null
  },
  {
    id: "REGLES_JALONS",
    bloc: 0,
    theme: "Accueil",
    title: "Les jalons de ta matinée",
    content: [
      "Pour t'aider à avancer, tu as 4 jalons à respecter :",
      "Avant 9h30 : avoir enregistré ta Vidéo 1 (stratégie, persona/parcours OU cycle Conquête/Conversion/Rétention).",
      "Avant 10h10 : avoir fini les questions du Bloc 1 et enregistré ta Vidéo 2 (campagne 360 OU UX/UI).",
      "Avant 11h15 : avoir enregistré ta Vidéo 3 (KPIs, analyse, outils collaboratifs ou RSE).",
      "Avant 12h10 : avoir complété ton radar de synthèse et choisi 1 axe prioritaire pour l'atelier de l'après-midi."
    ],
    type: "info",
    responseType: null,
    milestoneHint: null
  },
  {
    id: "RULES_NO_CHATGPT",
    bloc: 0,
    theme: "Accueil",
    title: "Important : pas de ChatGPT",
    content: [
      "Ici, le but est de comprendre ta réflexion et tes mots, pas ceux d'un chatbot.",
      "Tu as le droit de ne pas tout savoir, tu as le droit d'être approximatif : ce n'est pas noté.",
      "Tes réponses serviront à te faire progresser pour le Grand Oral et la soutenance finale, pas à te piéger.",
      "Merci de répondre sans utiliser d'IA pour écrire à ta place."
    ],
    type: "checkbox",
    responseType: "checkbox",
    checkboxLabel: "Je m'engage à répondre avec mes mots, sans utiliser ChatGPT ou une autre IA."
  },

  // BLOC 1: Stratégie, persona, parcours
  {
    id: "B1_RS_PERCEPTION",
    bloc: 1,
    theme: "Recommandation stratégique",
    title: "Recommandation stratégique (B1-RS)",
    content: [
      "Je sais expliquer ce qu'est une recommandation stratégique de marketing digital pour une entreprise (B1-RS)."
    ],
    type: "choice_slider",
    responseType: "choice_slider",
    choiceQuestion: "Où en es-tu ?",
    choices: ["Oui, clairement", "À peu près", "Pas vraiment / pas du tout"],
    sliderLabel: "Mon niveau de confiance pour l'expliquer à un jury pro :",
    sliderMin: 1,
    sliderMax: 5
  },
  {
    id: "B1_RS_TEXTE_EXPLIQUE",
    bloc: 1,
    theme: "Recommandation stratégique",
    title: "Explique B1-RS avec tes mots",
    content: [
      "En 3 phrases max, explique avec tes mots ce qu'est une recommandation stratégique de marketing digital pour une entreprise.",
      "Imagine que tu parles à ton tuteur qui ne connaît pas le terme."
    ],
    type: "text",
    responseType: "text",
    charLimit: 300,
    antiChatgptReminder: true
  },
  {
    id: "B1_RS_VIDEO_VALO",
    bloc: 1,
    theme: "Recommandation stratégique",
    title: "Vidéo - ce que TU as fait (B1)",
    content: [
      "Si tu as déjà travaillé sur une reco stratégique, une étude de marché, un SWOT ou un plan d'action :",
      "Présente le contexte (marque / cas), dis ce que TOI tu as fait, dis ce que ça montre de tes compétences.",
      "Vidéo 1 possible : tu peux la consacrer à ce sujet."
    ],
    type: "video",
    responseType: "video",
    milestoneHint: "Cette vidéo peut compter pour le Jalon 1 (avant 9h30)",
    antiChatgptReminder: true
  },
  {
    id: "PERSONA_PERCEPTION",
    bloc: 1,
    theme: "Persona",
    title: "Persona : tu te sens comment ?",
    content: [
      "Je sais construire un persona précis et utile (besoins, motivations, freins, supports, habitudes d'achat...)."
    ],
    type: "choice_slider",
    responseType: "choice_slider",
    choiceQuestion: "Où en es-tu ?",
    choices: ["Oui", "À peu près", "Non"],
    sliderLabel: "Je me sens capable d'expliquer à voix haute pourquoi mon persona est pertinent pour une stratégie digitale :",
    sliderMin: 1,
    sliderMax: 5
  },
  {
    id: "PERSONA_TEXTE_EXPLIQUE",
    bloc: 1,
    theme: "Persona",
    title: "Explique à quoi sert un persona",
    content: [
      "En 2-3 phrases, explique à quoi sert un persona dans une stratégie de marketing digital.",
      "Écris comme si tu devais convaincre un tuteur un peu sceptique."
    ],
    type: "text",
    responseType: "text",
    charLimit: 280,
    antiChatgptReminder: true
  },
  {
    id: "PERSONA_VIDEO_VALO",
    bloc: 1,
    theme: "Persona",
    title: "Vidéo - Persona que tu as construit",
    content: [
      "Pense à un persona que tu as déjà construit (en cours ou en projet).",
      "En 1 min max, présente : qui est ce persona, pour quelle marque / projet, comment il t'a aidé à prendre des décisions (ton, canaux, formats...)."
    ],
    type: "video",
    responseType: "video",
    antiChatgptReminder: true
  },
  {
    id: "PARCOURS_PERCEPTION",
    bloc: 1,
    theme: "Parcours client",
    title: "Parcours client & funnel",
    content: [
      "Évalue-toi sur ces points :"
    ],
    type: "multi_slider",
    responseType: "slider",
    sliders: [
      { label: "Je me sens capable de décrire le parcours client d'une marque (étapes, points de contact, irritants).", min: 1, max: 5, key: "parcours_description" },
      { label: "Je sais relier Conquête / Conversion / Rétention à des actions concrètes (ads, UX, email, etc.).", min: 1, max: 5, key: "ccr_actions" }
    ]
  },
  {
    id: "PARCOURS_TEXTE_EXPLIQUE",
    bloc: 1,
    theme: "Parcours client",
    title: "Cycle de vie vs parcours client",
    content: [
      "En 3-4 phrases max, explique la différence entre :",
      "Le cycle de vie client (vue entreprise) et le parcours client (vue utilisateur)."
    ],
    type: "text",
    responseType: "text",
    charLimit: 300,
    antiChatgptReminder: true
  },
  {
    id: "PARCOURS_VIDEO_VALO",
    bloc: 1,
    theme: "Parcours client",
    title: "Vidéo - Conquête / Conversion / Rétention",
    content: [
      "Choisis un site ou projet que tu connais bien.",
      "En 1 min, donne : 1 exemple d'action de Conquête, 1 exemple d'élément de Conversion, 1 levier de Rétention, et explique brièvement pourquoi tu les classes comme ça.",
      "Vidéo 1 (avant 9h30) peut être celle-ci si tu veux."
    ],
    type: "video",
    responseType: "video",
    milestoneHint: "Jalon 1 : cette vidéo doit être enregistrée avant 9h30"
  },

  // BLOC 2: Campagne 360 & UX/UI
  {
    id: "CAMP360_PERCEPTION",
    bloc: 2,
    theme: "Campagne 360",
    title: "Campagne marketing 360 (B2-PCMD)",
    content: [
      "Je sais expliquer ce qu'est une campagne marketing digital 360 (B2-PCMD)."
    ],
    type: "choice_slider",
    responseType: "choice_slider",
    choiceQuestion: "Où en es-tu ?",
    choices: ["Oui", "À peu près", "Non"],
    sliderLabel: "Ma confiance pour la présenter à un client ou un jury :",
    sliderMin: 1,
    sliderMax: 5
  },
  {
    id: "CAMP360_TEXTE_EXPLIQUE",
    bloc: 2,
    theme: "Campagne 360",
    title: 'Explique le "360"',
    content: [
      'En 2-3 phrases, explique ce que signifie "360" dans une campagne marketing.',
      "Donne au moins 2 supports différents dans ta réponse (ex : réseaux sociaux + emailing)."
    ],
    type: "text",
    responseType: "text",
    charLimit: 280,
    antiChatgptReminder: true
  },
  {
    id: "CAMP360_VIDEO_VALO",
    bloc: 2,
    theme: "Campagne 360",
    title: "Vidéo - Ce que tu as fait en campagne",
    content: [
      "Pense à un projet de campagne (dossier B2-PCMD ou projet vécu).",
      "En 1 min, raconte : l'objectif de la campagne, les principaux supports utilisés, ce que TOI tu as fait dedans (concret, pas 'on a...')."
    ],
    type: "video",
    responseType: "video",
    milestoneHint: "Jalon 2 : Vidéo 2 doit être enregistrée avant 10h10",
    antiChatgptReminder: true
  },
  {
    id: "UXUI_PERCEPTION",
    bloc: 2,
    theme: "UX/UI",
    title: "UX / UI d'un site",
    content: [
      "Je me sens capable d'identifier au moins 3 points UX/UI à améliorer sur une page e-commerce (clarté, rassurance, CTA, navigation...)."
    ],
    type: "slider",
    responseType: "slider",
    sliderLabel: "Mon niveau :",
    sliderMin: 1,
    sliderMax: 5
  },
  {
    id: "UXUI_TEXTE_EXPLIQUE",
    bloc: 2,
    theme: "UX/UI",
    title: "UX vs UI",
    content: [
      "En quelques phrases, explique avec tes mots la différence entre UX (expérience utilisateur) et UI (interface) sur un site."
    ],
    type: "text",
    responseType: "text",
    charLimit: 280,
    antiChatgptReminder: true
  },
  {
    id: "UXUI_VIDEO_VALO",
    bloc: 2,
    theme: "UX/UI",
    title: "Vidéo - Ton regard UX",
    content: [
      "Choisis un site que tu utilises souvent.",
      "En 1 min, explique : 1 chose que tu trouves très bien pour l'UX, 1 chose que tu améliorerais, ce que ça changerait pour le taux de conversion ou la satisfaction.",
      "Tu peux utiliser cette vidéo comme Vidéo 2 si tu préfères."
    ],
    type: "video",
    responseType: "video",
    milestoneHint: "Cette vidéo peut compter pour le Jalon 2 (avant 10h10)"
  },

  // BLOC 3: Buddy-Buddy
  {
    id: "BUDDY_CONSIGNE",
    bloc: 3,
    theme: "Buddy",
    title: "Buddy-Buddy : on se regarde",
    content: [
      "Mets-toi en binôme avec la personne à côté de toi.",
      "Chacun va : choisir UNE de ses vidéos du matin, la montrer à son buddy, remplir un mini feedback dans l'app.",
      "L'idée : t'entraîner au regard extérieur, comme un mini jury."
    ],
    type: "info",
    responseType: null
  },
  {
    id: "BUDDY_SELECT_VIDEO",
    bloc: 3,
    theme: "Buddy",
    title: "Choisis la vidéo à montrer",
    content: [
      "Sélectionne la vidéo que tu veux faire regarder à ton buddy.",
      "Tu peux choisir celle où tu veux le plus de feedback."
    ],
    type: "video_select",
    responseType: "choice"
  },
  {
    id: "BUDDY_FEEDBACK",
    bloc: 3,
    theme: "Buddy",
    title: "Feedback sur ton buddy",
    content: [
      "Réponds à ces questions sur la vidéo de ton buddy :"
    ],
    type: "buddy_feedback",
    responseType: "buddy",
    feedbackSliders: [
      { label: "J'ai compris le sujet présenté.", key: "comprehension" },
      { label: "La personne met clairement en valeur ce qu'elle a fait.", key: "valorisation" },
      { label: "La voix est claire et l'attitude globale fait pro.", key: "oral" },
      { label: "Si j'étais jury, j'aurais envie d'en savoir plus.", key: "curiosity" }
    ],
    textLabel: "Écris 1 point fort + 1 piste d'amélioration pour ton buddy.",
    charLimit: 200
  },

  // BLOC 4: KPIs, pilotage, outils, RSE
  {
    id: "KPIS_PERCEPTION",
    bloc: 4,
    theme: "KPIs",
    title: "Lire des résultats & KPIs (B3)",
    content: [
      "Je me sens capable de lire un tableau de résultats (CPC, CTR, taux de conversion, CA...) et d'en tirer 2-3 conclusions claires."
    ],
    type: "slider",
    responseType: "slider",
    sliderLabel: "Mon niveau :",
    sliderMin: 1,
    sliderMax: 5
  },
  {
    id: "KPIS_TEXTE_EXPLIQUE",
    bloc: 4,
    theme: "KPIs",
    title: "C'est quoi un bon KPI ?",
    content: [
      "Avec tes mots, explique ce qu'est un KPI.",
      "Donne un exemple de KPI vraiment utile pour un site e-commerce (évite 'nombre de likes')."
    ],
    type: "text",
    responseType: "text",
    charLimit: 300,
    antiChatgptReminder: true
  },
  {
    id: "KPIS_VIDEO_VALO",
    bloc: 4,
    theme: "KPIs",
    title: "Vidéo - Quand tu as lu des chiffres",
    content: [
      "Pense à une situation (cours, projet, stage) où tu as regardé des chiffres : stats réseaux, Google Analytics, reporting, etc.",
      "En 1 min, explique : ce que tu as observé, ce que tu en as conclu, ce que tu aurais proposé comme action corrective."
    ],
    type: "video",
    responseType: "video",
    milestoneHint: "Jalon 3 : Vidéo 3 doit être enregistrée avant 11h15",
    antiChatgptReminder: true
  },
  {
    id: "OUTILS_COLLAB",
    bloc: 4,
    theme: "Outils collaboratifs",
    title: "Outils collaboratifs",
    content: [
      "Je sais expliquer pourquoi un outil comme Trello, Slack, Notion, etc. est utile pour piloter un projet marketing digital en équipe."
    ],
    type: "slider_text",
    responseType: "slider_text",
    sliderLabel: "Mon niveau :",
    sliderMin: 1,
    sliderMax: 5,
    textLabel: "Donne un exemple concret où un outil collaboratif t'a aidé (ou aurait pu t'aider) dans un projet : qui fait quoi, et pourquoi c'était utile.",
    charLimit: 280
  },
  {
    id: "RSE_COMM_RESP",
    bloc: 4,
    theme: "RSE",
    title: "RSE & communication responsable",
    content: [
      "Je me sens capable d'intégrer des principes de communication responsable dans une campagne digitale (inclusion, impact environnemental, RGPD...)."
    ],
    type: "slider_text",
    responseType: "slider_text",
    sliderLabel: "Mon niveau :",
    sliderMin: 1,
    sliderMax: 5,
    textLabel: "Donne un exemple d'élément 'responsable' qu'on pourrait ajouter ou améliorer dans une campagne digitale (fréquence d'emails, ciblage, transparence des données, etc.).",
    charLimit: 280
  },

  // BLOC 5: Synthèse
  {
    id: "SYNTHESE_RADAR",
    bloc: 5,
    theme: "Synthèse",
    title: "Ton radar Grand Oral",
    content: [
      "À partir de tes auto-évaluations, voici ton radar :",
      "Choisis l'axe où tu te sens le plus fragile pour le Grand Oral / soutenance finale."
    ],
    type: "radar_choice",
    responseType: "choice",
    choices: [
      "Stratégie (B1-RS)",
      "Campagne & supports (B2-PCMD)",
      "Pilotage & analyse (B3-RAPO)",
      "Forme de l'oral (voix, posture, stress)"
    ]
  },
  {
    id: "SYNTHESE_ACTION",
    bloc: 5,
    theme: "Synthèse",
    title: "Ton action prioritaire pour cet après-midi",
    content: [
      "Écris 1 action concrète que tu veux faire pendant l'atelier de cet après-midi pour progresser sur cet axe.",
      "Exemples : travailler mon intro de 2 minutes, préparer 2 exemples chiffrés, clarifier un persona, m'entraîner à parler plus lentement."
    ],
    type: "text",
    responseType: "text",
    charLimit: 280
  }
];

export const BLOCS = [
  { id: 0, label: "Accueil & cadre", color: "#64748B" },
  { id: 1, label: "Stratégie / Persona / Parcours", color: "#4F46E5" },
  { id: 2, label: "Campagne 360 & UX/UI", color: "#FF6B6B" },
  { id: 3, label: "Buddy-Buddy", color: "#FBBF24" },
  { id: 4, label: "KPIs / Outils / RSE", color: "#10B981" },
  { id: 5, label: "Synthèse", color: "#8B5CF6" }
];

export const THEMES = [
  "Recommandation stratégique", "Persona", "Parcours client",
  "Campagne 360", "UX/UI", "KPIs", "Outils collaboratifs", "RSE", "Synthèse", "Buddy"
];

export const MILESTONES = [
  { id: 1, label: "Vidéo 1 enregistrée", deadline: "9h30", checkScreens: ["B1_RS_VIDEO_VALO", "PERSONA_VIDEO_VALO", "PARCOURS_VIDEO_VALO"] },
  { id: 2, label: "Bloc 1 + Vidéo 2", deadline: "10h10", checkScreens: ["CAMP360_VIDEO_VALO", "UXUI_VIDEO_VALO"] },
  { id: 3, label: "Vidéo 3 enregistrée", deadline: "11h15", checkScreens: ["KPIS_VIDEO_VALO"] },
  { id: 4, label: "Synthèse + axe prioritaire", deadline: "12h10", checkScreens: ["SYNTHESE_RADAR", "SYNTHESE_ACTION"] }
];

export function getSliderFeedback(value) {
  if (value <= 2) return "C'est ok : c'est justement ce qu'on va travailler cet après-midi.";
  if (value === 3) return "Pas mal ! Tu as des bases, on va les renforcer.";
  return "Super ! Tu pourras aller plus loin dans tes exemples au Grand Oral.";
}
