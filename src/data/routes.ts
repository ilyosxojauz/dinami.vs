export const publicRoutes = {
  home: '/',
  works: '/works',
  services: '/services',
  pricing: '/pricing',
  process: '/process',
  about: '/about',
  faq: '/faq',
  contact: '/contact'
} as const;

export type PublicPage = keyof typeof publicRoutes;
export const publicPages = Object.keys(publicRoutes) as PublicPage[];
