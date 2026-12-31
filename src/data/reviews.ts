import type { Lang } from '../i18n';

/** Only reviews the owner checked and approved (docs/REVIEWS.md), newest first, in the words of their author. Never a code. */
export const reviews: { name: string; project: string; text: string; lang: Lang }[] = [];
