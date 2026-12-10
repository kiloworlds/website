import rawData from '@/data/paper02.json';

export type CharacterName = 'Knight' | 'Bull' | 'Demon' | 'Well-Rounded' | 'Ranger';

export const CHAR_NAMES: CharacterName[] = [
  'Knight',
  'Bull',
  'Demon',
  'Well-Rounded',
  'Ranger',
];

export type ProgressMilestone = [
  label: string,
  hour: number,
  winsPerChar: [number, number, number, number, number], // Bull, Knight, Demon, Well-Rounded, Ranger
];

export type CompareEntry = [
  metric: 'dps' | 'hp',
  lostMedian: number,
  winMedian: number,
  belowCount: number,
  totalLost: number,
  ratio: number | null,
];

export interface BuyEntry {
  n: number;
  weapons: [string, number][];
  items: [string, number][];
}

export interface Paper02Data {
  progress: ProgressMilestone[];
  deaths: Record<CharacterName, Record<string, number>>;
  ends: Record<CharacterName, number[]>;
  compare: Record<CharacterName, CompareEntry[]>;
  buys: Record<CharacterName, BuyEntry>;
  cover: {
    W: number;
    H: number;
    p: number[];
  };
}

export const PAPER02_DATA = rawData as unknown as Paper02Data;
