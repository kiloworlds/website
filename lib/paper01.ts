export interface StarterSpellRow {
  name: string;
  otherWins: number;
  otherGames: number;
  hermitFirstWins: number;
  hermitFinalWins: number;
  hermitGames: number;
  earlyLossesByW7: number;
  totalGames: number;
}

export const STARTER_SPELLS: StarterSpellRow[] = [
  { name: 'Fireball', otherWins: 51, otherGames: 54, hermitFirstWins: 6, hermitFinalWins: 8, hermitGames: 18, earlyLossesByW7: 6, totalGames: 72 },
  { name: 'Frost Shard', otherWins: 61, otherGames: 75, hermitFirstWins: 3, hermitFinalWins: 14, hermitGames: 25, earlyLossesByW7: 16, totalGames: 100 },
  { name: 'Arc Lightning', otherWins: 46, otherGames: 57, hermitFirstWins: 8, hermitFinalWins: 9, hermitGames: 19, earlyLossesByW7: 14, totalGames: 76 },
  { name: 'Void Orb', otherWins: 54, otherGames: 57, hermitFirstWins: 13, hermitFinalWins: 12, hermitGames: 19, earlyLossesByW7: 4, totalGames: 76 },
  { name: 'Poison Cloud', otherWins: 40, otherGames: 42, hermitFirstWins: 7, hermitFinalWins: 5, hermitGames: 14, earlyLossesByW7: 5, totalGames: 56 },
  { name: 'Magic Missile', otherWins: 43, otherGames: 57, hermitFirstWins: 2, hermitFinalWins: 1, hermitGames: 19, earlyLossesByW7: 24, totalGames: 76 },
  { name: 'Summon Wisp', otherWins: 46, otherGames: 51, hermitFirstWins: 5, hermitFinalWins: 12, hermitGames: 17, earlyLossesByW7: 6, totalGames: 68 },
  { name: 'Blood Nova', otherWins: 34, otherGames: 51, hermitFirstWins: 0, hermitFinalWins: 3, hermitGames: 17, earlyLossesByW7: 25, totalGames: 68 },
  { name: 'Stone Spear', otherWins: 62, otherGames: 69, hermitFirstWins: 2, hermitFinalWins: 11, hermitGames: 23, earlyLossesByW7: 10, totalGames: 92 },
  { name: 'Ember Lance', otherWins: 59, otherGames: 63, hermitFirstWins: 4, hermitFinalWins: 11, hermitGames: 21, earlyLossesByW7: 5, totalGames: 84 },
  { name: 'Flame Ring', otherWins: 35, otherGames: 42, hermitFirstWins: 3, hermitFinalWins: 10, hermitGames: 14, earlyLossesByW7: 5, totalGames: 56 },
  { name: 'Venom Needle', otherWins: 39, otherGames: 48, hermitFirstWins: 1, hermitFinalWins: 6, hermitGames: 16, earlyLossesByW7: 15, totalGames: 64 },
  { name: 'Miasma Trail', otherWins: 36, otherGames: 45, hermitFirstWins: 2, hermitFinalWins: 3, hermitGames: 15, earlyLossesByW7: 14, totalGames: 60 },
  { name: 'Rime Pulse', otherWins: 33, otherGames: 48, hermitFirstWins: 0, hermitFinalWins: 4, hermitGames: 16, earlyLossesByW7: 23, totalGames: 64 },
  { name: 'Frostfall', otherWins: 33, otherGames: 39, hermitFirstWins: 8, hermitFinalWins: 9, hermitGames: 13, earlyLossesByW7: 5, totalGames: 52 },
  { name: 'Spark Dart', otherWins: 52, otherGames: 63, hermitFirstWins: 1, hermitFinalWins: 7, hermitGames: 21, earlyLossesByW7: 18, totalGames: 84 },
  { name: 'Thunderstrike', otherWins: 55, otherGames: 63, hermitFirstWins: 4, hermitFinalWins: 8, hermitGames: 21, earlyLossesByW7: 12, totalGames: 84 },
  { name: 'Gravity Bolt', otherWins: 28, otherGames: 57, hermitFirstWins: 2, hermitFinalWins: 6, hermitGames: 19, earlyLossesByW7: 39, totalGames: 76 },
  { name: 'Boulder', otherWins: 54, otherGames: 60, hermitFirstWins: 2, hermitFinalWins: 13, hermitGames: 20, earlyLossesByW7: 4, totalGames: 80 },
  { name: 'Sanguine Spear', otherWins: 58, otherGames: 63, hermitFirstWins: 2, hermitFinalWins: 5, hermitGames: 21, earlyLossesByW7: 13, totalGames: 84 },
  { name: 'Prism Beam', otherWins: 38, otherGames: 48, hermitFirstWins: 6, hermitFinalWins: 6, hermitGames: 16, earlyLossesByW7: 8, totalGames: 64 },
];

export interface LiveCheckRow {
  label: string;
  simWins: number;
  liveWins: number;
  runs: number;
  highlight?: boolean;
}

export const LIVE_CHECK_ROWS: LiveCheckRow[] = [
  { label: 'Dec 5 check', simWins: 38, liveWins: 10, runs: 48 },
  { label: 'All four', simWins: 94, liveWins: 77, runs: 128, highlight: true },
  { label: 'Spellbroker', simWins: 30, liveWins: 29, runs: 32 },
  { label: 'Bloodbound', simWins: 27, liveWins: 24, runs: 32 },
  { label: 'Rooted Sage', simWins: 25, liveWins: 19, runs: 32 },
  { label: 'Hermit', simWins: 12, liveWins: 5, runs: 32 },
];

/* runs that ended on each wave, final agents, 1,536 runs per version */
export const LOSSES_BEFORE: Record<number, number> = {
  2: 6, 3: 48, 4: 48, 5: 56, 6: 48, 7: 101, 8: 2, 9: 32,
  11: 8, 13: 4, 15: 16, 16: 1, 17: 1, 19: 4, 20: 52,
};

export const LOSSES_NOW: Record<number, number> = {
  2: 6, 3: 48, 4: 48, 5: 56, 6: 53, 7: 60, 9: 36, 11: 10,
  12: 1, 13: 8, 14: 1, 15: 19, 16: 1, 17: 4, 18: 1, 19: 3, 20: 61,
};

export const LOSSES_HERMIT: Record<number, number> = {
  3: 12, 4: 21, 5: 21, 6: 32, 7: 35, 9: 31, 11: 9, 12: 1,
  13: 8, 14: 1, 15: 11, 16: 1, 17: 3, 18: 1, 19: 3, 20: 31,
};
