import type {PublicPage} from './routes';

export const restoreTheme = "try{const t=localStorage.getItem('dinami-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}";

export const timelineScenes = ['start', 'work', 'pricing', 'process', 'faq', 'brief', 'studio'] as const;
export type TimelineScene = (typeof timelineScenes)[number];

export const sceneForPage: Record<PublicPage, TimelineScene> = {
  home: 'start', works: 'work', pricing: 'pricing', process: 'process', faq: 'faq',
  contact: 'brief', services: 'studio', about: 'studio'
};

export const viewfinder = {
  duration: 150,
  timeZone: 'Asia/Tashkent',
  utcOffset: '+5',
  coordinates: ['41.2995° N', '69.2401° E'],
  formats: ['9:16', '16:9', '1:1'],
  homeReels: 4,
  monogram: 'DVS'
} as const;
