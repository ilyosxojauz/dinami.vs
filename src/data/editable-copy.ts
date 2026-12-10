import type {ProductionStage} from './site';

export const siteCopyFields = {
  production: 'Homepage eyebrow',
  viewWorks: 'Homepage work button',
  contact: 'Contact call to action',
  projectTitle: 'Contact banner heading',
  allWorks: 'Portfolio button',
  viewServices: 'Services button',
  viewProcess: 'Process button',
  viewPricing: 'Pricing button',
  instagram: 'Instagram contact button',
  brief: 'Contact checklist heading',
  briefGoal: 'Contact checklist first item',
  briefCount: 'Contact checklist second item',
  briefReferences: 'Contact checklist third item',
  footer: 'Footer text'
} as const;

export type SiteCopyField = keyof typeof siteCopyFields;

export const processStages = ['ideas', 'shooting', 'editing'] as const satisfies readonly ProductionStage[];
