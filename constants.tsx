
import { ShoppingBag, Star, Zap, ShieldCheck } from 'lucide-react';
import { DropItem, ReputationLevel } from './types';

export const REPUTATION_LEVELS = [
  { 
    name: ReputationLevel.EXPLORER, 
    desc: 'Entry access to local rewards.', 
    Icon: Zap,
    color: 'text-slate' 
  },
  { 
    name: ReputationLevel.INSIDER, 
    desc: 'Regular drops from global brands.', 
    Icon: ShoppingBag,
    color: 'text-cyan' 
  },
  { 
    name: ReputationLevel.ICON, 
    desc: 'Premium drops and early access.', 
    Icon: Star,
    color: 'text-lime' 
  },
  { 
    name: ReputationLevel.LEGEND, 
    desc: 'Luxury items and limited collectibles.', 
    Icon: ShieldCheck,
    color: 'text-white' 
  }
];

export const MOCK_DROPS: DropItem[] = [
  {
    id: '1',
    brand: 'Nike',
    category: 'Fashion',
    title: 'Air Max 1 "SPC Edition"',
    timeLeft: '12:45:10',
    status: 'LIVE',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '2',
    brand: 'Apple',
    category: 'Tech',
    title: 'Limited Matte Black SPC Tag',
    timeLeft: '04:22:15',
    status: 'LIVE',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '3',
    brand: 'Zara',
    category: 'Fashion',
    title: 'Global Essentials Kit',
    timeLeft: '48:00:00',
    status: 'UPCOMING',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=800'
  }
];
