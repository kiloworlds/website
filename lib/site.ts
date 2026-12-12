export const SITE = {
  lab: 'KiloWorlds',
  email: 'hello@kiloworlds.com',
  origin: 'https://kiloworlds.com',
  tagline: 'Worlds for AI to learn in, and research on what agents learn there.',
} as const;

export interface ReportEntry {
  slug: string;
  href: string;
  num: string;
  kind: 'Report';
  when: string;
  title: string;
  desc: string;
  finding: string;
}

export const REPORTS: ReportEntry[] = [
  {
    slug: 'learning-to-play-brotato',
    href: '/research/learning-to-play-brotato',
    num: '02',
    finding:
      'The agents won 3,260 of 3,500 unseen runs in simulation. We have yet to test them in the real game.',
    kind: 'Report',
    when: 'December 2026',
    title: 'Learning to play Brotato on its hardest difficulty',
    desc: 'Report 02. Agents for five Brotato characters win 93% of 3,500 unseen Danger 5 runs in a community simulator. What broke on the way, what the runs show about the Ranger, and what we have not checked in the real game.',
  },
  {
    slug: 'learning-to-play-unsupervised-magic',
    href: '/research/learning-to-play-unsupervised-magic',
    num: '01',
    finding: 'On the same 128 runs, the agents won 94 in simulation and 77 in the real game.',
    kind: 'Report',
    when: 'December 2026',
    title: 'Learning to play Unsupervised Magic',
    desc: 'Report 01. Agents for the four characters of our 20-wave roguelite win 73% of 1,536 unseen runs in simulation. Their runs show a weak character, a weak opener, and what a December 5 patch changed.',
  },
];
