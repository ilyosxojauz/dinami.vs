export type ProductionStage = 'ideas' | 'shooting' | 'editing';
export type Price = {kind: 'video'; quantity: number; amount: number}
  | {kind: 'instagram'; amount: number};

export type StudioData = {
  name: string;
  experienceYears: number;
  brandsServed: {minimum: number; more: boolean};
  team: {total: number; cameraOperators: number; editors: number; managers: number};
  ownsEquipment: boolean;
  productionStages: readonly ProductionStage[];
  instagramUrl: `https://www.instagram.com/${string}/`;
  instagramHandle: string;
  portfolio: readonly {id: string; url: `https://www.instagram.com/reel/${string}/`}[];
  currency: 'USD';
  prices: readonly Price[];
};

export const studio: StudioData = {
  name: 'DINAMI.VS',
  experienceYears: 6,
  brandsServed: {minimum: 150, more: true},
  team: {total: 5, cameraOperators: 2, editors: 2, managers: 1},
  ownsEquipment: true,
  productionStages: ['ideas', 'shooting', 'editing'],
  instagramUrl: 'https://www.instagram.com/dinami.vs/',
  instagramHandle: '@dinami.vs',
  portfolio: [
    {id: 'DgVddl_NsSE', url: 'https://www.instagram.com/reel/DgVddl_NsSE/'},
    {id: 'Dgh02Pks8yR', url: 'https://www.instagram.com/reel/Dgh02Pks8yR/'},
    {id: 'DgpEVLHMUQ1', url: 'https://www.instagram.com/reel/DgpEVLHMUQ1/'},
    {id: 'DgiGpZUsWwz', url: 'https://www.instagram.com/reel/DgiGpZUsWwz/'},
    {id: 'DgpM40Js9mi', url: 'https://www.instagram.com/reel/DgpM40Js9mi/'}
  ],
  currency: 'USD',
  prices: [
    {kind: 'video', quantity: 1, amount: 150},
    {kind: 'video', quantity: 3, amount: 300},
    {kind: 'video', quantity: 10, amount: 850},
    {kind: 'instagram', amount: 500}
  ]
};

const localReelCovers = new Set([...studio.portfolio.map(({id}) => id), 'DgX5m4uttzc']);

export function getLocalReelCover(url: StudioData['portfolio'][number]['url']) {
  const id = url.split('/')[4];
  return localReelCovers.has(id) ? `/images/reels/${id}.jpg` : undefined;
}
