/** Title and text of each service. No prices: the owner doesn't take paid orders yet. */
export const services = [
  { en: ['Websites and web apps', 'Design and development'], ro: ['Site-uri și aplicații web', 'Design și dezvoltare'] },
  { en: ['Apps', 'For phone and PC'], ro: ['Aplicații', 'Pentru telefon și PC'] },
  { en: ['Games', 'For PC and mobile, made with Unity'], ro: ['Jocuri', 'Pentru PC și mobil, făcute în Unity'] },
  { en: ['Consulting', 'Analysis, specifications and solutions'], ro: ['Consultanță', 'Analiză, specificații și soluții'] },
  { en: ['Hosting and care', 'Updates, security, backups'], ro: ['Găzduire și mentenanță', 'Actualizări, securitate, backup'] },
  {
    en: ['PC and IT', 'Windows, macOS and software setup, builds and upgrades. In Târgoviște and nearby, or remote'],
    ro: ['PC și IT', 'Instalare Windows, macOS și programe, asamblare și upgrade. În Târgoviște și împrejurimi sau la distanță'],
  },
  { en: ['Custom 3D printing', 'Coming soon'], ro: ['Printare 3D personalizată', 'În curând'] },
] as const;

/** How it works, in order. */
export const steps = [
  { en: ['Contact', 'You tell me what you need'], ro: ['Contact', 'Îmi spui ce ai nevoie'] },
  { en: ['Quote', 'We agree on the work and the time'], ro: ['Ofertă', 'Stabilim ce fac și în cât timp'] },
  { en: ['Build', 'I work and show you the progress'], ro: ['Realizare', 'Lucrez și îți arăt progresul'] },
  { en: ['Delivery', 'You get the tested project'], ro: ['Livrare', 'Primești proiectul testat'] },
  { en: ['Support', 'I help after delivery too'], ro: ['Suport', 'Te ajut și după livrare'] },
] as const;
