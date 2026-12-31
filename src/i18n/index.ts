const en = {
  skip: 'Skip to content',
  menu: 'Menu',
  mainNav: 'Main',
  switchTo: 'Română',
  title: 'Indie Game & App Developer | Game QA Tester',
  intro: 'I build websites, apps and games, and set up PCs for work.',
  seeProjects: 'See projects',
  contactMe: 'Contact me',
  about: 'About me',
  aboutText:
    "Games are my biggest passion and the direction I'm heading in: game design, programming and testing. I learn by building. I make games, apps and websites with the help of Claude Code, and I show here what I finish.",
  now: 'Now',
  nowText: 'R&D technician',
  education: 'Education',
  educationText:
    "Postgraduate programme in Applied Computer Science and Programming, Technical University of Cluj-Napoca (2026); bachelor's degree in Journalism, Valahia University of Târgoviște.",
  cv: { en: 'CV in English', ro: 'CV in Romanian' },
  skills: 'Skills',
  used: 'Used in projects',
  learning: 'Learning',
  certificates: 'Certificates',
  beingUpdated: 'Being updated',
  services: 'Services',
  notice: "I don't take paid orders yet. You can write to me with a question or an idea.",
  how: 'How it works',
  projects: 'Projects',
  allProjects: 'All projects',
  filter: 'Filter projects',
  all: 'All',
  categories: { game: 'Games', app: 'Apps', website: 'Websites' },
  category: { game: 'Game', app: 'App', website: 'Website' },
  shown: 'Projects shown',
  contact: 'Contact',
  comingSoon: 'Coming soon',
  contactText: 'Write to me at',
  rights: 'All rights reserved.',
};

// A text missing here fails `npm run check`.
const ro: typeof en = {
  skip: 'Sari la conținut',
  menu: 'Meniu',
  mainNav: 'Principal',
  switchTo: 'English',
  title: 'Dezvoltator indie de jocuri și aplicații | Tester de jocuri',
  intro: 'Fac site-uri, aplicații și jocuri și pregătesc PC-uri pentru lucru.',
  seeProjects: 'Vezi proiectele',
  contactMe: 'Scrie-mi',
  about: 'Despre mine',
  aboutText:
    'Jocurile sunt pasiunea mea cea mai mare și direcția în care merg: game design, programare și testare. Învăț construind. Fac jocuri, aplicații și site-uri cu ajutorul Claude Code și arăt aici ce termin.',
  now: 'Acum',
  nowText: 'Tehnician R&D',
  education: 'Studii',
  educationText:
    'Informatică Aplicată și Programare, program postuniversitar, Universitatea Tehnică din Cluj-Napoca (2026); licență în Jurnalism, Universitatea Valahia din Târgoviște.',
  cv: { en: 'CV în engleză', ro: 'CV în română' },
  skills: 'Abilități',
  used: 'Folosite în proiecte',
  learning: 'Învăț',
  certificates: 'Certificate',
  beingUpdated: 'În curs de actualizare',
  services: 'Servicii',
  notice: 'Încă nu preiau comenzi plătite. Îmi poți scrie cu o întrebare sau o idee.',
  how: 'Cum lucrăm',
  projects: 'Proiecte',
  allProjects: 'Toate proiectele',
  filter: 'Filtrează proiectele',
  all: 'Toate',
  categories: { game: 'Jocuri', app: 'Aplicații', website: 'Site-uri' },
  category: { game: 'Joc', app: 'Aplicație', website: 'Site' },
  shown: 'Proiecte afișate',
  contact: 'Contact',
  comingSoon: 'În curând',
  contactText: 'Scrie-mi la',
  rights: 'Toate drepturile rezervate.',
};

export const texts = { en, ro };
export type Lang = keyof typeof texts;

/** Address of a page in a language. `path` is the English address, such as `/projects/`. */
export const pagePath = (lang: Lang, path: string) => (lang === 'ro' ? `/ro${path}` : path);
