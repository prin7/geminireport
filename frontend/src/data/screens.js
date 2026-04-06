export const SCREENS = [
  // BLOC 0: Accueil & cadre
  {
    id: "ACCUEIL_BIENVENUE",
    bloc: 0, theme: "Accueil",
    title: "Voyons où vous en êtes pour le Grand Oral",
    content: [
      "Ce parcours d'auto-évaluation vous aide à faire le point avant la soutenance finale.",
      "En quelques minutes, vous pourrez repérer ce que vous maîtrisez déjà, ce qu'il faut encore renforcer, et votre axe prioritaire de progression."
    ],
    type: "welcome", responseType: null,
    isWelcome: true,
    reassurance: "Le but est de vous aider à vous situer de façon claire et honnête, pour mieux vous préparer.",
    noriMessage: "Bonjour, moi c'est Nori ! Je vous accompagne tout au long de ce parcours.",
    ctaText: "Commencer mon check-up"
  },
  {
    id: "REGLES_JALONS",
    bloc: 0, theme: "Accueil",
    title: "Les jalons de votre matinée",
    content: [
      "Pour vous aider à avancer, vous avez 4 jalons à respecter :",
      "Avant 9h30 : avoir enregistré votre Vidéo 1.",
      "Avant 10h10 : avoir fini les questions du Bloc 1 et enregistré votre Vidéo 2.",
      "Avant 11h15 : avoir enregistré votre Vidéo 3.",
      "Avant 12h10 : avoir complété votre radar de synthèse et choisi 1 axe prioritaire."
    ],
    type: "info", responseType: null
  },
  {
    id: "RULES_NO_CHATGPT",
    bloc: 0, theme: "Accueil",
    title: "Un parcours avec vos mots",
    content: [
      "Ici, l'objectif est de comprendre votre réflexion et vos mots, pas ceux d'un chatbot.",
      "Vous avez le droit de ne pas tout savoir, vous avez le droit d'être approximatif(ve).",
      "Vos réponses serviront à vous faire progresser pour le Grand Oral et la soutenance finale."
    ],
    type: "checkbox", responseType: "checkbox",
    checkboxLabel: "Je m'engage à répondre avec mes mots, sans utiliser ChatGPT ou une autre IA."
  },

  // TRANSITION BLOC 1
  {
    id: "TRANSITION_BLOC1",
    bloc: 1, theme: "Transition",
    title: "Parenthèse de Princia - Bloc 1",
    content: [
      "Dans ce bloc, l'objectif est d'évaluer le recul que vous avez sur les notions apprises. Ce que l'on cherche ici, c'est votre capacité à raisonner comme un professionnel : comprendre un marché, formaliser une cible et analyser un parcours client.",
      "Vous n'avez pas besoin d'avoir des années d'expérience pour bien répondre. Ce qui compte, c'est votre manière de réfléchir, de structurer vos idées et de justifier votre raisonnement."
    ],
    type: "info", responseType: null, isPrinciaTransition: true
  },

  // BLOC 1: Stratégie, persona, parcours
  {
    id: "B1_RS_PERCEPTION",
    bloc: 1, theme: "Recommandation stratégique",
    title: "Construire une recommandation stratégique",
    content: [
      "Ici, l'objectif est d'évaluer votre manière de raisonner face à une situation marketing."
    ],
    type: "multi_choice_quiz", responseType: "choice",
    questions: [
      {
        key: "q1_point_depart",
        label: "Selon vous, quel est le bon point de départ ?",
        choices: [
          "Identifier le problème ou l'opportunité à traiter",
          "Chercher directement des solutions marketing",
          "Choisir les meilleurs canaux de communication"
        ]
      },
      {
        key: "q2_enchainement",
        label: "Quel enchaînement vous paraît le plus juste pour construire une recommandation ?",
        choices: [
          "Problème → Diagnostic → Préconisations",
          "Canaux → Contenus → Budget",
          "Persona → Réseaux sociaux → KPI"
        ]
      },
      {
        key: "q3_reflexe",
        label: "Face à une entreprise qui a des résultats à améliorer, votre premier réflexe serait plutôt de :",
        choices: [
          "Comprendre ce qui bloque avant de recommander des actions",
          "Proposer rapidement des leviers pour gagner du temps",
          "Comparer la marque à ses concurrents avant tout"
        ]
      }
    ]
  },
  {
    id: "B1_RS_TEXTE_EXPLIQUE",
    bloc: 1, theme: "Recommandation stratégique",
    title: "Recommandation stratégique en marketing digital",
    content: [
      "En quelques lignes, expliquez ce qu'est une recommandation stratégique en marketing digital pour une entreprise.",
      "Imaginez que vous l'expliquez à quelqu'un qui ne connaît pas encore bien l'exercice."
    ],
    type: "text", responseType: "text", charLimit: 300, antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "B1_RS_VIDEO_VALO",
    bloc: 1, theme: "Recommandation stratégique",
    title: "Vidéo - ce que TU as fait (B1)",
    content: [
      "Si tu as déjà travaillé sur une reco stratégique, une étude de marché, un SWOT ou un plan d'action :",
      "Présente le contexte (marque / cas), dis ce que TOI tu as fait, dis ce que ça montre de tes compétences."
    ],
    type: "video", responseType: "video",
    milestoneHint: "Cette vidéo peut compter pour le Jalon 1 (avant 9h30)",
    antiChatgptReminder: true, videoDuration: 120, allowText: true, textCharLimit: 800
  },
  {
    id: "PERSONA_PERCEPTION",
    bloc: 1, theme: "Persona",
    title: "Persona : tu te sens comment ?",
    content: [
      "Je sais construire un persona précis et utile (besoins, motivations, freins, supports, habitudes d'achat...) et m'en servir pour orienter une stratégie digitale."
    ],
    type: "choice_slider", responseType: "choice_slider",
    choiceQuestion: "Où en es-tu ?",
    choices: ["Oui", "À peu près", "Non"],
    sliderLabel: "Mon niveau :",
    sliderMin: 1, sliderMax: 5,
    princiaMessages: {
      low: "OK, on est au début du chemin. Tu n'as pas besoin d'un persona parfait pour demain, mais tu as besoin d'en avoir UN à présenter au jury, même simple. C'est ce qu'on va construire.",
      mid: "Tu as des bases. L'enjeu maintenant, c'est que ton persona ne soit pas un 'portrait joli', mais un outil qui change vraiment tes choix de canaux, de messages, d'offres.",
      high: "Super. Garde en tête un exemple concret : 'Pour ce persona, on a choisi tel canal / tel ton / tel format, et voilà ce que ça a changé.' C'est exactement ce que le jury veut entendre."
    }
  },
  {
    id: "PERSONA_TEXTE_EXPLIQUE",
    bloc: 1, theme: "Persona",
    title: "Explique à quoi sert un persona",
    content: [
      "En 2-3 phrases, explique à quoi sert un persona dans une stratégie de marketing digital.",
      "Écris comme si tu devais convaincre un tuteur un peu sceptique."
    ],
    type: "text", responseType: "text", charLimit: 280, antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "PERSONA_VIDEO_VALO",
    bloc: 1, theme: "Persona",
    title: "Vidéo - Persona que tu as construit",
    content: [
      "Pense à un persona que tu as déjà construit (en cours ou en projet).",
      "En 2 min max, présente : qui est ce persona, pour quelle marque / projet, comment il t'a aidé à prendre des décisions (ton, canaux, formats...)."
    ],
    type: "video", responseType: "video",
    antiChatgptReminder: true, videoDuration: 120, allowText: true, textCharLimit: 800
  },
  {
    id: "PARCOURS_PERCEPTION",
    bloc: 1, theme: "Parcours client",
    title: "Parcours client & funnel",
    content: ["Évalue-toi sur ces points :"],
    type: "multi_slider", responseType: "slider",
    sliders: [
      { label: "Je me sens capable de décrire le parcours client d'une marque (étapes, points de contact, irritants).", min: 1, max: 5, key: "parcours_description" },
      { label: "Je sais relier Conquête / Conversion / Rétention à des actions concrètes (ads, UX, email, etc.).", min: 1, max: 5, key: "ccr_actions" }
    ],
    princiaMessages: {
      low: "Pas de panique. Le parcours client, c'est juste raconter l'histoire d'un client étape par étape. On va s'entraîner cet après-midi.",
      mid: "Bien. Pour le jury, l'important c'est de montrer que tu sais relier chaque étape à une action marketing concrète.",
      high: "Parfait. Prépare un exemple complet : 'Sur ce projet, voilà le parcours client, et voilà ce qu'on a mis en place à chaque étape.'"
    }
  },
  {
    id: "PARCOURS_TEXTE_EXPLIQUE",
    bloc: 1, theme: "Parcours client",
    title: "Cycle de vie vs parcours client",
    content: [
      "En 3-4 phrases max, explique la différence entre :",
      "Le cycle de vie client (vue entreprise) et le parcours client (vue utilisateur)."
    ],
    type: "text", responseType: "text", charLimit: 300, antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "PARCOURS_VIDEO_VALO",
    bloc: 1, theme: "Parcours client",
    title: "Raconte un parcours client avec le tunnel",
    content: [
      "Raconte l'histoire d'un client, de la première fois où il entend parler de la marque jusqu'au moment où il devient fidèle.",
      "En 2 min max, explique : ce que fait la marque en phase Conquête, ce qui se passe en Conversion, ce qui permet la Rétention, et ce que TU améliorerais dans ce parcours."
    ],
    type: "video", responseType: "video",
    milestoneHint: "Jalon 1 : cette vidéo doit être enregistrée avant 9h30",
    videoDuration: 120, allowText: true, textCharLimit: 800
  },

  // TRANSITION BLOC 2
  {
    id: "TRANSITION_BLOC2",
    bloc: 2, theme: "Transition",
    title: "Parenthèse de Princia - Bloc 2",
    content: [
      "Là, on passe en mode créateur·rice de dispositifs : campagnes, pages, contenus.",
      "Ce qui m'intéresse : est-ce que tu comprends pourquoi on choisit tel canal, tel format, tel bouton, pas juste 'parce que tout le monde le fait'. Pense toujours : 'qu'est-ce que ça change pour le client ?'."
    ],
    type: "info", responseType: null, isPrinciaTransition: true
  },

  // BLOC 2: Campagne 360 & UX/UI
  {
    id: "CAMP360_PERCEPTION",
    bloc: 2, theme: "Campagne 360",
    title: "Campagne marketing 360 (B2-PCMD)",
    content: [
      "Je sais expliquer ce qu'est une campagne marketing digital 360 (B2-PCMD)."
    ],
    type: "choice_slider", responseType: "choice_slider",
    choiceQuestion: "Où en es-tu ?",
    choices: ["Oui", "À peu près", "Non"],
    sliderLabel: "Ma confiance pour la présenter à un client ou un jury :",
    sliderMin: 1, sliderMax: 5,
    princiaMessages: {
      low: "C'est le moment d'apprendre. Le 360, c'est simplement savoir combiner plusieurs canaux pour toucher ta cible à différents moments. On va structurer ça ensemble.",
      mid: "Tu vois le concept. Maintenant, entraîne-toi à expliquer POURQUOI tu choisis chaque canal, pas juste les lister.",
      high: "Bravo. Pour impressionner le jury, montre la cohérence : comment chaque canal renforce les autres dans ta campagne."
    }
  },
  {
    id: "CAMP360_TEXTE_EXPLIQUE",
    bloc: 2, theme: "Campagne 360",
    title: 'Explique le "360"',
    content: [
      'En 2-3 phrases, explique ce que signifie "360" dans une campagne marketing.',
      "Donne au moins 2 supports différents dans ta réponse (ex : réseaux sociaux + emailing)."
    ],
    type: "text", responseType: "text", charLimit: 280, antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "CAMP360_VIDEO_VALO",
    bloc: 2, theme: "Campagne 360",
    title: "Vidéo - Ce que tu as fait en campagne",
    content: [
      "Pense à un projet de campagne (dossier B2-PCMD ou projet vécu).",
      "En 2 min, raconte : l'objectif de la campagne, les principaux supports utilisés, ce que TOI tu as fait dedans (concret, pas 'on a...')."
    ],
    type: "video", responseType: "video",
    milestoneHint: "Jalon 2 : Vidéo 2 doit être enregistrée avant 10h10",
    antiChatgptReminder: true, videoDuration: 120, allowText: true, textCharLimit: 800
  },
  {
    id: "UXUI_PERCEPTION",
    bloc: 2, theme: "UX/UI",
    title: "UX / UI d'un site",
    content: [
      "Je me sens capable d'identifier au moins 3 points UX/UI à améliorer sur une page e-commerce (clarté, rassurance, CTA, navigation...)."
    ],
    type: "slider", responseType: "slider",
    sliderLabel: "Mon niveau :",
    sliderMin: 1, sliderMax: 5,
    princiaMessages: {
      low: "Pas grave. L'UX/UI, ça s'apprend en regardant. Cet après-midi, on va analyser une vraie page ensemble.",
      mid: "Bien. Le jury attend que tu saches nommer ce que tu observes : est-ce un problème d'UX (parcours) ou d'UI (visuel) ?",
      high: "Top. Prépare-toi à dire : 'J'améliorerais ça, et ça changerait tel indicateur (taux de conversion, temps passé...).'  "
    }
  },
  {
    id: "UXUI_ANALYSE_PAGE",
    bloc: 2, theme: "UX/UI",
    title: "Regard UX sur une page",
    content: [
      "Imagine une page produit e-commerce que tu connais bien (Amazon, Fnac, un site de mode...).",
      "Réponds aux 3 questions ci-dessous :"
    ],
    type: "multi_text", responseType: "text",
    questions: [
      { key: "ux_positive", label: "Note 2 éléments qui aident un visiteur à comprendre rapidement l'offre.", charLimit: 300 },
      { key: "ux_improve", label: "Note 2 éléments que tu améliorerais pour rassurer ou pousser à l'action.", charLimit: 300 },
      { key: "ux_note", label: "Sur 10, quelle note tu mets à cette page pour la conversion, et pourquoi ?", charLimit: 200 }
    ],
    antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "UXUI_TEXTE_EXPLIQUE",
    bloc: 2, theme: "UX/UI",
    title: "UX vs UI",
    content: [
      "Quand tu proposes des améliorations sur une page, dis-toi : est-ce que je parle plutôt d'UX (expérience) ou d'UI (interface) ?",
      "Explique la différence en quelques lignes."
    ],
    type: "text", responseType: "text", charLimit: 280, antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "UXUI_VIDEO_VALO",
    bloc: 2, theme: "UX/UI",
    title: "Vidéo - Ton regard UX",
    content: [
      "Choisis un site que tu utilises souvent.",
      "En 2 min, explique : 1 chose que tu trouves très bien pour l'UX, 1 chose que tu améliorerais, ce que ça changerait pour le taux de conversion ou la satisfaction."
    ],
    type: "video", responseType: "video",
    milestoneHint: "Cette vidéo peut compter pour le Jalon 2 (avant 10h10)",
    videoDuration: 120, allowText: true, textCharLimit: 800
  },

  // TRANSITION BUDDY
  {
    id: "TRANSITION_BUDDY",
    bloc: 3, theme: "Transition",
    title: "Parenthèse de Princia - Buddy-Buddy",
    content: [
      "Pause : on sort de sa propre tête.",
      "Être pro, ce n'est pas seulement parler de soi, c'est aussi savoir regarder un autre, formuler un feedback utile et se laisser challenger. Prends ce moment au sérieux : tu joues le rôle de mini jury."
    ],
    type: "info", responseType: null, isPrinciaTransition: true
  },

  // BLOC 3: Buddy-Buddy
  {
    id: "BUDDY_CONSIGNE",
    bloc: 3, theme: "Buddy",
    title: "Buddy-Buddy : on se regarde",
    content: [
      "Mets-toi en binôme avec la personne à côté de toi.",
      "Chacun va : choisir UNE de ses vidéos du matin, la montrer à son buddy, remplir un mini feedback dans l'app.",
      "L'idée : t'entraîner au regard extérieur, comme un mini jury."
    ],
    type: "info", responseType: null
  },
  {
    id: "BUDDY_SELECT_VIDEO",
    bloc: 3, theme: "Buddy",
    title: "Choisis la vidéo à montrer",
    content: [
      "Sélectionne la vidéo que tu veux faire regarder à ton buddy.",
      "Tu peux choisir celle où tu veux le plus de feedback."
    ],
    type: "video_select", responseType: "choice"
  },
  {
    id: "BUDDY_FEEDBACK",
    bloc: 3, theme: "Buddy",
    title: "Feedback sur ton buddy",
    content: ["Réponds à ces questions sur la vidéo de ton buddy :"],
    type: "buddy_feedback", responseType: "buddy",
    feedbackSliders: [
      { label: "J'ai compris le sujet présenté.", key: "comprehension" },
      { label: "La personne met clairement en valeur ce qu'elle a fait.", key: "valorisation" },
      { label: "La voix est claire et l'attitude globale fait pro.", key: "oral" },
      { label: "Si j'étais jury, j'aurais envie d'en savoir plus.", key: "curiosity" }
    ],
    textLabel: "Écris 1 point fort + 1 piste d'amélioration pour ton buddy.",
    charLimit: 200
  },

  // TRANSITION BLOC 3
  {
    id: "TRANSITION_BLOC3",
    bloc: 4, theme: "Transition",
    title: "Parenthèse de Princia - Bloc 3",
    content: [
      "Dernier bloc : je regarde ton côté pilote.",
      "Est-ce que tu es capable de lire une situation, tirer 2-3 conclusions et proposer une ou deux actions concrètes, réalistes, responsables ? C'est exactement ce qu'on attend de toi dans le B3 et au Grand Oral."
    ],
    type: "info", responseType: null, isPrinciaTransition: true
  },

  // BLOC 4: KPIs, pilotage, outils, RSE
  {
    id: "KPIS_EXERCICE_TABLEAU",
    bloc: 4, theme: "KPIs",
    title: "Exercice - Tu lis quoi dans ces résultats ?",
    content: [
      "Voici les résultats d'une campagne e-commerce :"
    ],
    type: "kpi_exercise", responseType: "text",
    tableData: {
      headers: ["Indicateur", "Avant campagne", "Après campagne"],
      rows: [
        ["CPC (coût par clic)", "0,85 €", "0,62 €"],
        ["CTR (taux de clic)", "1,2 %", "2,8 %"],
        ["Taux de conversion", "1,8 %", "1,4 %"],
        ["Panier moyen", "47 €", "52 €"],
        ["CA mensuel", "12 400 €", "15 800 €"]
      ]
    },
    questions: [
      { key: "kpi_positive", label: "Note une chose POSITIVE que tu observes dans ce tableau.", charLimit: 250 },
      { key: "kpi_problem", label: "Note une chose PROBLÉMATIQUE.", charLimit: 250 },
      { key: "kpi_action", label: "Propose UNE action concrète que tu suggérerais à ton manager.", charLimit: 300 }
    ],
    antiChatgptReminder: true, aiEvaluate: true
  },
  {
    id: "KPIS_PERCEPTION",
    bloc: 4, theme: "KPIs",
    title: "Lire des résultats & KPIs (B3)",
    content: [
      "Je me sens capable de lire un tableau de résultats (CPC, CTR, taux de conversion, CA...) et d'en tirer 2-3 conclusions claires."
    ],
    type: "slider", responseType: "slider",
    sliderLabel: "Mon niveau :",
    sliderMin: 1, sliderMax: 5,
    princiaMessages: {
      low: "C'est normal si les chiffres te font peur. L'important, c'est de savoir lire une tendance et proposer une action. On va s'entraîner.",
      mid: "Bien. Pour le jury, ne te contente pas de lire : explique ce que tu ferais différemment à partir de ces données.",
      high: "Excellent. Prépare un cas concret : 'J'ai lu tel rapport, j'ai vu que..., j'ai proposé..., et voilà le résultat.' C'est en or pour le Grand Oral."
    }
  },
  {
    id: "KPIS_TEXTE_EXPLIQUE",
    bloc: 4, theme: "KPIs",
    title: "Les KPIs, ça sert à quoi vraiment ?",
    content: [
      "Avec tes mots, explique pourquoi on ne fait pas de marketing sérieux sans KPIs. Qu'est-ce qui se passe dans une équipe si personne ne mesure rien ?",
      "Donne au moins UN exemple concret (même petit) où un KPI aurait pu aider à décider quoi amplifier, quoi corriger ou quoi arrêter."
    ],
    type: "text", responseType: "text", charLimit: 600, antiChatgptReminder: true, aiEvaluate: true,
    reminderText: "Tes mots à toi, pas ceux d'un chatbot. Si tu n'as jamais eu de KPIs en alternance, tu peux inventer un cas réaliste."
  },
  {
    id: "KPIS_VIDEO_VALO",
    bloc: 4, theme: "KPIs",
    title: "Vidéo - Quand tu as lu des chiffres",
    content: [
      "Pense à une situation (cours, projet, stage) où tu as regardé des chiffres : stats réseaux, Google Analytics, reporting, etc.",
      "En 2 min, explique : ce que tu as observé, ce que tu en as conclu, ce que tu aurais proposé comme action corrective."
    ],
    type: "video", responseType: "video",
    milestoneHint: "Jalon 3 : Vidéo 3 doit être enregistrée avant 11h15",
    antiChatgptReminder: true, videoDuration: 120, allowText: true, textCharLimit: 800
  },
  {
    id: "OUTILS_COLLAB",
    bloc: 4, theme: "Outils collaboratifs",
    title: "Outils collaboratifs",
    content: [
      "Je sais expliquer pourquoi un outil comme Trello, Slack, Notion, etc. est utile pour piloter un projet marketing digital en équipe."
    ],
    type: "slider_text", responseType: "slider_text",
    sliderLabel: "Mon niveau :",
    sliderMin: 1, sliderMax: 5,
    textLabel: "Donne un exemple concret où un outil collaboratif t'a aidé (ou aurait pu t'aider) dans un projet : qui fait quoi, et pourquoi c'était utile.",
    charLimit: 280,
    princiaMessages: {
      low: "Les outils, ça s'apprend vite. L'important pour le jury : montre que tu sais organiser un travail d'équipe, même avec un outil simple.",
      mid: "Bien. Le jury veut voir que tu choisis un outil en fonction du besoin, pas par habitude. Explique le 'pourquoi' de ton choix.",
      high: "Top. Si tu peux montrer un exemple de tableau de bord ou d'organisation d'équipe que tu as mis en place, c'est un vrai plus."
    }
  },
  {
    id: "RSE_COMM_RESP",
    bloc: 4, theme: "RSE",
    title: "RSE & communication responsable",
    content: [
      "Je me sens capable d'intégrer des principes de communication responsable dans une campagne digitale (inclusion, impact environnemental, RGPD...)."
    ],
    type: "slider_text", responseType: "slider_text",
    sliderLabel: "Mon niveau :",
    sliderMin: 1, sliderMax: 5,
    textLabel: "Donne un exemple d'élément 'responsable' qu'on pourrait ajouter ou améliorer dans une campagne digitale (fréquence d'emails, ciblage, transparence des données, etc.).",
    charLimit: 280,
    princiaMessages: {
      low: "La RSE en marketing digital, c'est pas que du greenwashing. Même un petit geste (réduire la fréquence d'emails, respecter le RGPD) compte. On va en parler.",
      mid: "Tu vois le sujet. Pour le jury, prépare un exemple concret : 'Dans cette campagne, on aurait pu faire ça pour être plus responsable.'",
      high: "Excellent. C'est un vrai différenciateur au Grand Oral. Si tu peux relier RSE et performance (moins d'emails = meilleur taux d'ouverture), c'est du bonus."
    }
  },

  // BLOC 5: Synthèse
  {
    id: "SYNTHESE_RADAR",
    bloc: 5, theme: "Synthèse",
    title: "Ton radar Grand Oral",
    content: [
      "À partir de tes auto-évaluations, voici ton radar :",
      "Choisis l'axe où tu te sens le plus fragile pour le Grand Oral / soutenance finale."
    ],
    type: "radar_choice", responseType: "choice",
    choices: [
      "Stratégie (B1-RS)",
      "Campagne & supports (B2-PCMD)",
      "Pilotage & analyse (B3-RAPO)",
      "Forme de l'oral (voix, posture, stress)"
    ]
  },
  {
    id: "SYNTHESE_ACTION",
    bloc: 5, theme: "Synthèse",
    title: "Ton action prioritaire pour cet après-midi",
    content: [
      "Écris 1 action concrète que tu veux faire pendant l'atelier de cet après-midi pour progresser sur cet axe.",
      "Exemples : travailler mon intro de 2 minutes, préparer 2 exemples chiffrés, clarifier un persona, m'entraîner à parler plus lentement."
    ],
    type: "text", responseType: "text", charLimit: 280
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
  "Campagne 360", "UX/UI", "KPIs", "Outils collaboratifs", "RSE", "Synthèse", "Buddy", "Transition"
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

export function getPrinciaMessage(screen, sliderValue) {
  if (!screen.princiaMessages) return null;
  if (sliderValue <= 2) return screen.princiaMessages.low;
  if (sliderValue === 3) return screen.princiaMessages.mid;
  return screen.princiaMessages.high;
}
