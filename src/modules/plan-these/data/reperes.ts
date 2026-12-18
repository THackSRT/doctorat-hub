export interface ReferenceSection {
  title: string;
  items: string[];
}

export const REPERES: ReferenceSection[] = [
  {
    title: "Règles d'usage de l'IA",
    items: [
      "Aucune donnée du Cirad ou des partenaires, ni le code source de MAELIA, dans un service d'IA externe sans accord écrit (art. 9 et 8.5).",
      "Aucune référence, aucun chiffre et aucun résultat issu de l'IA sans vérification dans la source.",
      "Déclarer l'usage de l'IA aux encadrants, dans les livrables et dans les articles.",
      "Maîtriser soi-même les méthodes : c'est vous que le jury interrogera."
    ]
  },
  {
    title: "Points clés du contrat",
    items: [
      "Réunion de suivi mensuelle avec les responsables scientifiques (art. 3.2).",
      "Le Cirad a 15 jours ouvrés pour commenter un livrable ; sans réponse, il est réputé accepté (art. 3.3).",
      "Paiement au plus tard le 25 du mois échu, sur facture (art. 5).",
      "Frais de mission, déplacement, hébergement et publication : accord préalable du Cirad (art. 4).",
      "Vous gardez la propriété de vos productions ; le Cirad a un droit d'usage gratuit et non exclusif (art. 8).",
      "Mentionner le Cirad et le projet dans toute publication (art. 8.3).",
      "Résiliation possible par chaque partie avec 30 jours de préavis (art. 10.3)."
    ]
  },
  {
    title: "Réduire les risques",
    items: [
      "Soumettre tôt l'article de revue systématique : il remplit L5 et fournit un chapitre.",
      "Viser d'abord une intégration de données simple pour L3, puis l'affiner.",
      "Obtenir dès le début l'accès aux données et à une infrastructure de calcul.",
      "Écrire la documentation et les tests au fil de l'eau, pas à la fin.",
      "Signaler par écrit, en réunion mensuelle, tout retard lié aux données ou aux tiers."
    ]
  }
];
