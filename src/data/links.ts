export const linkedin = 'https://www.linkedin.com/in/raul-andrei-duia-273159336/';

/** Every profile of the owner. The gaming ones appear only on the links page and in the footer. */
export const links = {
  work: [
    { name: 'LinkedIn', account: 'Raul Andrei Duia', url: linkedin },
    { name: 'GitHub', account: 'raul1805', url: 'https://github.com/raul1805' },
  ],
  it: [
    { name: 'YouTube', account: '@RaulIT-1805', url: 'https://www.youtube.com/@RaulIT-1805' },
    { name: 'TikTok', account: '@raulit.1805', url: 'https://www.tiktok.com/@raulit.1805' },
    { name: 'Instagram', account: '@raulit.1805', url: 'https://www.instagram.com/raulit.1805/' },
  ],
  gaming: [
    { name: 'Twitch', account: 'raulit1805', url: 'https://www.twitch.tv/raulit1805' },
    { name: 'YouTube', account: '@404Gaming-z4b', url: 'https://www.youtube.com/@404Gaming-z4b' },
    { name: 'TikTok', account: '@gamingraul11', url: 'https://www.tiktok.com/@gamingraul11' },
    { name: 'Instagram', account: '@gamingraul11', url: 'https://www.instagram.com/gamingraul11/' },
  ],
};
export const groups = ['work', 'it', 'gaming'] as const;
