// Textes de l'Atelier Bouquet, partagés entre la page (Reservation.tsx) et le HTML
// envoyé aux moteurs de recherche et aux IA (vite.config.ts). À modifier ici seulement.

// Largeurs des versions légères des photos (créées au build)
export const IMAGE_WIDTHS = [480, 800, 1200];

export const DEPOSIT = 150;
export const PHONE = '212660226065'; // format international, chiffres seulement

export const PLACE = {
  name: 'Syllabus Coworking',
  area: 'Bd Ghandi',
  street: '16 Rue des Asphodèles, 6e étage, Bd Ghandi',
  address: '16 Rue des Asphodèles, 6e étage, Bd Ghandi, Casablanca',
  near: 'Près de la station de tram Ghandi et de Ghandi Mall',
  map: 'https://maps.app.goo.gl/cqphMjwMwQ3QkiWG7',
};

export const SEO = {
  url: 'https://www.zethnika.com/atelier-bouquet',
  image: 'https://www.zethnika.com/images/atelier/hero-bougies.jpg',
  title: 'Atelier bougies parfumées à Casablanca | Zethnika',
  description:
    'Atelier bougies à Casablanca (Bd Ghandi) : 3 heures entre amies pour apprendre à fabriquer vos bougies et créer votre bouquet de bougies parfumées. Dès 400 DH.',
};

export const PRESENTATION = [
  "L'Atelier Bouquet by Zethnika est un atelier bougies parfumées de 3 heures, au cœur de Casablanca. Vous apprenez à fabriquer vos bougies de A à Z : préparer la cire, choisir vos parfums et vos couleurs, puis donner forme à vos créations.",
  "Vous composez ensuite votre propre bouquet de bougies parfumées, guidée à chaque étape par notre animatrice. Aucune expérience n'est nécessaire.",
  "Venez entre amies, entre sœurs ou en duo : on discute, on rit, on crée autour d'un thé. Et chacune repart avec son bouquet fait main, à garder ou à offrir.",
];

export const FAQS = [
  {
    q: "C'est quoi, l'Atelier Bouquet Zethnika ?",
    a: "C'est un atelier bougies parfumées de 3 heures à Casablanca, le samedi, chez Syllabus Coworking (Bd Ghandi), près du tram Ghandi et de Ghandi Mall. Vous apprenez à fabriquer vos bougies, vous choisissez vos parfums et vous composez votre propre bouquet de bougies parfumées, que vous emportez chez vous. 400 DH pour 1 personne, 750 DH pour 2.",
  },
  {
    q: 'Faut-il savoir faire des bouquets ?',
    a: 'Pas du tout. L\'atelier est pensé pour les débutantes : l\'animatrice vous montre chaque geste et vous accompagne jusqu\'au bouquet fini.',
  },
  {
    q: 'Combien de temps dure l\'atelier ?',
    a: 'Environ 3 heures, thé et photos compris. Vous repartez avec votre bouquet parfumé et emballé.',
  },
  {
    q: 'Comment ma place est-elle confirmée ?',
    a: `Après le formulaire, nous vous recontactons sur WhatsApp. Votre place est confirmée par un acompte de ${DEPOSIT} DH (virement ou CashPlus) ; le reste se règle le jour de l'atelier.`,
  },
  {
    q: 'Et si je ne peux plus venir ?',
    a: 'Prévenez-nous au moins 48 h avant : votre acompte est reporté sur un autre atelier. En cas d\'absence sans prévenir, l\'acompte est conservé.',
  },
  {
    q: 'Peut-on privatiser l\'atelier ?',
    a: 'Oui, dès 8 personnes : anniversaire, EVJF, baby shower ou équipe. Choisissez « Groupe privé » dans le formulaire et nous fixons la date ensemble.',
  },
  {
    q: 'Peut-on offrir l\'atelier ?',
    a: 'Oui, la carte cadeau Zethnika (400 DH) est disponible sur demande, idéale pour un anniversaire. Remplissez le formulaire et dites-le-nous quand nous vous recontactons.',
  },
];
