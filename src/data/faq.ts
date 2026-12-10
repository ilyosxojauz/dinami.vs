export const faqItems = {
  production: {question: 'productionQuestion', answer: null},
  equipment: {question: 'equipmentQuestion', answer: 'equipmentDetails'},
  pricing: {question: 'pricingQuestion', answer: null},
  advertising: {question: 'adsQuestion', answer: 'adsAnswer'},
  contact: {question: 'contactQuestion', answer: 'contactAnswer'}
} as const;

export type FaqId = keyof typeof faqItems;
export const faqIds = Object.keys(faqItems) as FaqId[];

export function isFaqId(id: string): id is FaqId {
  return Object.hasOwn(faqItems, id);
}
