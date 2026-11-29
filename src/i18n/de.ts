import { APP_NAME } from '../app/config';

/**
 * German message catalogue. All user-facing strings live here so a second
 * language can be added later without touching components.
 */
export const de = {
  app: {
    name: APP_NAME,
    tagline: 'Lernbegleitung für Nachhilfe',
    skipToContent: 'Zum Inhalt springen',
    mainNavigation: 'Hauptnavigation',
  },
  nav: {
    children: 'Kinder',
    curriculum: 'Lehrplan',
    groups: 'Gruppen',
    settings: 'Einstellungen',
  },
  underConstruction: {
    title: 'Dieser Bereich ist noch im Bau',
    text: 'Die App entsteht Schritt für Schritt. Den aktuellen Stand zeigt der Fahrplan.',
    roadmapLink: 'Fahrplan auf GitHub öffnen',
  },
  pages: {
    children: {
      title: 'Kinder',
      intro: 'Hier erscheinen bald alle Kinder, die Sie begleiten.',
    },
    curriculum: {
      title: 'Lehrplan',
      intro: 'Hier lassen sich bald alle Schulformen, Fächer und Lernziele durchsuchen.',
    },
    groups: {
      title: 'Gruppen',
      intro: 'Hier ordnen Sie Kinder bald in Lerngruppen.',
    },
    settings: {
      title: 'Einstellungen',
      intro: 'Hier finden Sie bald Sicherung, Beispieldaten und Farbmodus.',
      version: 'Version',
    },
    notFound: {
      title: 'Seite nicht gefunden',
      text: 'Diese Adresse gibt es in der App nicht.',
      back: 'Zur Startseite',
    },
  },
} as const;

export const t = de;
