
export enum ReputationLevel {
  EXPLORER = 'Explorer',
  INSIDER = 'Insider',
  ICON = 'Icon',
  LEGEND = 'Legend'
}

export interface DropItem {
  id: string;
  brand: string;
  category: 'Food' | 'Fashion' | 'Tech' | 'Lifestyle';
  title: string;
  timeLeft: string;
  status: 'LIVE' | 'UPCOMING' | 'ENDED';
  image: string;
}

export interface BrandBattle {
  brandA: string;
  brandB: string;
  votesA: number;
  votesB: number;
}
