/**
 * Site-wide settings. Everything marked TODO must be filled in before launch.
 */
export const SITE = {
  name: 'ZAiFi CAD',
  company: 'ZAiFi Business Solutions Pvt. Ltd.',
  city: 'Coimbatore, India',

  /** Fallback only: the build takes the site's address from astro.config.mjs, which reads it from Vercel. */
  url: 'https://zaifi.example',

  /** The CAD app. Every "Upload a drawing" action on the site goes here. */
  appUrl: 'https://sketch2cad-web.onrender.com/',

  /** TODO: inbox for pilot and early-access requests. */
  contactEmail: 'pilots@zaifi.example',

  /** TODO: company LinkedIn page (leave empty to hide the link). */
  linkedin: '',

  /** Free preview limit, shown in copy. */
  maxUploadMB: 16,
} as const;

export const mailto = (subject: string) =>
  `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}`;
