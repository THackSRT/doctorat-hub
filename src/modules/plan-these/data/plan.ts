import type { Deliverable } from '../domain';

// Plan de thèse : les livrables L1–L7 reprennent l'article 3 du contrat de prestation.
// « m » = échéance cible en mois depuis le début du contrat (fin du mois m ; décimales acceptées).
// « E-n » = n mois avant la fin du contrat (la fin dépend de la durée réglée).
export const PLAN: Deliverable[] = [
  {
    id: "P0",
    code: "P0",
    short: "Démarrage",
    title: "Démarrage et administratif",
    window: [0, 3],
    due: 3,
    summary:
      "Tout ce qui doit être réglé pour démarrer sereinement : contrat, assurance, inscription, accès aux données et au calcul.",
    tasks: [
      { id: "p0-1", m: 0, t: "Obtenir le contrat corrigé (durée de 36 mois, date de signature, numérotation, art. 4) et le signer", tip: "À joindre : scan de la carte d'identité et attestation d'assurance." },
      { id: "p0-2", m: 0, t: "Clarifier quelle assurance est exigée et fournir l'attestation", tip: "L'article 6 demande une responsabilité civile professionnelle ; le premier mail parlait d'une assurance « risque de la vie »." },
      { id: "p0-3", m: 0, t: "Finaliser l'inscription en doctorat à l'école doctorale (I2S)" },
      { id: "p0-4", m: 1, t: "Réunion de lancement avec les encadrants : périodes en France, majoration, frais de voyage" },
      { id: "p0-5", m: 2, t: "Faire acter par écrit (avenant ou mail validé) les périodes en France et la règle d'usage de l'IA", tip: "Le contrat ne dit rien de l'IA. Proposer une clause : aide autorisée, vérification humaine, aucune donnée confidentielle envoyée à un service externe sans accord, usage déclaré." },
      { id: "p0-6", m: 1, t: "Vérifier le statut fiscal nécessaire pour facturer et préparer un modèle de facture mensuelle", tip: "Paiement au plus tard le 25 du mois échu, sur présentation d'une facture (art. 5)." },
      { id: "p0-7", m: 1, t: "Installer l'environnement de travail : dépôt Git, gestionnaire de références, journal de bord, sauvegardes" },
      { id: "p0-8", m: 1, t: "Fixer une date récurrente pour la réunion mensuelle de suivi (art. 3.2)" },
      { id: "p0-9", m: 2, t: "Demander l'accès aux données des cas d'étude (Sénégal, La Réunion) et identifier les interlocuteurs" },
      { id: "p0-10", m: 2, t: "Lire la charte du doctorat et noter les obligations de l'école doctorale (formations, comité de suivi individuel)" },
      { id: "p0-11", m: 3, t: "Demander l'accès à une infrastructure de calcul pour les explorations OpenMOLE", tip: "Explorer des trajectoires avec MAELIA demande beaucoup de calcul ; le contrat ne prévoit rien à ce sujet." },
      { id: "p0-12", m: 3, t: "Rédiger ou rejoindre le plan de gestion des données du projet", tip: "Vérifier si le projet AgriFutur en a déjà un." }
    ]
  },
  {
    id: "L1",
    code: "L1",
    short: "Revue biblio.",
    title: "Revue bibliographique et cadre conceptuel",
    window: [0, 6],
    due: 6,
    summary:
      "Revue de la littérature (jumeaux numériques, SMA, intégration dynamique de données), état des lieux MAELIA–OpenMOLE, verrous et premier cadre tactique/stratégique.",
    tasks: [
      { id: "l1-1", m: 2, t: "Récupérer les textes intégraux manquants par voie légale (accès ouvert, accès institutionnel, demande aux auteurs)" },
      { id: "l1-2", m: 3, t: "Terminer l'extraction des données et l'évaluation de la qualité des études incluses" },
      { id: "l1-3", m: 4, t: "Synthèse thématique : jumeaux numériques, modélisation multi-agent, assimilation et intégration de données" },
      { id: "l1-4", m: 4, t: "Analyser les approches de caractérisation des trajectoires, des irréversibilités et des futurs accessibles" },
      { id: "l1-5", m: 4.5, t: "Faire l'état des lieux des capacités de MAELIA et de son articulation avec OpenMOLE" },
      { id: "l1-6", m: 5, t: "Identifier les principaux verrous scientifiques et techniques" },
      { id: "l1-7", m: 5, t: "Proposer un premier cadre conceptuel distinguant le tactique et le stratégique" },
      { id: "l1-8", m: 5.5, t: "Rédiger le rapport L1 et le faire relire par les encadrants", tip: "Viser deux semaines d'avance sur l'échéance." },
      { id: "l1-9", m: 6, t: "Transmettre L1 au correspondant scientifique du Cirad", tip: "Le Cirad a 15 jours ouvrés pour faire ses observations ; sans réponse, le livrable est réputé accepté (art. 3.3)." }
    ]
  },
  {
    id: "L2",
    code: "L2",
    short: "Formalisation",
    title: "Formalisation du système et protocole de modélisation",
    window: [6, 12],
    due: 12,
    summary:
      "Trajectoires étudiées, variables et indicateurs, inventaire des données et de leurs temporalités, architecture d'intégration et protocoles d'évaluation.",
    tasks: [
      { id: "l2-1", m: 8, t: "Formaliser les trajectoires (biophysiques, techniques, d'usage) et les mécanismes d'ouverture, de fermeture et de verrouillage" },
      { id: "l2-2", m: 9, t: "Définir les variables d'état, paramètres, contraintes et indicateurs" },
      { id: "l2-3", m: 9, t: "Inventorier et caractériser les sources de données intégrables dans MAELIA" },
      { id: "l2-4", m: 10, t: "Analyser les temporalités des observations et des simulations" },
      { id: "l2-5", m: 10, t: "Proposer l'architecture d'intégration, de recalage et de synchronisation" },
      { id: "l2-6", m: 11, t: "Définir les protocoles d'évaluation des développements" },
      { id: "l2-7", m: 11, t: "Choisir et décrire le ou les cas d'étude et les données disponibles", tip: "Si des données manquent, le signaler par écrit : le contrat prévoit « sous réserve de la disponibilité des données »." },
      { id: "l2-8", m: 12, t: "Rédiger et transmettre le document méthodologique L2" }
    ]
  },
  {
    id: "L3",
    code: "L3",
    short: "Prototype v1",
    title: "Première version fonctionnelle du prototype",
    window: [12, 18],
    due: 18,
    summary:
      "Prototype qui intègre des données actualisées dans MAELIA et révise tout ou partie de l'état simulé, avec code, documentation et premier protocole OpenMOLE.",
    tasks: [
      { id: "l3-1", m: 13, t: "Cartographier les points d'entrée de MAELIA et le format des données d'entrée" },
      { id: "l3-2", m: 14, t: "Mettre en place la sauvegarde et la restauration de l'état simulé" },
      { id: "l3-3", m: 15, t: "Construire la chaîne d'ingestion des données actualisées" },
      { id: "l3-4", m: 16, t: "Implémenter une première méthode simple de révision de l'état simulé", tip: "Commencer simple (réinitialisation à dates fixes) : le contrat dit « tout ou partie de l'état simulé »." },
      { id: "l3-5", m: 16, t: "Rendre les exécutions reproductibles (GAMA headless, conteneurs) et écrire les tests" },
      { id: "l3-6", m: 17, t: "Écrire un premier protocole d'exploration OpenMOLE (petit plan d'expériences)" },
      { id: "l3-7", m: 17, t: "Rédiger la documentation technique (architecture, hypothèses, conditions d'exécution)" },
      { id: "l3-8", m: 18, t: "Rédiger le rapport intermédiaire et remettre L3 avec les codes sources" }
    ]
  },
  {
    id: "L4",
    code: "L4",
    short: "Modèle consolidé",
    title: "Modèle consolidé et analyse des résultats",
    window: [18, 24],
    due: 24,
    summary:
      "Dispositif consolidé, mesure des écarts simulé/observé, explorations OpenMOLE reproductibles, analyse des futurs possibles sur les cas d'étude.",
    tasks: [
      { id: "l4-1", m: 20, t: "Consolider le dispositif d'intégration des données" },
      { id: "l4-2", m: 20, t: "Mettre au point les méthodes de mesure des écarts entre trajectoires simulées et observations" },
      { id: "l4-3", m: 20, t: "Présenter les premiers résultats (séminaire, journée de recherche ou conférence)" },
      { id: "l4-4", m: 21, t: "Écrire des protocoles OpenMOLE reproductibles à grande échelle" },
      { id: "l4-5", m: 22, t: "Analyser l'ouverture, la fermeture et le verrouillage des futurs, les seuils et les fenêtres d'opportunité" },
      { id: "l4-6", m: 23, t: "Appliquer les méthodes au(x) cas d'étude" },
      { id: "l4-7", m: 23, t: "Discuter performances, incertitudes, limites et perspectives" },
      { id: "l4-8", m: 24, t: "Remettre L4" }
    ]
  },
  {
    id: "L5",
    code: "L5",
    short: "Article",
    title: "Article scientifique soumis",
    window: [6, 30],
    due: 30,
    summary:
      "Échéance indicative entre M+24 et M+30. Le livrable est rempli dès la soumission d'un manuscrit complet : un article tiré de la revue systématique peut le sécuriser très tôt.",
    tasks: [
      { id: "l5-1", m: 6, t: "Choisir la revue cible pour l'article de revue systématique et lire sa politique sur l'IA" },
      { id: "l5-2", m: 8, t: "Rédiger l'article de revue systématique (PRISMA 2020, rôle des agents IA décrit)" },
      { id: "l5-3", m: 9, t: "Faire relire par les encadrants et les co-auteurs" },
      { id: "l5-4", m: 10, t: "Soumettre l'article de revue : le livrable L5 est rempli", tip: "La soumission suffit ; l'acceptation n'est pas une condition (art. 3.1)." },
      { id: "l5-5", m: 14, t: "Répondre aux relecteurs de la revue" },
      { id: "l5-6", m: 22, t: "Faire le plan d'un deuxième article (méthode et résultats du prototype)" },
      { id: "l5-7", m: 28, t: "Soumettre le deuxième article" }
    ]
  },
  {
    id: "L6",
    code: "L6",
    short: "Manuscrit",
    title: "Manuscrit de thèse",
    window: [24, "E-3"],
    due: "E-3",
    summary:
      "Version complète au plus tard trois mois avant la fin du contrat. Les livrables et les articles servent de chapitres.",
    tasks: [
      { id: "l6-1", m: 24, t: "Faire valider le plan détaillé de la thèse par les encadrants" },
      { id: "l6-2", m: "E-10", t: "Rédiger les chapitres état de l'art et cadre conceptuel (à partir de L1 et L2)" },
      { id: "l6-3", m: "E-7", t: "Rédiger les chapitres méthodes et prototype (à partir de L3 et L4)" },
      { id: "l6-4", m: "E-5", t: "Rédiger le chapitre résultats et discussion" },
      { id: "l6-5", m: "E-4", t: "Rédiger l'introduction, la conclusion et les résumés ; faire relire la version complète" },
      { id: "l6-6", m: "E-3", t: "Remettre le manuscrit complet" },
      { id: "l6-7", m: "E-3", t: "Lancer les démarches de soutenance auprès de l'école doctorale (rapporteurs, jury)", tip: "Suivre le calendrier et les règles de l'école doctorale." }
    ]
  },
  {
    id: "L7",
    code: "L7",
    short: "Rapport final",
    title: "Rapport final et remise des éléments",
    window: ["E-3", "E"],
    due: "E",
    summary:
      "Code, modules d'intégration, chaînes OpenMOLE, configurations et données de test, documentation, perspectives d'intégration dans MAELIA.",
    tasks: [
      { id: "l7-1", m: "E-2", t: "Nettoyer et documenter le code (installation, exécution, maintenance)" },
      { id: "l7-2", m: "E-2", t: "Rassembler les chaînes OpenMOLE, configurations et jeux de test pour la reproductibilité" },
      { id: "l7-3", m: "E-2", t: "Vérifier les licences (MAELIA, OpenMOLE) et les modalités de dépôt avec les encadrants (art. 8.5)" },
      { id: "l7-4", m: "E-1", t: "Rédiger la synthèse des perspectives d'intégration dans MAELIA" },
      { id: "l7-5", m: "E", t: "Remettre le rapport final et l'ensemble des éléments" }
    ]
  },
  {
    id: "D",
    code: "Doc",
    short: "Doctorat",
    title: "Suivi du doctorat",
    window: [0, "E"],
    due: "E",
    summary:
      "Jalons de l'école doctorale. Les dates exactes sont fixées par l'école doctorale : ajustez-les en ajoutant vos propres tâches.",
    tasks: [
      { id: "d-1", m: 11, t: "Comité de suivi individuel (CSI), année 1", tip: "Date fixée par l'école doctorale : à vérifier." },
      { id: "d-2", m: 12, t: "Réinscription en 2e année" },
      { id: "d-3", m: 23, t: "Comité de suivi individuel (CSI), année 2" },
      { id: "d-4", m: 24, t: "Réinscription en 3e année" },
      { id: "d-5", m: 30, t: "Avoir suivi les formations doctorales exigées par l'école doctorale" }
    ]
  }
];
