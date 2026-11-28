/**
 * Site-wide settings. Everything marked TODO must be filled in before launch.
 */
export const SITE = {
  name: 'ZAiFi CAD',
  company: 'ZAiFi Business Solutions Pvt. Ltd.',
  city: 'Coimbatore, India',

  /** TODO: production origin, no trailing slash. Keep in sync with astro.config.mjs. */
  url: 'https://zaifi.example',

  /** The CAD app. Every "Upload a drawing" action on the site goes here. */
  appUrl: 'https://cad.zai-fi.com/',

  /** TODO: inbox for pilot and early-access requests. */
  contactEmail: 'pilots@zaifi.example',

  /** TODO: company LinkedIn page (leave empty to hide the link). */
  linkedin: '',

  /** Free preview limit, shown in copy. */
  maxUploadMB: 16,
} as const;

export const mailto = (subject: string) =>
  `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}`;
