const en = {
  skip: 'Skip to content',
  menu: 'Menu',
  mainNav: 'Main',
  switchTo: 'Română',
  title: 'Indie Game & App Developer | Game QA Tester',
  about: 'About me',
  services: 'Services',
  projects: 'Projects',
  contact: 'Contact',
  comingSoon: 'Coming soon',
  contactText: 'Write to me at',
  rights: 'All rights reserved.',
};

// A text missing here fails `npm run check`.
const ro: Record<keyof typeof en, string> = {
  skip: 'Sari la conținut',
  menu: 'Meniu',
  mainNav: 'Principal',
  switchTo: 'English',
  title: 'Dezvoltator indie de jocuri și aplicații | Tester de jocuri',
  about: 'Despre mine',
  services: 'Servicii',
  projects: 'Proiecte',
  contact: 'Contact',
  comingSoon: 'În curând',
  contactText: 'Scrie-mi la',
  rights: 'Toate drepturile rezervate.',
};

export const texts = { en, ro };
export type Lang = keyof typeof texts;

/** Address of a page in a language. `path` is the English address, such as `/projects/`. */
export const pagePath = (lang: Lang, path: string) => (lang === 'ro' ? `/ro${path}` : path);
