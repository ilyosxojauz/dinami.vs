import type {PublicPage} from './routes';

export const restoreTheme = "try{const t=localStorage.getItem('dinami-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}";

export const timelineScenes = ['start', 'work', 'services', 'pricing', 'process', 'studio', 'brief'] as const;
export type TimelineScene = (typeof timelineScenes)[number];

export const sceneForPage: Record<PublicPage, TimelineScene> = {
  home: 'start', works: 'work', services: 'services', pricing: 'pricing', process: 'process',
  about: 'studio', faq: 'studio', contact: 'brief'
};

export const viewfinder = {
  framesPerSecond: 25,
  lastFrame: 39 * 25 + 12,
  version: 'v2',
  edition: 2026,
  timeZone: 'Asia/Tashkent',
  utcOffset: '+5',
  coordinates: ['41.2995° N', '69.2401° E'],
  formats: ['9:16', '16:9', '1:1'],
  homeReels: 4,
  monogram: 'DVS'
} as const;
