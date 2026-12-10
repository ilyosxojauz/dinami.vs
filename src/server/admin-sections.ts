export const adminSections = {
  portfolio: 'Portfolio',
  pricing: 'Pricing',
  services: 'Services',
  content: 'Website content',
  team: 'Team',
  faq: 'FAQ',
  settings: 'Settings'
} as const;

export type AdminSection = keyof typeof adminSections;

export function isAdminSection(value: string): value is AdminSection {
  return Object.hasOwn(adminSections, value);
}
